package io.github.carb0ned0.techinterview

import android.app.AlarmManager
import androidx.core.net.toUri
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.core.content.edit
import java.util.Calendar

/**
 * The daily reminder. It is scheduled with an inexact alarm (no special permission, kind to the battery),
 * shows one notification with the next lesson, cards to review and streak, and stays quiet on days the
 * learner has already studied.
 */
object Reminder {
    const val ACTION = "io.github.carb0ned0.techinterview.DAILY"
    private const val CHANNEL = "daily"
    private const val NOTE_ID = 7

    private fun prefs(ctx: Context) = ctx.getSharedPreferences("daily", Context.MODE_PRIVATE)

    fun set(ctx: Context, on: Boolean, hour: Int, minute: Int) {
        prefs(ctx).edit { putBoolean("on", on); putInt("h", hour.coerceIn(0, 23)); putInt("m", minute.coerceIn(0, 59)) }
        schedule(ctx)
    }

    fun isOn(ctx: Context) = prefs(ctx).getBoolean("on", false)

    /** (Re)schedules the next reminder, or cancels it when the reminder is off. */
    fun schedule(ctx: Context) {
        val am = ctx.getSystemService(AlarmManager::class.java) ?: return
        val pi = PendingIntent.getBroadcast(ctx, 0, Intent(ctx, ReminderReceiver::class.java).setAction(ACTION),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        am.cancel(pi)
        if (!isOn(ctx)) return
        val p = prefs(ctx)
        val at = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, p.getInt("h", 19)); set(Calendar.MINUTE, p.getInt("m", 0))
            set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0)
            if (timeInMillis <= System.currentTimeMillis() + 30_000) add(Calendar.DAY_OF_YEAR, 1)
        }
        // A 10-minute window: Android may batch it with other work, which saves battery.
        am.setWindow(AlarmManager.RTC_WAKEUP, at.timeInMillis, 10 * 60_000L, pi)
    }

    fun channel(ctx: Context) {
        if (Build.VERSION.SDK_INT < 26) return
        val nm = ctx.getSystemService(NotificationManager::class.java) ?: return
        val ch = NotificationChannel(CHANNEL, ctx.getString(R.string.daily_channel), NotificationManager.IMPORTANCE_DEFAULT)
        ch.description = ctx.getString(R.string.daily_channel_desc)
        nm.createNotificationChannel(ch)
    }

    /** The reminder's text, e.g. "Continue 2.5 Functions · 12 cards to review · 4-day streak". */
    fun text(ctx: Context, s: Summary?): String {
        if (s == null) return ctx.getString(R.string.daily_fallback)
        val bits = mutableListOf<String>()
        s.nextLabel()?.let { bits.add("Continue $it") }
        if (s.due > 0) bits.add("${s.due} card${if (s.due == 1) "" else "s"} to review")
        if (s.streak > 0) bits.add("${s.streak}-day streak")
        return if (bits.isEmpty()) ctx.getString(R.string.daily_fallback) else bits.joinToString(" · ")
    }

    fun show(ctx: Context) {
        val s = Summary.load(ctx)
        if (s?.studiedToday() == true) return
        if (!NotificationManagerCompat.from(ctx).areNotificationsEnabled()) return
        channel(ctx)
        val uri = s?.openUri() ?: MainActivity.START.toUri()
        val pi = PendingIntent.getActivity(ctx, 2, Summary.openIntent(ctx, uri), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        val body = text(ctx, s)
        val n = NotificationCompat.Builder(ctx, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_tic)
            .setColor(ContextCompat.getColor(ctx, R.color.brand_accent))
            .setContentTitle(ctx.getString(R.string.daily_title))
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setContentIntent(pi)
            .setAutoCancel(true)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .build()
        try { NotificationManagerCompat.from(ctx).notify(NOTE_ID, n) } catch (e: SecurityException) { /* permission taken away */ }
    }
}

/** Fires the reminder, and puts the schedule and the widget back after a restart, an update or a clock change. */
class ReminderReceiver : BroadcastReceiver() {
    override fun onReceive(ctx: Context, intent: Intent) {
        when (intent.action) {
            Reminder.ACTION -> { Reminder.show(ctx); Reminder.schedule(ctx); ProgressWidget.refresh(ctx) }
            Intent.ACTION_BOOT_COMPLETED, Intent.ACTION_MY_PACKAGE_REPLACED,
            Intent.ACTION_TIME_CHANGED, Intent.ACTION_TIMEZONE_CHANGED, Intent.ACTION_DATE_CHANGED -> {
                Reminder.schedule(ctx); ProgressWidget.refresh(ctx)
            }
        }
    }
}
