"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Download, FileText, Heart, Loader2, Printer, X } from "lucide-react";
import type { Review, SummarySection } from "@/types";
import { useApp } from "@/lib/store";
import { downloadReviewPdf } from "@/lib/pdf";
import { classLabel, formatNumber, loadNote, siteUrl, whatsappUrl } from "@/lib/utils";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.56.93.95-3.47-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.43 9.44-9.43a9.38 9.38 0 0 1 9.43 9.44c0 5.2-4.23 9.43-9.45 9.43m8.03-17.46A11.3 11.3 0 0 0 12.05.7C5.79.7.7 5.79.7 12.04c0 2 .52 3.95 1.52 5.67L.6 23.6l6.03-1.58a11.3 11.3 0 0 0 5.42 1.38h.01c6.25 0 11.34-5.09 11.34-11.34 0-3.03-1.18-5.88-3.32-8.02" />
    </svg>
  );
}

export default function PreviewModal({ review, onClose }: { review: Review | null; onClose: () => void }) {
  const { isFavorite, toggleFavorite, countDownload, extraDownloads } = useApp();
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [content, setContent] = useState<SummarySection[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    setContent(null);
    setLoadError(false);
    if (!review) return;
    let alive = true;
    loadNote(review.id)
      .then((c) => alive && setContent(c))
      .catch(() => alive && setLoadError(true));
    return () => {
      alive = false;
    };
  }, [review]);

  useEffect(() => {
    setState("idle");
    if (!review) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [review, onClose]);

  async function download() {
    if (!review || !content) return;
    setState("loading");
    try {
      await downloadReviewPdf(review, content);
      countDownload(review.id);
      setState("done");
    } catch {
      setState("error");
    }
  }

  const share = review
    ? whatsappUrl(`📘 ${review.title}\n${review.subject} - ${classLabel(review)}\nحمّلها من زاد الطالب:\n${siteUrl(`/library/?id=${review.id}`)}`)
    : "#";

  return (
    <AnimatePresence>
      {review && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-indigo-950/50 backdrop-blur-sm sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="preview-title"
            className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl dark:bg-ink-800"
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3 border-b border-slate-100 p-5 dark:border-white/10">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-indigo-950 text-amber-400 dark:bg-indigo-500 dark:text-white">
                <FileText className="size-6" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <h2 id="preview-title" className="text-lg font-black leading-snug text-indigo-950 dark:text-white">
                  {review.title}
                </h2>
                <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                  {review.subject} · {classLabel(review)} · الفصل {review.semester} · {review.teacherName}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="grid size-10 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600 transition active:scale-90 dark:bg-white/10 dark:text-slate-300"
                aria-label="إغلاق"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 px-5 pt-4 text-xs font-bold">
              <span className="chip bg-amber-500 text-white">{review.fileType}</span>
              <span className="chip bg-slate-100 dark:bg-white/10" dir="ltr">{review.fileSize}</span>
              <span className="chip bg-slate-100 dark:bg-white/10">الصفحات: {formatNumber(review.pagesCount)}</span>
              <span className="chip bg-slate-100 dark:bg-white/10">
                {formatNumber(review.downloads + (extraDownloads[review.id] ?? 0))} تحميل
              </span>
            </div>

            <div className="print-area flex-1 overflow-y-auto px-5 py-4">
              <h3 className="mb-2 hidden text-xl font-black print:block">{review.title}</h3>
              {!content && !loadError && (
                <div className="space-y-3" aria-label="جارٍ تحميل المحتوى">
                  {[0, 1, 2].map((k) => (
                    <div key={k} className="h-32 animate-pulse rounded-2xl bg-slate-100 dark:bg-ink-700/50" />
                  ))}
                </div>
              )}
              {loadError && (
                <p className="rounded-2xl bg-rose-50 p-4 text-center font-bold text-rose-600 dark:bg-rose-500/10">
                  تعذر تحميل محتوى الملف، تأكد من الاتصال بالإنترنت ثم أعد فتحه.
                </p>
              )}
              {content?.map((s, i) => (
                <motion.section
                  key={s.heading}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(0.05 * i, 0.3) }}
                  className="mb-4 rounded-2xl border border-slate-100 bg-snow p-4 dark:border-white/5 dark:bg-ink-700/50"
                >
                  <h4 className="mb-2 border-s-4 border-emerald-500 ps-2.5 font-extrabold text-indigo-950 dark:text-white">{s.heading}</h4>
                  <ul className="space-y-1.5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                    {s.points.map((p, k) => (
                      <li key={k} className="flex gap-2" dir="auto">
                        <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </motion.section>
              ))}
              {content && (
                <p className="text-center text-xs text-slate-400">
                  هذا هو المحتوى الكامل للملف · {formatNumber(review.pagesCount)} صفحات عند التحميل
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-slate-100 p-4 sm:grid-cols-4 dark:border-white/10">
              <button type="button" onClick={download} disabled={state === "loading" || !content} className="btn-primary col-span-2 sm:col-span-1">
                {state === "loading" ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : state === "done" ? (
                  <CheckCircle2 className="size-4" />
                ) : (
                  <Download className="size-4" />
                )}
                {state === "loading" ? "جارٍ التجهيز…" : state === "done" ? "تم التحميل" : "تحميل مباشر"}
              </button>
              <a href={share} target="_blank" rel="noopener noreferrer" className="btn bg-[#25D366] text-white hover:bg-[#1fb857]">
                <WhatsAppIcon className="size-4" />
                واتساب
              </a>
              <button type="button" onClick={() => window.print()} className="btn-ghost">
                <Printer className="size-4" />
                طباعة
              </button>
              <button type="button" onClick={() => toggleFavorite(review.id)} className="btn-ghost col-span-2 sm:col-span-1">
                <Heart className={`size-4 ${isFavorite(review.id) ? "fill-rose-500 text-rose-500" : ""}`} />
                {isFavorite(review.id) ? "في المفضلة" : "أضف للمفضلة"}
              </button>
              {state === "error" && (
                <p className="col-span-full text-center text-sm font-semibold text-rose-600">
                  تعذر إنشاء الملف، جرّب زر الطباعة واختر الحفظ بصيغة PDF.
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
