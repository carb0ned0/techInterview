package io.github.carb0ned0.techinterview

import android.app.PendingIntent
import androidx.core.net.toUri
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RectF
import android.os.Bundle
import android.widget.RemoteViews
import androidx.core.content.ContextCompat
import androidx.core.graphics.createBitmap

/** Home-screen widget: a ring with the course %, streak and cards due, and a button to the next lesson. */
class ProgressWidget : AppWidgetProvider() {

    override fun onUpdate(ctx: Context, mgr: AppWidgetManager, ids: IntArray) {
        ids.forEach { mgr.updateAppWidget(it, views(ctx, narrow(mgr, it))) }
    }

    /** The widget was resized: the narrow and the wide one say things differently. */
    override fun onAppWidgetOptionsChanged(ctx: Context, mgr: AppWidgetManager, id: Int, options: Bundle?) {
        mgr.updateAppWidget(id, views(ctx, narrow(mgr, id)))
    }

    companion object {
        /** Redraws every placed widget (after the page shares new numbers, or a new day starts). */
        fun refresh(ctx: Context) {
            val mgr = AppWidgetManager.getInstance(ctx)
            val ids = mgr.getAppWidgetIds(ComponentName(ctx, ProgressWidget::class.java))
            ids.forEach { mgr.updateAppWidget(it, views(ctx, narrow(mgr, it))) }
        }

        /** About two cells wide (also when the home screen doesn't say): only short texts fit. */
        private fun narrow(mgr: AppWidgetManager, id: Int): Boolean =
            mgr.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) < 230

        private fun views(ctx: Context, narrow: Boolean): RemoteViews {
            val s = Summary.load(ctx)
            val v = RemoteViews(ctx.packageName, R.layout.widget_progress)
            v.setImageViewBitmap(R.id.w_ring, ring(ctx, s?.pct ?: 0))
            v.setTextViewText(R.id.w_pct, "${s?.pct ?: 0}%")
            if (narrow) {
                v.setTextViewText(R.id.w_title, if (s == null) ctx.getString(R.string.w_ready) else "${s.done}/${s.total}")
                v.setTextViewText(R.id.w_stats, when {
                    s == null -> ctx.getString(R.string.w_start_short)
                    s.streak > 0 -> "${s.streak}-day streak"
                    s.due > 0 -> "${s.due} due"
                    else -> ctx.getString(R.string.w_lessons)
                })
                v.setTextViewText(R.id.w_go, s?.nextNum?.let { ctx.getString(R.string.w_lesson, it) } ?: ctx.getString(R.string.w_open_short))
            } else if (s == null) {
                v.setTextViewText(R.id.w_stats, ctx.getString(R.string.w_start))
                v.setTextViewText(R.id.w_go, ctx.getString(R.string.w_open))
            } else {
                val bits = mutableListOf("${s.done}/${s.total} lessons")
                if (s.streak > 0) bits.add("${s.streak}-day streak")
                if (s.due > 0) bits.add("${s.due} card${if (s.due == 1) "" else "s"} due")
                if (s.studiedToday()) bits.add("studied today")
                v.setTextViewText(R.id.w_stats, bits.joinToString(" · "))
                v.setTextViewText(R.id.w_go, s.nextLabel() ?: ctx.getString(R.string.w_open))
            }
            val uri = s?.openUri() ?: MainActivity.START.toUri()
            val pi = PendingIntent.getActivity(ctx, 1, Summary.openIntent(ctx, uri), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            v.setOnClickPendingIntent(R.id.w_go, pi)
            v.setOnClickPendingIntent(R.id.w_root, pi)
            return v
        }

        /**
         * The progress ring, drawn as a bitmap because widgets can't draw arcs themselves. A bitmap keeps its colours
         * when the phone switches between light and dark, so it only uses colours that suit both; the number is a
         * normal text view, which follows the theme.
         */
        private fun ring(ctx: Context, pct: Int): Bitmap {
            val d = ctx.resources.displayMetrics.density
            val size = (56 * d).toInt()
            val bmp = createBitmap(size, size)
            val c = Canvas(bmp)
            val stroke = 6 * d
            val r = RectF(stroke / 2, stroke / 2, size - stroke / 2, size - stroke / 2)
            val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE; strokeWidth = stroke; strokeCap = Paint.Cap.ROUND }
            p.color = ContextCompat.getColor(ctx, R.color.widget_track)
            c.drawArc(r, 0f, 360f, false, p)
            if (pct > 0) {
                p.color = ContextCompat.getColor(ctx, R.color.brand_ring)
                c.drawArc(r, -90f, 360f * pct / 100f, false, p)
            }
            return bmp
        }
    }
}
