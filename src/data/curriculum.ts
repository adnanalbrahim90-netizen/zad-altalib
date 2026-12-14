import type { GradeTrack, Grade, Stage, Subject, Track, FileType, Semester } from "@/types";

const MIDDLE: Subject[] = [
  "التربية الإسلامية",
  "اللغة العربية",
  "اللغة الإنجليزية",
  "الرياضيات",
  "العلوم",
  "الاجتماعيات",
];

/** Classes and subjects following the Kuwaiti Ministry of Education plan. */
export const GRADE_TRACKS: GradeTrack[] = [
  { key: "g6", stage: "متوسط", grade: "السادس", track: "عام", label: "الصف السادس", subjects: MIDDLE },
  { key: "g7", stage: "متوسط", grade: "السابع", track: "عام", label: "الصف السابع", subjects: MIDDLE },
  { key: "g8", stage: "متوسط", grade: "الثامن", track: "عام", label: "الصف الثامن", subjects: MIDDLE },
  { key: "g9", stage: "متوسط", grade: "التاسع", track: "عام", label: "الصف التاسع", subjects: MIDDLE },
  {
    key: "g10",
    stage: "ثانوي",
    grade: "العاشر",
    track: "عام",
    label: "الصف العاشر",
    subjects: [
      "التربية الإسلامية",
      "اللغة العربية",
      "اللغة الإنجليزية",
      "الرياضيات",
      "الفيزياء",
      "الكيمياء",
      "الأحياء",
      "الاجتماعيات",
    ],
  },
  {
    key: "g11s",
    stage: "ثانوي",
    grade: "الحادي عشر",
    track: "علمي",
    label: "الحادي عشر علمي",
    subjects: [
      "التربية الإسلامية",
      "اللغة العربية",
      "اللغة الإنجليزية",
      "الرياضيات",
      "الفيزياء",
      "الكيمياء",
      "الأحياء",
      "الجيولوجيا",
    ],
  },
  {
    key: "g11a",
    stage: "ثانوي",
    grade: "الحادي عشر",
    track: "أدبي",
    label: "الحادي عشر أدبي",
    subjects: [
      "التربية الإسلامية",
      "اللغة العربية",
      "اللغة الإنجليزية",
      "اللغة الفرنسية",
      "التاريخ",
      "الجغرافيا",
      "الفلسفة",
      "علم النفس",
      "الإحصاء",
    ],
  },
  {
    key: "g12s",
    stage: "ثانوي",
    grade: "الثاني عشر",
    track: "علمي",
    label: "الثاني عشر علمي",
    subjects: [
      "التربية الإسلامية",
      "اللغة العربية",
      "اللغة الإنجليزية",
      "الرياضيات",
      "الفيزياء",
      "الكيمياء",
      "الأحياء",
      "الجيولوجيا",
      "الدستور وحقوق الإنسان",
    ],
  },
  {
    key: "g12a",
    stage: "ثانوي",
    grade: "الثاني عشر",
    track: "أدبي",
    label: "الثاني عشر أدبي",
    subjects: [
      "التربية الإسلامية",
      "اللغة العربية",
      "اللغة الإنجليزية",
      "اللغة الفرنسية",
      "التاريخ",
      "الجغرافيا",
      "الفلسفة",
      "الإحصاء",
      "الدستور وحقوق الإنسان",
    ],
  },
];

export const STAGES: Stage[] = ["متوسط", "ثانوي"];
export const SEMESTERS: Semester[] = ["الأول", "الثاني"];
export const FILE_TYPES: FileType[] = ["مذكرة PDF", "ملخص قوانين", "اختبارات سابقة", "بنك أسئلة"];

export function gradesOfStage(stage: Stage | ""): Grade[] {
  const list = GRADE_TRACKS.filter((g) => !stage || g.stage === stage).map((g) => g.grade);
  return Array.from(new Set(list));
}

export function tracksOf(grade: Grade | ""): Track[] {
  const list = GRADE_TRACKS.filter((g) => !grade || g.grade === grade).map((g) => g.track);
  return Array.from(new Set(list));
}

export function subjectsOf(stage: Stage | "", grade: Grade | "", track: Track | ""): Subject[] {
  const list = GRADE_TRACKS.filter(
    (g) => (!stage || g.stage === stage) && (!grade || g.grade === grade) && (!track || g.track === track),
  ).flatMap((g) => g.subjects);
  return Array.from(new Set(list));
}

export function findGradeTrack(grade: Grade, track: Track): GradeTrack | undefined {
  return GRADE_TRACKS.find((g) => g.grade === grade && g.track === track);
}

/** A soft tint per subject so cards are easy to scan. */
export const SUBJECT_TINT: Record<Subject, string> = {
  "التربية الإسلامية": "#0E9F6E",
  "اللغة العربية": "#B45309",
  "اللغة الإنجليزية": "#2563EB",
  الرياضيات: "#4F46E5",
  العلوم: "#0D9488",
  الاجتماعيات: "#A16207",
  الفيزياء: "#7C3AED",
  الكيمياء: "#DB2777",
  الأحياء: "#16A34A",
  الجيولوجيا: "#92400E",
  "اللغة الفرنسية": "#1D4ED8",
  التاريخ: "#9A3412",
  الجغرافيا: "#0369A1",
  الفلسفة: "#6D28D9",
  "علم النفس": "#BE185D",
  الإحصاء: "#0F766E",
  "الدستور وحقوق الإنسان": "#B91C1C",
};
