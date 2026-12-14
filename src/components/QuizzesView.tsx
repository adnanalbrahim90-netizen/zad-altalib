"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, Clock, ListChecks, Play, Timer } from "lucide-react";
import type { GradeTrack, Quiz, Subject } from "@/types";
import { GRADE_TRACKS, SUBJECT_TINT } from "@/data/curriculum";
import { QUIZZES, findQuiz } from "@/data/quizzes";
import QuizEngine, { type QuizAnswers } from "./QuizEngine";
import QuizResult from "./QuizResult";
import { toArabicDigits } from "@/lib/utils";

type Phase = "select" | "play" | "result";

export default function QuizzesView() {
  const params = useSearchParams();
  const router = useRouter();
  const [gt, setGt] = useState<GradeTrack | null>(null);
  const [subject, setSubject] = useState<Subject | null>(null);
  const [timed, setTimed] = useState(true);
  const [phase, setPhase] = useState<Phase>("select");
  const [answers, setAnswers] = useState<QuizAnswers | null>(null);
  const [round, setRound] = useState(0);

  // Allow deep links such as /quizzes?class=g9&subject=العلوم
  useEffect(() => {
    const cls = GRADE_TRACKS.find((g) => g.key === params.get("class"));
    if (!cls) return;
    setGt(cls);
    const s = params.get("subject") as Subject | null;
    if (s && cls.subjects.includes(s)) setSubject(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const quiz: Quiz | undefined = useMemo(
    () => (gt && subject ? findQuiz(gt.grade, gt.track, subject) : undefined),
    [gt, subject],
  );

  const shareParams = gt && subject ? `class=${gt.key}&subject=${encodeURIComponent(subject)}` : "";

  useEffect(() => {
    if (shareParams) router.replace(`/quizzes/?${shareParams}`, { scroll: false });
  }, [shareParams, router]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [phase]);

  function start() {
    setAnswers(null);
    setRound((r) => r + 1);
    setPhase("play");
  }

  function reset() {
    setPhase("select");
    setSubject(null);
    setAnswers(null);
    router.replace("/quizzes/", { scroll: false });
  }

  if (phase === "play" && quiz) {
    return (
      <QuizEngine
        key={round}
        quiz={quiz}
        timed={timed}
        onExit={() => setPhase("select")}
        onFinish={(a) => {
          setAnswers(a);
          setPhase("result");
        }}
      />
    );
  }

  if (phase === "result" && quiz && answers) {
    return <QuizResult quiz={quiz} answers={answers} shareParams={shareParams} onRetry={start} onChooseAnother={reset} />;
  }

  const middle = GRADE_TRACKS.filter((g) => g.stage === "متوسط");
  const secondary = GRADE_TRACKS.filter((g) => g.stage === "ثانوي");

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black sm:text-3xl">الاختبارات التفاعلية</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {toArabicDigits(QUIZZES.length)} اختبارًا لكل مادة وصف، مع تصحيح فوري وشرح لكل إجابة
        </p>
      </div>

      <Step n={1} title="اختر صفك" done={!!gt}>
        {[
          { label: "المرحلة المتوسطة", list: middle },
          { label: "المرحلة الثانوية", list: secondary },
        ].map((group) => (
          <div key={group.label} className="mb-3">
            <p className="mb-2 text-xs font-bold text-slate-500 dark:text-slate-400">{group.label}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {group.list.map((g) => {
                const on = gt?.key === g.key;
                return (
                  <motion.button
                    key={g.key}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      setGt(g);
                      if (subject && !g.subjects.includes(subject)) setSubject(null);
                    }}
                    className={`min-h-14 rounded-2xl border-2 px-3 py-2.5 text-sm font-extrabold transition ${
                      on
                        ? "border-indigo-950 bg-indigo-950 text-white dark:border-indigo-400 dark:bg-indigo-500"
                        : "border-slate-200 bg-white hover:border-indigo-300 dark:border-white/10 dark:bg-ink-800"
                    }`}
                    aria-pressed={on}
                  >
                    {g.label}
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}
      </Step>

      <AnimatePresence>
        {gt && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Step n={2} title={`اختر المادة · ${gt.label}`} done={!!subject}>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {gt.subjects.map((s) => {
                  const on = subject === s;
                  const qz = findQuiz(gt.grade, gt.track, s);
                  return (
                    <motion.button
                      key={s}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setSubject(s)}
                      className={`flex min-h-16 items-center gap-2.5 rounded-2xl border-2 p-3 text-start transition ${
                        on ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10" : "border-slate-200 bg-white hover:border-emerald-300 dark:border-white/10 dark:bg-ink-800"
                      }`}
                      aria-pressed={on}
                    >
                      <span className="size-3 shrink-0 rounded-full" style={{ background: SUBJECT_TINT[s] }} aria-hidden />
                      <span className="min-w-0">
                        <span className="block text-sm font-extrabold leading-tight">{s}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {toArabicDigits(qz?.questions.length ?? 0)} أسئلة
                        </span>
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </Step>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {quiz && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Step n={3} title="ابدأ الاختبار" done={false}>
              <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-lg font-black">{quiz.title}</p>
                  <p className="mt-1 flex flex-wrap gap-3 text-sm text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <ListChecks className="size-4" aria-hidden />
                      {toArabicDigits(quiz.questions.length)} أسئلة
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="size-4" aria-hidden />
                      {toArabicDigits(quiz.durationMinutes)} دقائق
                    </span>
                  </p>
                  <div className="mt-3 flex items-center gap-3 text-sm font-bold">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={timed}
                      aria-label="المؤقت الزمني"
                      onClick={() => setTimed((t) => !t)}
                      className={`relative h-7 w-12 shrink-0 rounded-full transition ${timed ? "bg-emerald-500" : "bg-slate-300 dark:bg-ink-600"}`}
                    >
                      <motion.span
                        layout
                        className="absolute top-1 size-5 rounded-full bg-white shadow"
                        style={{ insetInlineStart: timed ? "1.5rem" : "0.25rem" }}
                      />
                    </button>
                    <Timer className="size-4" aria-hidden />
                    مؤقت زمني {timed ? "مفعّل" : "متوقف"}
                  </div>
                </div>
                <motion.button type="button" whileTap={{ scale: 0.97 }} onClick={start} className="btn-primary min-h-14 px-8 text-base">
                  <Play className="size-5" aria-hidden />
                  ابدأ الآن
                </motion.button>
              </div>
            </Step>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Step({ n, title, done, children }: { n: number; title: string; done: boolean; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      <h2 className="mb-3 flex items-center gap-2 text-base font-black">
        <span
          className={`grid size-7 place-items-center rounded-full text-sm text-white ${done ? "bg-emerald-500" : "bg-indigo-950 dark:bg-indigo-500"}`}
        >
          {toArabicDigits(n)}
        </span>
        {title}
        {done && <ChevronLeft className="size-4 text-emerald-500" aria-hidden />}
      </h2>
      {children}
    </section>
  );
}
