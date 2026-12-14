"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { BookOpenText, GraduationCap, Heart, Home, Moon, Sun, Timer } from "lucide-react";
import { useApp } from "@/lib/store";

const LINKS = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/library", label: "مكتبة الملفات والمذكرات", short: "المكتبة", icon: BookOpenText },
  { href: "/quizzes", label: "الاختبارات التفاعلية", short: "الاختبارات", icon: Timer },
  { href: "/favorites", label: "المفضلة", icon: Heart },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export default function Navbar() {
  const pathname = usePathname();
  const { dark, toggleDark, favorites } = useApp();

  return (
    <>
      <header className="no-print sticky top-0 z-40 border-b border-slate-200/70 bg-snow/85 backdrop-blur-md dark:border-white/10 dark:bg-ink-900/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-xl bg-indigo-950 text-amber-400 dark:bg-indigo-500 dark:text-white">
              <GraduationCap className="size-6" aria-hidden />
            </span>
            <span className="leading-tight">
              <span className="block text-lg font-black text-indigo-950 dark:text-white">زاد الطالب</span>
              <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">منصة طلاب الكويت</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="التنقل الرئيسي">
            {LINKS.map(({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`relative flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold transition ${
                    active ? "text-indigo-950 dark:text-white" : "text-slate-500 hover:text-indigo-950 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-xl bg-white shadow-soft dark:bg-ink-700"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <Icon className="relative size-4" aria-hidden />
                  <span className="relative">{label}</span>
                  {href === "/favorites" && favorites.length > 0 && (
                    <span className="relative grid min-w-5 place-items-center rounded-full bg-amber-500 px-1 text-[11px] text-white">
                      {favorites.length}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={toggleDark}
            className="grid size-11 place-items-center rounded-xl border border-slate-200 bg-white text-indigo-950 transition active:scale-95 dark:border-white/10 dark:bg-ink-700 dark:text-amber-400"
            aria-label={dark ? "تفعيل الوضع النهاري" : "تفعيل الوضع الليلي"}
          >
            <motion.span key={dark ? "sun" : "moon"} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }}>
              {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
            </motion.span>
          </button>
        </div>
      </header>

      {/* Mobile: floating pill navigation in the thumb zone */}
      <nav
        className="no-print fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-full border border-slate-200/80 bg-white/95 p-1.5 shadow-soft backdrop-blur md:hidden dark:border-white/10 dark:bg-ink-800/95"
        aria-label="التنقل السفلي"
      >
        {LINKS.map(({ href, label, short, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              className={`relative flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-bold transition active:scale-95 ${
                active ? "text-white" : "text-slate-500 dark:text-slate-400"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="pill-active"
                  className="absolute inset-0 rounded-full bg-indigo-950 dark:bg-indigo-500"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <Icon className="relative size-5" aria-hidden />
              <span className="relative">{short ?? label}</span>
              {href === "/favorites" && favorites.length > 0 && !active && (
                <span className="absolute end-3 top-1 size-2 rounded-full bg-amber-500" />
              )}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
