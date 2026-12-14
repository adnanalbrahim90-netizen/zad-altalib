import type { Quiz, QuizQuestion, Grade, Track, Subject } from "@/types";
import { GRADE_TRACKS } from "./curriculum";
import type { Bank, RawQuestion } from "./questions/types";
import { RELIGION_ARABIC } from "./questions/religion-arabic";
import { LANGUAGES } from "./questions/languages";
import { MATH_SCIENCE } from "./questions/math-science";
import { HUMANITIES } from "./questions/humanities";
import { GENERATED } from "./questions/generated";
import { EXTRA_RELIGION } from "./questions/extra-religion";
import { EXTRA_ARABIC } from "./questions/extra-arabic";
import { EXTRA_ENGLISH } from "./questions/extra-english";
import { EXTRA_SCIENCE } from "./questions/extra-science";
import { EXTRA_SOCIAL } from "./questions/extra-social";
import { EXTRA_HUMANITIES } from "./questions/extra-humanities";

/** Merge banks: every source adds its questions to the same subject|grade key. */
function merge(...banks: Bank[]): Bank {
  const out: Bank = {};
  for (const b of banks) for (const [k, list] of Object.entries(b)) out[k] = [...(out[k] ?? []), ...list];
  return out;
}

export const BANK: Bank = merge(
  RELIGION_ARABIC,
  LANGUAGES,
  MATH_SCIENCE,
  HUMANITIES,
  GENERATED,
  EXTRA_RELIGION,
  EXTRA_ARABIC,
  EXTRA_ENGLISH,
  EXTRA_SCIENCE,
  EXTRA_SOCIAL,
  EXTRA_HUMANITIES,
);

/** Small deterministic hash so option order is stable between server and client. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function toQuestion(raw: RawQuestion, id: string): QuizQuestion {
  const [question, answer, explanation] = raw;
  if (typeof answer === "boolean") {
    return { id, kind: "tf", question, options: ["صح", "خطأ"], answerIndex: answer ? 0 : 1, explanation };
  }
  // Source lists the correct option first; rotate so the answer lands in a varied slot.
  const shift = hash(question) % answer.length;
  const options = answer.map((_, i) => answer[(i + shift) % answer.length]);
  const answerIndex = (answer.length - shift) % answer.length;
  return { id, kind: "mcq", question, options, answerIndex, explanation };
}

function buildQuizzes(): Quiz[] {
  const quizzes: Quiz[] = [];
  for (const gt of GRADE_TRACKS) {
    for (const subject of gt.subjects) {
      const raw = BANK[`${subject}|${gt.grade}`];
      if (!raw || raw.length === 0) continue;
      const id = `${gt.key}-${hash(subject).toString(36)}`;
      quizzes.push({
        id,
        grade: gt.grade,
        track: gt.track,
        subject,
        title: `اختبار ${subject} - ${gt.label}`,
        durationMinutes: Math.max(5, Math.ceil(raw.length * 0.75)),
        questions: raw.map((q, i) => toQuestion(q, `${id}-q${i + 1}`)),
      });
    }
  }
  return quizzes;
}

export const QUIZZES: Quiz[] = buildQuizzes();

export function findQuiz(grade: Grade, track: Track, subject: Subject): Quiz | undefined {
  return QUIZZES.find((q) => q.grade === grade && q.track === track && q.subject === subject);
}

export const TOTAL_QUESTIONS = QUIZZES.reduce((n, q) => n + q.questions.length, 0);
