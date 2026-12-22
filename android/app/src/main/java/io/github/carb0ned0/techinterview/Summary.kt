package io.github.carb0ned0.techinterview

import android.content.Context
import androidx.core.net.toUri
import android.content.Intent
import android.net.Uri
import androidx.core.content.edit
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

/**
 * The few numbers the course page shares with the app, so the widget and the daily reminder can show them
 * while the app is closed. They are written by the page (TICApp.setSummary) and stay on the phone.
 */
data class Summary(
    val pct: Int,
    val done: Int,
    val total: Int,
    val nextId: String?,
    val nextNum: String?,
    val nextTitle: String?,
    val due: Int,
    val streak: Int,
    val studiedDay: String?,
) {
    /** True when the page said "studied today" and that day is still today. */
    fun studiedToday(): Boolean = studiedDay != null && studiedDay == today()

    fun nextLabel(): String? = if (nextTitle == null) null else listOfNotNull(nextNum, nextTitle).joinToString(" ")

    /** The page to open: the next lesson, else the course. */
    fun openUri(): Uri = Uri.parse(MainActivity.START + (if (nextId != null) "#c-$nextId" else "#course"))

    companion object {
        private const val PREFS = "summary"
        private val ID = Regex("^[A-Za-z0-9_.-]{1,80}$")

        fun today(): String = day(0)

        /** The date [back] days before today, as yyyy-MM-dd in the phone's time zone. */
        private fun day(back: Int): String =
            SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Calendar.getInstance().apply { add(Calendar.DAY_OF_YEAR, -back) }.time)

        /**
         * The streak as of now. The saved number was right on the day the page sent it; if the last day that
         * counted is before yesterday, a day has been missed since and the streak is over.
         */
        private fun liveStreak(saved: Int, lastDay: String?): Int = if (lastDay != null && lastDay >= day(1)) saved else 0

        /** Checks and keeps only what is expected; returns false for anything else. */
        fun save(ctx: Context, json: String): Boolean {
            if (json.length > 4000) return false
            val o = runCatching { JSONObject(json) }.getOrNull() ?: return false
            val next = o.optJSONObject("next")
            val id = next?.optString("id")?.takeIf { ID.matches(it) }
            ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit {
            putInt("pct", o.optInt("pct").coerceIn(0, 100))
            putInt("done", o.optInt("done").coerceIn(0, 100_000))
            putInt("total", o.optInt("total").coerceIn(0, 100_000))
            putString("nextId", id)
            putString("nextNum", if (id == null) null else next.optString("num").take(12))
            putString("nextTitle", if (id == null) null else next.optString("t").take(120))
            putInt("due", o.optInt("due").coerceIn(0, 100_000))
            putInt("streak", o.optInt("streak").coerceIn(0, 100_000))
            putString("day", if (o.optBoolean("today")) o.optString("day").take(10) else null)
            // The last day of the streak: today if studied today, else yesterday (the page counts back from there).
            putString("lastDay", if (o.optBoolean("today")) today() else day(1))
            putBoolean("has", true)
            }
            return true
        }

        fun load(ctx: Context): Summary? {
            val p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            if (!p.getBoolean("has", false)) return null
            return Summary(
                p.getInt("pct", 0), p.getInt("done", 0), p.getInt("total", 0),
                p.getString("nextId", null), p.getString("nextNum", null), p.getString("nextTitle", null),
                p.getInt("due", 0), liveStreak(p.getInt("streak", 0), p.getString("lastDay", null)), p.getString("day", null),
            )
        }

        fun openIntent(ctx: Context, uri: Uri): Intent =
            Intent(Intent.ACTION_VIEW, uri, ctx, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
    }
}
