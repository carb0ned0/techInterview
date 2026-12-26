package io.github.carb0ned0.techinterview

import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.graphics.Color
import android.graphics.Rect
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.HapticFeedbackConstants
import android.view.View
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.RenderProcessGoneDetail
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.browser.customtabs.CustomTabColorSchemeParams
import androidx.browser.customtabs.CustomTabsIntent
import androidx.core.content.ContextCompat
import androidx.core.content.edit
import androidx.core.graphics.toColorInt
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.updatePadding
import androidx.webkit.WebSettingsCompat
import androidx.webkit.WebViewFeature

/**
 * The course runs as a web app (the same one as the website), so lessons, problems and fixes
 * reach the app as soon as the website updates. This activity gives it a native frame:
 * splash screen, system bars in the page's colours, the back button, offline screen,
 * files for export and import, and outside links in Custom Tabs.
 */
class MainActivity : ComponentActivity() {

    private lateinit var root: FrameLayout
    private lateinit var web: WebView
    private lateinit var progress: ProgressBar
    private lateinit var offline: LinearLayout

    private var firstPaint = false
    private var loadFailed = false
    private var pageBg = Color.WHITE
    private var pageDark = false
    private var pendingFile: ValueCallback<Array<Uri>>? = null
    private var pendingSave: String? = null

    private val prefs by lazy { getSharedPreferences("app", MODE_PRIVATE) }

    private val pickFile = registerForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        pendingFile?.onReceiveValue(if (uri != null) arrayOf(uri) else null)
        pendingFile = null
    }

    private val saveFile = registerForActivityResult(ActivityResultContracts.CreateDocument("application/json")) { uri ->
        val text = pendingSave
        pendingSave = null
        if (uri == null || text == null) return@registerForActivityResult
        val ok = runCatching { contentResolver.openOutputStream(uri)?.use { it.write(text.toByteArray()) } != null }.getOrDefault(false)
        Toast.makeText(this, if (ok) R.string.saved else R.string.save_failed, Toast.LENGTH_SHORT).show()
    }

    // Android 13+ asks before an app may post notifications; the answer goes back to the page.
    private var pendingDaily: Triple<Boolean, Int, Int>? = null
    private val askNotify = registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        val d = pendingDaily
        pendingDaily = null
        if (d != null) Reminder.set(this, granted && d.first, d.second, d.third)
        web.evaluateJavascript("window.TICDaily&&window.TICDaily(${if (granted) "true" else "false"})", null)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        val splash = installSplashScreen()
        super.onCreate(savedInstanceState)

        // Start in the colours the learner chose last time, so nothing flashes.
        pageBg = prefs.getInt("bg", if (isNightMode()) "#0D141B".toColorInt() else "#FDFCF9".toColorInt())
        pageDark = prefs.getBoolean("dark", isNightMode())
        applyBars()
        smoothScreen()

        setContentView(R.layout.activity_main)
        root = findViewById(R.id.root)
        web = findViewById(R.id.web)
        progress = findViewById(R.id.progress)
        offline = findViewById(R.id.offline)
        root.setBackgroundColor(pageBg)

        // Keep the page clear of the status bar, navigation bar and keyboard.
        ViewCompat.setOnApplyWindowInsetsListener(root) { v, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            val ime = insets.getInsets(WindowInsetsCompat.Type.ime())
            v.updatePadding(left = bars.left, top = bars.top, right = bars.right, bottom = maxOf(bars.bottom, ime.bottom))
            WindowInsetsCompat.CONSUMED
        }

        splash.setKeepOnScreenCondition { !firstPaint }
        root.postDelayed({ firstPaint = true }, 2500) // never hold the splash for long

        setUpWebView(web)
        web.addOnLayoutChangeListener { _, _, _, _, _, _, _, _, _ -> updateEdges() }
        findViewById<Button>(R.id.retry).setOnClickListener { retry() }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (offline.visibility == View.VISIBLE) { finish(); return }
                // Ask the course first: it closes open panels and steps back through its own history.
                web.evaluateJavascript("(window.TICBack&&window.TICBack())?1:0") { r ->
                    if (r == "1") return@evaluateJavascript
                    if (web.canGoBack()) web.goBack() else { isEnabled = false; onBackPressedDispatcher.onBackPressed(); isEnabled = true }
                }
            }
        })

        if (savedInstanceState != null && web.restoreState(savedInstanceState) != null) {
            // restored
        } else {
            web.loadUrl(startUrl(intent))
        }
        Reminder.schedule(this)
        root.postDelayed({ Updates.daily(this) }, 4000) // after the page has settled
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        intent.data?.let { uri ->
            if (!isCourse(uri)) return@let
            // Same page, new place (from the widget or the reminder): move there without reloading.
            val frag = uri.fragment
            val here = web.url?.let { Uri.parse(it) }
            if (frag != null && here != null && here.path == uri.path && here.host == uri.host && Regex("^[A-Za-z0-9_./-]{1,120}$").matches(frag)) {
                web.evaluateJavascript("location.hash='#$frag'", null)
            } else web.loadUrl(uri.toString())
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        web.saveState(outState)
    }

    // The activity handles these changes itself (no restart), so a new text size has to be passed on to the page.
    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        web.settings.textZoom = (newConfig.fontScale * 100).toInt()
    }

    /** Asks for the screen's fastest refresh rate at the current resolution (some 90 and 120 Hz phones keep apps at 60). */
    private fun smoothScreen() {
        @Suppress("DEPRECATION")
        val screen = (if (Build.VERSION.SDK_INT >= 30) display else windowManager.defaultDisplay) ?: return
        val now = screen.mode
        val best = screen.supportedModes
            .filter { it.physicalWidth == now.physicalWidth && it.physicalHeight == now.physicalHeight }
            .maxByOrNull { it.refreshRate } ?: return
        if (best.refreshRate > now.refreshRate + 1) window.attributes = window.attributes.apply { preferredDisplayModeId = best.modeId }
    }

    override fun onResume() { super.onResume(); web.onResume() }
    override fun onPause() { web.onPause(); super.onPause() }

    override fun onDestroy() {
        (web.parent as? ViewGroup)?.removeView(web)
        web.destroy()
        super.onDestroy()
    }

    // ---------------------------------------------------------------- web view

    @SuppressLint("SetJavaScriptEnabled")
    private fun setUpWebView(w: WebView) {
        w.setBackgroundColor(pageBg)
        with(w.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            mediaPlaybackRequiresUserGesture = true
            setSupportMultipleWindows(false)
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            textZoom = (resources.configuration.fontScale * 100).toInt() // follow the phone's text size
            userAgentString = "$userAgentString TICApp/${BuildConfig.VERSION_NAME}"
        }
        if (WebViewFeature.isFeatureSupported(WebViewFeature.ALGORITHMIC_DARKENING)) {
            WebSettingsCompat.setAlgorithmicDarkeningAllowed(w.settings, false) // the course has its own themes
        }
        if (WebViewFeature.isFeatureSupported(WebViewFeature.SAFE_BROWSING_ENABLE)) {
            WebSettingsCompat.setSafeBrowsingEnabled(w.settings, true)
        }
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)
        w.addJavascriptInterface(Bridge(), "TICApp")
        w.webViewClient = Client()
        w.webChromeClient = Chrome()
        w.overScrollMode = View.OVER_SCROLL_NEVER // Android 12+ would stretch the whole page, top bar included
    }

    private inner class Client : WebViewClient() {
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            if (!request.isForMainFrame) return false
            val uri = request.url
            if (isCourse(uri)) return false
            openOutside(uri)
            return true
        }

        override fun onPageStarted(view: WebView, url: String?, favicon: android.graphics.Bitmap?) {
            loadFailed = false
        }

        override fun onPageCommitVisible(view: WebView, url: String?) {
            firstPaint = true
            if (!loadFailed) offline.visibility = View.GONE // the error page also "commits": keep our screen over it
        }

        override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
            if (request.isForMainFrame) { loadFailed = true; showOffline(isOnline()) }
        }

        override fun onReceivedSslError(view: WebView, handler: android.webkit.SslErrorHandler, error: android.net.http.SslError) {
            handler.cancel() // never load a page with a bad certificate
            // A bad certificate on the course itself (e.g. a Wi-Fi login page in the way): say so instead of a blank screen.
            if (isCourse(Uri.parse(error.url)) && (view.url == null || view.progress < 100 || !firstPaint || view.url == error.url)) {
                loadFailed = true
                showOffline(true)
            }
        }

        override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
            // The page's process died (low memory): rebuild the web view instead of crashing the app.
            val url = view.url ?: START
            root.removeView(view)
            view.destroy()
            web = WebView(this@MainActivity)
            root.addView(web, 0, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT))
            setUpWebView(web)
            web.addOnLayoutChangeListener { _, _, _, _, _, _, _, _, _ -> updateEdges() }
            web.loadUrl(url)
            return true
        }
    }

    private inner class Chrome : WebChromeClient() {
        override fun onProgressChanged(view: WebView, newProgress: Int) {
            progress.progress = newProgress
            progress.visibility = if (newProgress in 1..99 && firstPaint) View.VISIBLE else View.GONE
        }

        override fun onShowFileChooser(view: WebView, callback: ValueCallback<Array<Uri>>, params: FileChooserParams): Boolean {
            pendingFile?.onReceiveValue(null)
            pendingFile = callback
            val type = params.acceptTypes.firstOrNull { it.isNotBlank() }?.let { if (it.startsWith(".")) "*/*" else it } ?: "*/*"
            return try { pickFile.launch(type); true } catch (e: ActivityNotFoundException) { pendingFile = null; false }
        }
    }

    /** What the page may ask of the app. Every method checks its input: the page is the only caller. */
    inner class Bridge {
        @JavascriptInterface
        fun setTheme(bg: String, dark: Boolean) {
            val hex = normalizeHex(bg) ?: return
            val c = runCatching { hex.toColorInt() }.getOrNull() ?: return
            runOnUiThread {
                pageBg = c
                pageDark = dark
                prefs.edit { putInt("bg", c); putBoolean("dark", dark) }
                root.setBackgroundColor(c)
                web.setBackgroundColor(c)
                applyBars()
            }
        }

        @JavascriptInterface
        fun saveFile(name: String, text: String) {
            if (text.length > 20_000_000) return
            val safe = name.replace(Regex("[^A-Za-z0-9._-]"), "_").take(80).ifBlank { "techinterview.json" }
            runOnUiThread {
                pendingSave = text
                try { saveFile.launch(safe) } catch (e: ActivityNotFoundException) {
                    pendingSave = null
                    Toast.makeText(this@MainActivity, R.string.save_failed, Toast.LENGTH_LONG).show()
                }
            }
        }

        @JavascriptInterface
        fun version(): String = BuildConfig.VERSION_NAME

        /** Light touch feedback: tick, press, success, celebrate or warn. Follows the phone's own touch-feedback setting. */
        @JavascriptInterface
        fun haptic(kind: String) {
            val c = when (kind) {
                "tick" -> HapticFeedbackConstants.CLOCK_TICK
                "press" -> HapticFeedbackConstants.VIRTUAL_KEY
                "success", "celebrate" -> if (Build.VERSION.SDK_INT >= 30) HapticFeedbackConstants.CONFIRM else HapticFeedbackConstants.LONG_PRESS
                "warn" -> if (Build.VERSION.SDK_INT >= 30) HapticFeedbackConstants.REJECT else HapticFeedbackConstants.LONG_PRESS
                else -> return
            }
            runOnUiThread {
                web.performHapticFeedback(c)
                if (kind == "celebrate") web.postDelayed({ web.performHapticFeedback(c) }, 140)
            }
        }

        /** Progress numbers for the widget and the reminder (kept on the phone). */
        @JavascriptInterface
        fun setSummary(json: String) {
            if (Summary.save(this@MainActivity, json)) runOnUiThread { ProgressWidget.refresh(this@MainActivity) }
        }

        /** Turns the daily reminder on or off, at hour:minute. Asks for notification permission when needed. */
        @JavascriptInterface
        fun setDaily(on: Boolean, hour: Int, minute: Int) {
            runOnUiThread {
                val needAsk = on && Build.VERSION.SDK_INT >= 33 &&
                    ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
                if (needAsk) {
                    pendingDaily = Triple(true, hour, minute)
                    askNotify.launch(Manifest.permission.POST_NOTIFICATIONS)
                } else {
                    Reminder.set(this@MainActivity, on, hour, minute)
                    val ok = !on || androidx.core.app.NotificationManagerCompat.from(this@MainActivity).areNotificationsEnabled()
                    if (!ok) Reminder.set(this@MainActivity, false, hour, minute)
                    web.evaluateJavascript("window.TICDaily&&window.TICDaily(${if (ok) "true" else "false"})", null)
                }
            }
        }

        /** "Check for updates" in Settings. */
        @JavascriptInterface
        fun checkUpdate() { runOnUiThread { Updates.check(this@MainActivity, manual = true) } }

        /** Which side drawers the page has: their edge swipes open them instead of going Back. */
        @JavascriptInterface
        fun setEdges(left: Boolean, right: Boolean) {
            runOnUiThread { edgeLeft = left; edgeRight = right; updateEdges() }
        }
    }

    // With gesture navigation, a swipe in from the side of the screen means Back. A band in the middle
    // of each side that has a drawer (the menu on the left, a page's contents on the right) is kept for
    // the page instead, so swiping there opens the drawer. The rest of each side still means Back, and
    // Android limits these bands to 200 dp per side.
    private var edgeLeft = true
    private var edgeRight = false
    private fun updateEdges() {
        if (!::web.isInitialized) return
        val w = web.width
        val h = web.height
        if (w == 0 || h == 0) return
        val d = resources.displayMetrics.density
        val band = minOf((200 * d).toInt(), (h * 0.4f).toInt())
        val top = (h * 0.55f).toInt() - band / 2
        val side = (32 * d).toInt()
        val rects = mutableListOf<Rect>()
        if (edgeLeft) rects.add(Rect(0, top, side, top + band))
        if (edgeRight) rects.add(Rect(w - side, top, w, top + band))
        ViewCompat.setSystemGestureExclusionRects(web, rects)
    }

    // ---------------------------------------------------------------- helpers

    private fun applyBars() {
        val style = if (pageDark) SystemBarStyle.dark(Color.TRANSPARENT) else SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT)
        enableEdgeToEdge(statusBarStyle = style, navigationBarStyle = style)
        window.decorView.setBackgroundColor(pageBg)
        WindowCompat.getInsetsController(window, window.decorView).apply {
            isAppearanceLightStatusBars = !pageDark
            isAppearanceLightNavigationBars = !pageDark
        }
    }

    private fun showOffline(online: Boolean) {
        firstPaint = true
        findViewById<TextView>(R.id.offline_title).setText(if (online) R.string.unreachable_title else R.string.offline_title)
        findViewById<TextView>(R.id.offline_body).setText(if (online) R.string.unreachable_body else R.string.offline_body)
        offline.visibility = View.VISIBLE
        offline.alpha = 0f
        offline.animate().alpha(1f).setDuration(220).start()
    }

    private fun retry() {
        offline.animate().alpha(0f).setDuration(150).withEndAction { offline.visibility = View.GONE }.start()
        if (web.url != null) web.reload() else web.loadUrl(START)
    }

    private fun openOutside(uri: Uri) {
        if (uri.scheme == "https" || uri.scheme == "http") {
            val colors = CustomTabColorSchemeParams.Builder().setToolbarColor(pageBg).build()
            try {
                CustomTabsIntent.Builder().setDefaultColorSchemeParams(colors).setShowTitle(true).build().launchUrl(this, uri)
                return
            } catch (e: ActivityNotFoundException) { /* fall through */ }
        }
        try {
            startActivity(Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE))
        } catch (e: ActivityNotFoundException) {
            Toast.makeText(this, R.string.no_browser, Toast.LENGTH_SHORT).show()
        }
    }

    /** A new APK: open it in the browser, which downloads it and hands it to Android's installer. */
    fun openDownload(uri: Uri) {
        try {
            startActivity(Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE))
        } catch (e: ActivityNotFoundException) { openOutside(uri) }
    }

    private fun startUrl(intent: Intent?): String = intent?.data?.takeIf { isCourse(it) }?.toString() ?: START

    private fun isOnline(): Boolean {
        val cm = getSystemService(ConnectivityManager::class.java) ?: return true
        val caps = cm.getNetworkCapabilities(cm.activeNetwork) ?: return false
        return caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }

    private fun isNightMode(): Boolean =
        (resources.configuration.uiMode and android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES

    companion object {
        /** The live course. Debug builds can point elsewhere with -PstartUrl=... (see build.gradle.kts). */
        val START: String = BuildConfig.START_URL
        private val startUri: Uri = Uri.parse(START)
        private val PATH: String = (startUri.path ?: "/").trimEnd('/')

        fun isCourse(uri: Uri): Boolean =
            uri.scheme == startUri.scheme && uri.host == startUri.host && uri.port == startUri.port &&
                (uri.path ?: "").let { PATH.isEmpty() || it == PATH || it.startsWith("$PATH/") }

        /** Accepts #rgb, #rrggbb and rgb(r, g, b); returns #rrggbb or null. */
        fun normalizeHex(s: String): String? {
            val t = s.trim()
            Regex("^#([0-9a-fA-F]{3})$").find(t)?.let { m -> return "#" + m.groupValues[1].map { "$it$it" }.joinToString("") }
            if (Regex("^#[0-9a-fA-F]{6}$").matches(t)) return t
            Regex("^rgb\\((\\d{1,3}),\\s*(\\d{1,3}),\\s*(\\d{1,3})\\)$").find(t)?.let { m ->
                val (r, g, b) = m.destructured
                return "#%02x%02x%02x".format(r.toInt().coerceIn(0, 255), g.toInt().coerceIn(0, 255), b.toInt().coerceIn(0, 255))
            }
            return null
        }
    }
}
