import Link from "next/link";

export default function Footer() {
  return (
    <footer className="no-print border-t border-slate-200/70 py-8 pb-28 text-center text-sm text-slate-500 md:pb-8 dark:border-white/10 dark:text-slate-400">
      <p className="font-bold text-indigo-950 dark:text-slate-200">زاد الطالب · منصة تعليمية لطلاب دولة الكويت</p>
      <p className="mt-1">
        مراجعات ومذكرات واختبارات تفاعلية وفق مناهج وزارة التربية ·{" "}
        <Link href="/library" className="font-bold text-emerald-600 hover:underline dark:text-emerald-400">
          تصفح المكتبة
        </Link>
      </p>
    </footer>
  );
}
