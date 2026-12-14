"use client";

import { motion } from "framer-motion";
import { Award, Check, RotateCcw, Share2, Timer, X } from "lucide-react";
import type { Quiz } from "@/types";
import type { QuizAnswers } from "./QuizEngine";
import { formatTime, gradeFor, siteUrl, toArabicDigits, whatsappUrl } from "@/lib/utils";

const TONE = {
  emerald: { ring: "#10B981", text: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500" },
  amber: { ring: "#F59E0B", text: "text-amber-600 dark:text-amber-400", bg: "bg-amber-500" },
  rose: { ring: "#F43F5E", text: "text-rose-600 dark:text-rose-400", bg: "bg-rose-500" },
};

export default function QuizResult({
  quiz,
  answers,
  shareParams,
  onRetry,
  onChooseAnother,
}: {
  quiz: Quiz;
  answers: QuizAnswers;
  shareParams: string;
  onRetry: () => void;
  onChooseAnother: () => void;
}) {
  const total = quiz.questions.length;
  const correct = answers.picks.filter((p, i) => p === quiz.questions[i].answerIndex).length;
  const percent = Math.round((correct / total) * 100);
  const g = gradeFor(percent);
  const tone = TONE[g.tone];
  const mistakes = quiz.questions
    .map((q, i) => ({ q, pick: answers.picks[i] }))
    .filter(({ q, pick }) => pick !== q.answerIndex);

  const R = 54;
  const C = 2 * Math.PI * R;
  const shareText = `حصلت على ${percent}% (${g.label}) في ${quiz.title} على منصة زاد الطالب 🎓\nجرّب الاختبار بنفسك:\n${siteUrl(`/quizzes/?${shareParams}`)}`;

  async function share() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "نتيجتي في زاد الطالب", text: shareText });
        return;
      } catch {
        /* user cancelled, fall through to WhatsApp */
      }
    }
    window.open(whatsappUrl(shareText), "_blank", "noopener");
  }

  return (
    <div className="mx-auto max-w-2xl">
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="card overflow-hidden">
        <div className="relative bg-indigo-950 px-6 pb-8 pt-7 text-center text-white dark:bg-ink-700">
          <div className="pointer-events-none absolute -top-16 start-1/2 size-56 -translate-x-1/2 rounded-full bg-emerald-500/20 blur-3xl" />
          <p className="relative text-sm font-bold text-indigo-200">{quiz.title}</p>
          <div className="relative mx-auto mt-4 size-36">
            <svg viewBox="0 0 120 120" className="size-full -rotate-90">
              <circle cx="60" cy="60" r={R} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="10" />
              <motion.circle
                cx="60"
                cy="60"
                r={R}
                fill="none"
                stroke={tone.ring}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={C}
                initial={{ strokeDashoffset: C }}
                animate={{ strokeDashoffset: C - (C * percent) / 100 }}
                transition={{ duration: 1.1, ease: "easeOut" }}
              />
            </svg>
            <div className="absolute inset-0 grid place-items-center">
              <div>
                <p className="text-4xl font-black tabular-nums" dir="ltr">
                  {percent}%
                </p>
                <p className="text-xs text-indigo-200">
                  {toArabicDigits(correct)} من {toArabicDigits(total)}
                </p>
              </div>
            </div>
          </div>
          <motion.p
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className={`relative mx-auto mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-base font-black text-white ${tone.bg}`}
          >
            <Award className="size-5" aria-hidden />
            التقدير: {g.label}
          </motion.p>
          <p className="relative mt-3 flex items-center justify-center gap-1.5 text-sm text-indigo-200">
            <Timer className="size-4" aria-hidden />
            الزمن: <span dir="ltr">{formatTime(answers.seconds)}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-3">
          <button type="button" onClick={onRetry} className="btn-primary">
            <RotateCcw className="size-4" />
            إعادة الاختبار
          </button>
          <button type="button" onClick={share} className="btn bg-amber-500 text-white hover:bg-amber-600">
            <Share2 className="size-4" />
            شارك نتيجتك
          </button>
          <button type="button" onClick={onChooseAnother} className="btn-ghost">
            اختبار مادة أخرى
          </button>
        </div>
      </motion.div>

      <section className="mt-6">
        <h2 className="mb-3 text-lg font-black">
          {mistakes.length === 0 ? "علامة كاملة! لا توجد أخطاء لمراجعتها 🎉" : `مراجعة الأخطاء (${toArabicDigits(mistakes.length)})`}
        </h2>
        <div className="space-y-3">
          {mistakes.map(({ q, pick }, i) => (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className="card p-4"
            >
              <p className="mb-2 font-extrabold" dir="auto">
                {q.question}
              </p>
              {pick !== null ? (
                <p className="flex items-start gap-1.5 text-sm font-bold text-rose-600 dark:text-rose-400">
                  <X className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>
                    إجابتك: <span dir="auto">{q.options[pick]}</span>
                  </span>
                </p>
              ) : (
                <p className="text-sm font-bold text-slate-500">لم تتم الإجابة (انتهى الوقت)</p>
              )}
              <p className="mt-1 flex items-start gap-1.5 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>
                  الصحيح: <span dir="auto">{q.options[q.answerIndex]}</span>
                </span>
              </p>
              <p className="mt-2 rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-600 dark:bg-ink-700/60 dark:text-slate-300" dir="auto">
                {q.explanation}
              </p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
