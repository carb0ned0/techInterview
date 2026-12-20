package io.github.carb0ned0.techinterview

import android.app.Activity
import androidx.core.net.toUri
import android.app.AlertDialog
import android.content.Context
import android.net.Uri
import android.widget.Toast
import androidx.core.content.edit
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

/**
 * Looks for a newer app on the project's GitHub Releases page (a release tagged app-vN, where N is the
 * versionCode) at most once a day, and offers it. Download opens the APK in the browser; Android then
 * installs it over this one, keeping the learner's progress. Nothing about the learner is sent.
 */
object Updates {
    private val pool = Executors.newSingleThreadExecutor()
    private val TAG = Regex("^app-v(\\d{1,6})$")
    private const val DAY = 20 * 60 * 60 * 1000L

    data class Release(val code: Int, val name: String, val apk: String, val notes: String)

    private fun prefs(ctx: Context) = ctx.getSharedPreferences("updates", Context.MODE_PRIVATE)

    /** Called when the app opens: quiet unless there is something new. */
    fun daily(a: Activity) {
        val p = prefs(a)
        if (System.currentTimeMillis() - p.getLong("last", 0) < DAY) return
        check(a, manual = false)
    }

    fun check(a: Activity, manual: Boolean) {
        pool.execute {
            val r = runCatching { fetch() }
            a.runOnUiThread {
                if (a.isFinishing || a.isDestroyed) return@runOnUiThread
                val rel = r.getOrNull()
                if (r.isSuccess) prefs(a).edit { putLong("last", System.currentTimeMillis()) }
                when {
                    rel != null && rel.code > BuildConfig.VERSION_CODE &&
                        (manual || prefs(a).getInt("skip", 0) != rel.code) -> offer(a, rel)
                    manual && r.isFailure -> Toast.makeText(a, R.string.upd_failed, Toast.LENGTH_LONG).show()
                    manual -> Toast.makeText(a, R.string.upd_latest, Toast.LENGTH_SHORT).show()
                }
            }
        }
    }

    private fun fetch(): Release? {
        val c = URL(BuildConfig.UPDATE_URL).openConnection() as HttpURLConnection
        try {
            c.connectTimeout = 8000; c.readTimeout = 8000
            c.setRequestProperty("Accept", "application/vnd.github+json")
            c.setRequestProperty("User-Agent", "TechInterview-App")
            if (c.responseCode != 200) throw IllegalStateException("HTTP ${c.responseCode}")
            val body = c.inputStream.bufferedReader().use { it.readText().take(200_000) }
            val o = JSONObject(body)
            val code = TAG.find(o.optString("tag_name"))?.groupValues?.get(1)?.toIntOrNull() ?: return null
            val assets = o.optJSONArray("assets") ?: return null
            var apk: String? = null
            for (i in 0 until assets.length()) {
                val u = assets.optJSONObject(i)?.optString("browser_download_url") ?: continue
                if (u.startsWith("https://") && u.endsWith(".apk")) { apk = u; break }
            }
            apk ?: return null
            val name = o.optString("name").ifBlank { "v$code" }.take(40)
            val notes = o.optString("body").replace("\r", "").take(600)
            return Release(code, name, apk, notes)
        } finally { c.disconnect() }
    }

    private fun offer(a: Activity, r: Release) {
        val dark = (a.resources.configuration.uiMode and android.content.res.Configuration.UI_MODE_NIGHT_MASK) ==
            android.content.res.Configuration.UI_MODE_NIGHT_YES
        val theme = if (dark) android.R.style.Theme_DeviceDefault_Dialog_Alert else android.R.style.Theme_DeviceDefault_Light_Dialog_Alert
        val msg = a.getString(R.string.upd_body) + if (r.notes.isNotBlank()) "\n\n" + r.notes else ""
        AlertDialog.Builder(a, theme)
            .setTitle(a.getString(R.string.upd_title, r.name.removePrefix("Tech Interview ").trim()))
            .setMessage(msg)
            .setPositiveButton(R.string.upd_download) { _, _ -> (a as? MainActivity)?.openDownload((r.apk).toUri()) }
            .setNegativeButton(R.string.upd_later, null)
            .setNeutralButton(R.string.upd_skip) { _, _ -> prefs(a).edit { putInt("skip", r.code) } }
            .show()
    }
}
