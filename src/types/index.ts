export type Stage = "متوسط" | "ثانوي";

export type Grade =
  | "السادس"
  | "السابع"
  | "الثامن"
  | "التاسع"
  | "العاشر"
  | "الحادي عشر"
  | "الثاني عشر";

export type Track = "عام" | "علمي" | "أدبي";

export type Semester = "الأول" | "الثاني";

export type Subject =
  | "التربية الإسلامية"
  | "اللغة العربية"
  | "اللغة الإنجليزية"
  | "الرياضيات"
  | "العلوم"
  | "الاجتماعيات"
  | "الفيزياء"
  | "الكيمياء"
  | "الأحياء"
  | "الجيولوجيا"
  | "اللغة الفرنسية"
  | "التاريخ"
  | "الجغرافيا"
  | "الفلسفة"
  | "علم النفس"
  | "الإحصاء"
  | "الدستور وحقوق الإنسان";

export type FileType = "مذكرة PDF" | "ملخص قوانين" | "اختبارات سابقة" | "بنك أسئلة";

/** One section of a note's preview: a heading and its points. */
export interface SummarySection {
  heading: string;
  points: string[];
}

export interface Review {
  id: string;
  title: string;
  stage: Stage;
  grade: Grade;
  track: Track;
  semester: Semester;
  subject: Subject;
  fileType: FileType;
  fileSize: string;
  pagesCount: number;
  downloads: number;
  /** Headings of the note's sections; the full text is in public/notes/<id>.json. */
  sections: string[];
  teacherName: string;
}

export type QuestionKind = "mcq" | "tf";

export interface QuizQuestion {
  id: string;
  kind: QuestionKind;
  question: string;
  /** For "tf" questions the options are always ["صح", "خطأ"]. */
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  grade: Grade;
  track: Track;
  subject: Subject;
  title: string;
  durationMinutes: number;
  questions: QuizQuestion[];
}

/** A class the student can pick: a grade plus its track. */
export interface GradeTrack {
  key: string;
  stage: Stage;
  grade: Grade;
  track: Track;
  label: string;
  subjects: Subject[];
}
