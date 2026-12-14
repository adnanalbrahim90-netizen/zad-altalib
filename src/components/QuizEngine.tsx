"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, Clock, Lightbulb, X } from "lucide-react";
import type { Quiz } from "@/types";
import { formatTime, toArabicDigits } from "@/lib/utils";

export interface QuizAnswers {
  /** Index chosen per question, or null when unanswered (time ran out). */
  picks: (number | null)[];
  seconds: number;
}

const LETTERS = ["أ", "ب", "ج", "د"];

export default function QuizEngine({
  quiz,
  timed,
  onFinish,
  onExit,
}: {
  quiz: Quiz;
  timed: boolean;
  onFinish: (a: QuizAnswers) => void;
  onExit: () => void;
}) {
  const total = quiz.questions.length;
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>(() => Array(total).fill(null));
  const [elapsed, setElapsed] = useState(0);
  const limit = quiz.durationMinutes * 60;
  const finished = useRef(false);

  const q = quiz.questions[index];
  const picked = picks[index];
  const answered = picked !== null;

  const finish = (final: (number | null)[], secs: number) => {
    if (finished.current) return;
    finished.current = true;
    onFinish({ picks: final, seconds: secs });
  };

  useEffect(() => {
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (timed && elapsed >= limit) finish(picks, limit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed, timed, limit]);

  const correctSoFar = useMemo(
    () => picks.filter((p, i) => p !== null && p === quiz.questions[i].answerIndex).length,
    [picks, quiz.questions],
  );

  function choose(i: number) {
    if (answered) return;
    setPicks((p) => p.map((v, k) => (k === index ? i : v)));
  }

  function next() {
    if (index + 1 < total) setIndex(index + 1);
    else finish(picks, elapsed);
  }

  const remaining = Math.max(0, limit - elapsed);
  const progress = ((index + (answered ? 1 : 0)) / total) * 100;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <button type="button" onClick={onExit} className="btn-ghost min-h-10 px-3 text-xs">
          إنهاء
        </button>
        <div className="text-center">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{quiz.subject}</p>
          <p className="text-sm font-black">
            السؤال {toArabicDigits(index + 1)} من {toArabicDigits(total)}
          </p>
        </div>
        <div
          className={`flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-black tabular-nums ${
            timed && remaining <= 30
              ? "animate-pulse bg-rose-100 text-rose-600 dark:bg-rose-500/20"
              : "bg-white text-indigo-950 shadow-soft dark:bg-ink-700 dark:text-white"
          }`}
          aria-label={timed ? "الوقت المتبقي" : "الوقت المنقضي"}
          dir="ltr"
        >
          <Clock className="size-4" aria-hidden />
          {formatTime(timed ? remaining : elapsed)}
        </div>
      </div>

      <div className="mb-6 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-ink-700" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
        <motion.div
          className="h-full rounded-full bg-gradient-to-l from-emerald-400 to-emerald-600"
          animate={{ width: `${progress}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={q.id}
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.22 }}
          className="card p-5 sm:p-6"
        >
          <span className={`chip mb-3 ${q.kind === "tf" ? "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300" : "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"}`}>
            {q.kind === "tf" ? "صح أم خطأ" : "اختيار من متعدد"}
          </span>
          <h2 className="mb-5 text-lg font-extrabold leading-relaxed sm:text-xl" dir="auto">
            {q.question}
          </h2>

          <div className={`grid gap-2.5 ${q.kind === "tf" ? "grid-cols-2" : ""}`}>
            {q.options.map((opt, i) => {
              const isCorrect = i === q.answerIndex;
              const isPicked = i === picked;
              let style =
                "border-slate-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/50 dark:border-white/10 dark:bg-ink-700 dark:hover:border-emerald-500/60";
              if (answered && isCorrect) style = "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200";
              else if (answered && isPicked) style = "border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-500/15 dark:text-rose-200";
              else if (answered) style = "border-slate-200 bg-white opacity-60 dark:border-white/10 dark:bg-ink-700";
              return (
                <motion.button
                  key={opt}
                  type="button"
                  whileTap={answered ? undefined : { scale: 0.97 }}
                  animate={answered && isPicked && !isCorrect ? { x: [0, -6, 6, -4, 4, 0] } : {}}
                  transition={{ duration: 0.35 }}
                  onClick={() => choose(i)}
                  disabled={answered}
                  className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 p-3 text-start font-bold transition ${style}`}
                >
                  <span
                    className={`grid size-8 shrink-0 place-items-center rounded-lg text-sm font-black ${
                      answered && isCorrect
                        ? "bg-emerald-500 text-white"
                        : answered && isPicked
                          ? "bg-rose-500 text-white"
                          : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                    }`}
                    aria-hidden
                  >
                    {answered && isCorrect ? <Check className="size-4" /> : answered && isPicked ? <X className="size-4" /> : q.kind === "tf" ? (i === 0 ? "✓" : "✗") : LETTERS[i]}
                  </span>
                  <span className="flex-1" dir="auto">
                    {opt}
                  </span>
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence>
            {answered && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="overflow-hidden"
              >
                <div
                  className={`mt-4 rounded-2xl p-4 ${
                    picked === q.answerIndex
                      ? "bg-emerald-50 dark:bg-emerald-500/10"
                      : "bg-amber-50 dark:bg-amber-500/10"
                  }`}
                  role="status"
                >
                  <p className={`mb-1 flex items-center gap-1.5 font-black ${picked === q.answerIndex ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300"}`}>
                    <Lightbulb className="size-4" aria-hidden />
                    {picked === q.answerIndex ? "إجابة صحيحة، أحسنت!" : `الإجابة الصحيحة: ${q.options[q.answerIndex]}`}
                  </p>
                  <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-300" dir="auto">
                    {q.explanation}
                  </p>
                </div>
                <button type="button" onClick={next} className="btn-primary mt-4 w-full text-base">
                  {index + 1 < total ? "السؤال التالي" : "عرض النتيجة"}
                  <ArrowLeft className="size-5" aria-hidden />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      <p className="mt-4 text-center text-sm font-bold text-slate-500 dark:text-slate-400">
        إجابات صحيحة حتى الآن: <span className="text-emerald-600 dark:text-emerald-400">{toArabicDigits(correctSoFar)}</span>
      </p>
    </div>
  );
}
