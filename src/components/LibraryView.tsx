"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownWideNarrow, FilterX, Search, SlidersHorizontal } from "lucide-react";
import type { FileType, Grade, Review, Semester, Stage, Subject, Track } from "@/types";
import { REVIEWS } from "@/data/reviews";
import { FILE_TYPES, SEMESTERS, STAGES, gradesOfStage, subjectsOf, tracksOf } from "@/data/curriculum";
import ReviewCard from "./ReviewCard";
import PreviewModal from "./PreviewModal";
import { formatNumber } from "@/lib/utils";

interface Filters {
  stage: Stage | "";
  grade: Grade | "";
  track: Track | "";
  semester: Semester | "";
  subject: Subject | "";
  fileType: FileType | "";
  q: string;
  sort: "downloads" | "pages" | "title";
}

const EMPTY: Filters = { stage: "", grade: "", track: "", semester: "", subject: "", fileType: "", q: "", sort: "downloads" };
const PAGE = 24;

function FilterSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
  all = "الكل",
}: {
  label: string;
  value: T | "";
  options: readonly T[];
  onChange: (v: T | "") => void;
  disabled?: boolean;
  all?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold text-slate-500 dark:text-slate-400">{label}</span>
      <select className="select" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value as T | "")}>
        <option value="">{all}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function LibraryView() {
  const params = useSearchParams();
  const router = useRouter();
  const [f, setF] = useState<Filters>(EMPTY);
  const [open, setOpen] = useState<Review | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const [showFilters, setShowFilters] = useState(false);

  // Read filters (and a shared note id) from the URL once.
  useEffect(() => {
    const next = { ...EMPTY };
    (["stage", "grade", "track", "semester", "subject", "fileType", "q"] as const).forEach((k) => {
      const v = params.get(k);
      if (v) (next as Record<string, string>)[k] = v;
    });
    setF(next);
    const id = params.get("id");
    if (id) setOpen(REVIEWS.find((r) => r.id === id) ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the URL in sync so filtered views can be shared.
  useEffect(() => {
    const sp = new URLSearchParams();
    (["stage", "grade", "track", "semester", "subject", "fileType", "q"] as const).forEach((k) => f[k] && sp.set(k, f[k]));
    const qs = sp.toString();
    router.replace(qs ? `/library/?${qs}` : "/library/", { scroll: false });
    setLimit(PAGE);
  }, [f, router]);

  // Cascading: changing a parent filter clears children that no longer fit.
  const set = useCallback(<K extends keyof Filters>(key: K, value: Filters[K]) => {
    setF((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "stage") {
        if (next.grade && !gradesOfStage(next.stage).includes(next.grade)) next.grade = "";
      }
      if (key === "stage" || key === "grade") {
        if (next.track && !tracksOf(next.grade).includes(next.track)) next.track = "";
      }
      if (key !== "subject" && next.subject && !subjectsOf(next.stage, next.grade, next.track).includes(next.subject)) {
        next.subject = "";
      }
      return next;
    });
  }, []);

  const grades = useMemo(() => gradesOfStage(f.stage), [f.stage]);
  const tracks = useMemo(() => tracksOf(f.grade), [f.grade]);
  const subjects = useMemo(() => subjectsOf(f.stage, f.grade, f.track), [f.stage, f.grade, f.track]);

  const results = useMemo(() => {
    const q = f.q.trim();
    const list = REVIEWS.filter(
      (r) =>
        (!f.stage || r.stage === f.stage) &&
        (!f.grade || r.grade === f.grade) &&
        (!f.track || r.track === f.track) &&
        (!f.semester || r.semester === f.semester) &&
        (!f.subject || r.subject === f.subject) &&
        (!f.fileType || r.fileType === f.fileType) &&
        (!q || r.title.includes(q) || r.subject.includes(q) || r.teacherName.includes(q)),
    );
    const sorted = [...list];
    if (f.sort === "downloads") sorted.sort((a, b) => b.downloads - a.downloads);
    if (f.sort === "pages") sorted.sort((a, b) => b.pagesCount - a.pagesCount);
    if (f.sort === "title") sorted.sort((a, b) => a.title.localeCompare(b.title, "ar"));
    return sorted;
  }, [f]);

  const active = (Object.keys(EMPTY) as (keyof Filters)[]).filter((k) => k !== "sort" && f[k]).length;
  const close = useCallback(() => setOpen(null), []);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black sm:text-3xl">مكتبة الملفات والمذكرات</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {formatNumber(REVIEWS.length)} ملفًا بين مذكرات وملخصات واختبارات سابقة وبنوك أسئلة
          </p>
        </div>
        <button type="button" className="btn-ghost md:hidden" onClick={() => setShowFilters((s) => !s)} aria-expanded={showFilters}>
          <SlidersHorizontal className="size-4" />
          الفلاتر {active > 0 && <span className="chip bg-emerald-500 text-white">{active}</span>}
        </button>
      </div>

      <div className="relative mb-4">
        <Search className="pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-slate-400" aria-hidden />
        <input
          type="search"
          value={f.q}
          onChange={(e) => set("q", e.target.value)}
          placeholder="ابحث باسم المذكرة أو المادة أو المعلم…"
          className="h-12 w-full rounded-2xl border border-slate-200 bg-white ps-11 pe-4 text-[15px] font-semibold outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-ink-800"
          aria-label="بحث في المكتبة"
        />
      </div>

      <div className={`${showFilters ? "block" : "hidden"} md:block`}>
        <div className="card mb-5 grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-6">
          <FilterSelect label="١. المرحلة" value={f.stage} options={STAGES} onChange={(v) => set("stage", v)} />
          <FilterSelect label="٢. الصف" value={f.grade} options={grades} onChange={(v) => set("grade", v)} />
          <FilterSelect label="٣. المسار" value={f.track} options={tracks} onChange={(v) => set("track", v)} />
          <FilterSelect label="٤. الفصل" value={f.semester} options={SEMESTERS} onChange={(v) => set("semester", v)} />
          <FilterSelect label="٥. المادة" value={f.subject} options={subjects} onChange={(v) => set("subject", v)} />
          <FilterSelect label="٦. نوع الملف" value={f.fileType} options={FILE_TYPES} onChange={(v) => set("fileType", v)} />
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-bold" aria-live="polite">
          النتائج: <span className="text-emerald-600 dark:text-emerald-400">{formatNumber(results.length)}</span> ملف
        </p>
        <div className="flex items-center gap-2">
          {active > 0 && (
            <button type="button" className="btn-ghost min-h-10 text-xs" onClick={() => setF(EMPTY)}>
              <FilterX className="size-4" />
              مسح الفلاتر
            </button>
          )}
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
            <ArrowDownWideNarrow className="size-4" aria-hidden />
            <select
              className="select min-h-10 w-auto"
              value={f.sort}
              onChange={(e) => setF((p) => ({ ...p, sort: e.target.value as Filters["sort"] }))}
              aria-label="ترتيب النتائج"
            >
              <option value="downloads">الأكثر تحميلًا</option>
              <option value="pages">الأكثر صفحات</option>
              <option value="title">أبجديًا</option>
            </select>
          </label>
        </div>
      </div>

      {results.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card grid place-items-center gap-3 p-10 text-center">
          <FilterX className="size-10 text-slate-300" aria-hidden />
          <p className="font-bold">لا توجد ملفات تطابق هذه الفلاتر</p>
          <button type="button" className="btn-primary" onClick={() => setF(EMPTY)}>
            عرض كل الملفات
          </button>
        </motion.div>
      ) : (
        <>
          <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {results.slice(0, limit).map((r) => (
                <ReviewCard key={r.id} review={r} onOpen={setOpen} />
              ))}
            </AnimatePresence>
          </motion.div>
          {limit < results.length && (
            <div className="mt-6 text-center">
              <button type="button" className="btn-indigo px-6" onClick={() => setLimit((l) => l + PAGE)}>
                عرض المزيد ({formatNumber(results.length - limit)} متبقٍ)
              </button>
            </div>
          )}
        </>
      )}

      <PreviewModal review={open} onClose={close} />
    </div>
  );
}
