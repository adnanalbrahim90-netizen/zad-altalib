import { Suspense } from "react";
import type { Metadata } from "next";
import LibraryView from "@/components/LibraryView";

export const metadata: Metadata = { title: "مكتبة الملفات والمذكرات | زاد الطالب" };

export default function LibraryPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-slate-100 dark:bg-ink-800" />}>
      <LibraryView />
    </Suspense>
  );
}
