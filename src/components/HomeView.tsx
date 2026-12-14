"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpenText, CheckCircle2, Download, FileText, Sparkles, Timer, Trophy } from "lucide-react";
import type { Review } from "@/types";
import { REVIEWS } from "@/data/reviews";
import { GRADE_TRACKS } from "@/data/curriculum";
import { QUIZZES, TOTAL_QUESTIONS } from "@/data/quizzes";
import ReviewCard from "./ReviewCard";
import PreviewModal from "./PreviewModal";
import { formatNumber, toArabicDigits } from "@/lib/utils";

const fade = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.35 } }),
};

export default function HomeView() {
  const [open, setOpen] = useState<Review | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const top = [...REVIEWS].sort((a, b) => b.downloads - a.downloads).slice(0, 6);
  const totalDownloads = REVIEWS.reduce((n, r) => n + r.downloads, 0);

  const stats = [
    { icon: FileText, value: formatNumber(REVIEWS.length), label: "مذكرة وملخص" },
    { icon: Timer, value: formatNumber(QUIZZES.length), label: "اختبارًا تفاعليًا" },
    { icon: CheckCircle2, value: formatNumber(TOTAL_QUESTIONS), label: "سؤالًا مع الشرح" },
    { icon: Download, value: formatNumber(totalDownloads), label: "عملية تحميل" },
  ];

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-indigo-950 px-6 py-10 text-white sm:px-10 sm:py-14 dark:bg-ink-800">
        <div className="pointer-events-none absolute -end-20 -top-24 size-72 rounded-full bg-emerald-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 start-10 size-64 rounded-full bg-amber-500/15 blur-3xl" />
        <svg className="pointer-events-none absolute inset-0 size-full opacity-[0.07]" aria-hidden>
          <defs>
            <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse">
              <path d="M28 0H0V28" fill="none" stroke="white" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        <motion.div initial="hidden" animate="show" className="relative max-w-2xl">
          <motion.span custom={0} variants={fade} className="chip mb-4 bg-amber-500 text-white">
            <Sparkles className="size-3.5" aria-hidden />
            وفق مناهج وزارة التربية الكويتية
          </motion.span>
          <motion.h1 custom={1} variants={fade} className="text-3xl font-black leading-tight sm:text-5xl">
            كل ما تحتاجه للتفوق
            <span className="block text-emerald-400">في مكان واحد</span>
          </motion.h1>
          <motion.p custom={2} variants={fade} className="mt-4 text-base leading-relaxed text-indigo-100 sm:text-lg">
            مذكرات وملخصات ونماذج اختبارات محلولة، واختبارات تفاعلية بتصحيح فوري، من الصف السادس حتى الثاني عشر بقسميه العلمي والأدبي.
          </motion.p>
          <motion.div custom={3} variants={fade} className="mt-7 flex flex-wrap gap-3">
            <Link href="/library" className="btn-primary min-h-12 px-6 text-base">
              <BookOpenText className="size-5" aria-hidden />
              تصفح المذكرات
            </Link>
            <Link href="/quizzes" className="btn min-h-12 bg-white/10 px-6 text-base text-white ring-1 ring-white/25 hover:bg-white/15">
              <Timer className="size-5" aria-hidden />
              ابدأ اختبارًا
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ icon: Icon, value, label }, i) => (
          <motion.div
            key={label}
            custom={i}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={fade}
            className="card flex items-center gap-3 p-4"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
              <Icon className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-xl font-black tabular-nums">{value}</p>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</p>
            </div>
          </motion.div>
        ))}
      </section>

      {/* Classes */}
      <section>
        <div className="mb-4">
          <h2 className="text-xl font-black sm:text-2xl">اختر صفك</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">ادخل مباشرة إلى مذكرات صفك ومواده</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {GRADE_TRACKS.map((g, i) => {
            const count = REVIEWS.filter((r) => r.grade === g.grade && r.track === g.track).length;
            return (
              <motion.div key={g.key} custom={i} initial="hidden" whileInView="show" viewport={{ once: true }} variants={fade}>
                <Link
                  href={`/library?stage=${encodeURIComponent(g.stage)}&grade=${encodeURIComponent(g.grade)}&track=${encodeURIComponent(g.track)}`}
                  className="card group flex h-full flex-col justify-between gap-3 p-4 transition hover:-translate-y-0.5 hover:border-emerald-300 active:scale-[0.97] dark:hover:border-emerald-500/40"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`chip ${
                        g.stage === "متوسط"
                          ? "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300"
                          : "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                      }`}
                    >
                      {g.stage}
                    </span>
                    <ArrowLeft className="size-4 text-slate-300 transition group-hover:-translate-x-1 group-hover:text-emerald-500" aria-hidden />
                  </div>
                  <div>
                    <p className="font-black leading-tight">{g.label}</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {toArabicDigits(g.subjects.length)} مواد · {toArabicDigits(count)} ملف
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Top downloads */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-black sm:text-2xl">
              <Trophy className="size-6 text-amber-500" aria-hidden />
              الأكثر تحميلًا
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">المذكرات التي يعتمد عليها الطلاب هذا الفصل</p>
          </div>
          <Link href="/library" className="flex items-center gap-1 text-sm font-bold text-emerald-600 hover:underline dark:text-emerald-400">
            عرض الكل
            <ArrowLeft className="size-4" aria-hidden />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {top.map((r) => (
            <ReviewCard key={r.id} review={r} onOpen={setOpen} />
          ))}
        </div>
      </section>

      {/* Quiz CTA */}
      <section className="card relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -start-16 -top-16 size-52 rounded-full bg-emerald-500/10 blur-2xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <h2 className="text-xl font-black sm:text-2xl">اختبر نفسك قبل الامتحان</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              اختر صفك ومادتك وابدأ اختبارًا قصيرًا بمؤقت زمني، تحصل بعده على درجتك وتقديرك وشرح كل خطأ.
            </p>
          </div>
          <Link href="/quizzes" className="btn-indigo min-h-12 shrink-0 px-6 text-base">
            <Timer className="size-5" aria-hidden />
            إلى الاختبارات
          </Link>
        </div>
      </section>

      <PreviewModal review={open} onClose={close} />
    </div>
  );
}
