"use client";

import { motion } from "framer-motion";
import { Download, Eye, FileText, Heart, User } from "lucide-react";
import type { Review } from "@/types";
import { SUBJECT_TINT } from "@/data/curriculum";
import { useApp } from "@/lib/store";
import { classLabel, formatNumber } from "@/lib/utils";

const TYPE_STYLE: Record<Review["fileType"], string> = {
  "مذكرة PDF": "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300",
  "ملخص قوانين": "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  "اختبارات سابقة": "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  "بنك أسئلة": "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
};

export default function ReviewCard({ review, onOpen }: { review: Review; onOpen: (r: Review) => void }) {
  const { isFavorite, toggleFavorite, extraDownloads } = useApp();
  const fav = isFavorite(review.id);
  const tint = SUBJECT_TINT[review.subject];
  const downloads = review.downloads + (extraDownloads[review.id] ?? 0);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.25 }}
      className="card group flex flex-col overflow-hidden"
    >
      <div className="flex items-start gap-3 p-4">
        <div
          className="relative grid h-16 w-13 shrink-0 place-items-center rounded-lg text-white"
          style={{ background: `linear-gradient(160deg, ${tint}, ${tint}cc)`, width: 52 }}
          aria-hidden
        >
          <FileText className="size-6" />
          <span className="absolute bottom-1 rounded bg-white/25 px-1 text-[9px] font-black tracking-wide">PDF</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-1.5">
            <span className={`chip ${TYPE_STYLE[review.fileType]}`}>{review.fileType}</span>
            {review.downloads > 9000 && (
              <span className="chip bg-amber-500 text-white">الأكثر تحميلًا</span>
            )}
          </div>
          <h3 className="line-clamp-2 text-[15px] font-extrabold leading-snug text-indigo-950 dark:text-white">{review.title}</h3>
          <p className="mt-1 text-xs font-semibold" style={{ color: tint }}>
            {review.subject} · {classLabel(review)} · الفصل {review.semester}
          </p>
        </div>
        <button
          type="button"
          onClick={() => toggleFavorite(review.id)}
          className="grid size-10 shrink-0 place-items-center rounded-full transition hover:bg-rose-50 active:scale-90 dark:hover:bg-white/5"
          aria-label={fav ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
          aria-pressed={fav}
        >
          <motion.span animate={{ scale: fav ? [1, 1.3, 1] : 1 }} transition={{ duration: 0.3 }}>
            <Heart className={`size-5 ${fav ? "fill-rose-500 text-rose-500" : "text-slate-400"}`} />
          </motion.span>
        </button>
      </div>

      <dl className="mx-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center text-xs dark:bg-ink-700/60">
        <div>
          <dt className="text-slate-500 dark:text-slate-400">الحجم</dt>
          <dd className="font-extrabold" dir="ltr">{review.fileSize}</dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">الصفحات</dt>
          <dd className="font-extrabold">{formatNumber(review.pagesCount)}</dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">التحميلات</dt>
          <dd className="font-extrabold">{formatNumber(downloads)}</dd>
        </div>
      </dl>

      <div className="mt-auto flex items-center justify-between gap-2 p-4 pt-3">
        <span className="flex min-w-0 items-center gap-1.5 truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
          <User className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">{review.teacherName}</span>
        </span>
        <button type="button" onClick={() => onOpen(review)} className="btn-primary shrink-0 px-3.5">
          <Eye className="size-4" aria-hidden />
          معاينة وتحميل
          <Download className="size-4 opacity-70" aria-hidden />
        </button>
      </div>
    </motion.article>
  );
}
