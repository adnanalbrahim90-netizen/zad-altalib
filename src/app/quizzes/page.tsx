import { Suspense } from "react";
import type { Metadata } from "next";
import QuizzesView from "@/components/QuizzesView";

export const metadata: Metadata = { title: "الاختبارات التفاعلية | زاد الطالب" };

export default function QuizzesPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-slate-100 dark:bg-ink-800" />}>
      <QuizzesView />
    </Suspense>
  );
}
