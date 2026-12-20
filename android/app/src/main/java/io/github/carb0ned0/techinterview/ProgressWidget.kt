package io.github.carb0ned0.techinterview

import android.app.PendingIntent
import androidx.core.net.toUri
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.widget.RemoteViews
import androidx.core.content.ContextCompat
import androidx.core.graphics.createBitmap

/** Home-screen widget: a ring with the course %, streak and reviews due, and a button to the next lesson. */
class ProgressWidget : AppWidgetProvider() {

    override fun onUpdate(ctx: Context, mgr: AppWidgetManager, ids: IntArray) {
        ids.forEach { mgr.updateAppWidget(it, views(ctx)) }
    }

    companion object {
        /** Redraws every placed widget (after the page shares new numbers, or a new day starts). */
        fun refresh(ctx: Context) {
            val mgr = AppWidgetManager.getInstance(ctx)
            val ids = mgr.getAppWidgetIds(ComponentName(ctx, ProgressWidget::class.java))
            if (ids.isNotEmpty()) ids.forEach { mgr.updateAppWidget(it, views(ctx)) }
        }

        private fun views(ctx: Context): RemoteViews {
            val s = Summary.load(ctx)
            val v = RemoteViews(ctx.packageName, R.layout.widget_progress)
            v.setImageViewBitmap(R.id.w_ring, ring(ctx, s?.pct ?: 0))
            if (s == null) {
                v.setTextViewText(R.id.w_stats, ctx.getString(R.string.w_start))
                v.setTextViewText(R.id.w_go, ctx.getString(R.string.w_open))
            } else {
                val bits = mutableListOf("${s.done}/${s.total} lessons")
                if (s.streak > 0) bits.add("🔥 ${s.streak}")
                if (s.due > 0) bits.add("${s.due} due")
                if (s.studiedToday()) bits.add("✓ today")
                v.setTextViewText(R.id.w_stats, bits.joinToString(" · "))
                v.setTextViewText(R.id.w_go, s.nextLabel()?.let { "▶ $it" } ?: ctx.getString(R.string.w_open))
            }
            val uri = s?.openUri() ?: MainActivity.START.toUri()
            val pi = PendingIntent.getActivity(ctx, 1, Summary.openIntent(ctx, uri), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            v.setOnClickPendingIntent(R.id.w_go, pi)
            v.setOnClickPendingIntent(R.id.w_root, pi)
            return v
        }

        /** The progress ring, drawn as a bitmap because widgets can't draw arcs themselves. */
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
                p.color = ContextCompat.getColor(ctx, R.color.brand_yellow)
                c.drawArc(r, -90f, 360f * pct / 100f, false, p)
            }
            val night = (ctx.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES
            val t = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = ContextCompat.getColor(ctx, R.color.page_ink)
                textSize = 15 * d
                textAlign = Paint.Align.CENTER
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            if (night) t.alpha = 235
            c.drawText("$pct%", size / 2f, size / 2f - (t.descent() + t.ascent()) / 2, t)
            return bmp
        }
    }
}
