"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Heart } from "lucide-react";
import type { Review } from "@/types";
import { REVIEWS } from "@/data/reviews";
import { useApp } from "@/lib/store";
import ReviewCard from "@/components/ReviewCard";
import PreviewModal from "@/components/PreviewModal";
import { toArabicDigits } from "@/lib/utils";

export default function FavoritesPage() {
  const { favorites } = useApp();
  const [open, setOpen] = useState<Review | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const list = useMemo(
    () => favorites.map((id) => REVIEWS.find((r) => r.id === id)).filter((r): r is Review => !!r),
    [favorites],
  );

  return (
    <div>
      <h1 className="text-2xl font-black sm:text-3xl">المفضلة</h1>
      <p className="mb-6 mt-1 text-sm text-slate-500 dark:text-slate-400">
        {list.length ? `${toArabicDigits(list.length)} ملف محفوظ على هذا الجهاز` : "احفظ المذكرات التي تحتاجها لتجدها هنا بسرعة"}
      </p>

      {list.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card grid place-items-center gap-4 p-10 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-rose-50 dark:bg-rose-500/10">
            <Heart className="size-8 text-rose-400" aria-hidden />
          </span>
          <div>
            <p className="text-lg font-black">قائمتك فارغة</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">اضغط على القلب في أي مذكرة لإضافتها إلى المفضلة.</p>
          </div>
          <Link href="/library" className="btn-primary">
            تصفح المكتبة
          </Link>
        </motion.div>
      ) : (
        <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {list.map((r) => (
              <ReviewCard key={r.id} review={r} onOpen={setOpen} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
      <PreviewModal review={open} onClose={close} />
    </div>
  );
}
