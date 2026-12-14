import type { Review, SummarySection } from "@/types";

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** Format a count with Arabic thousands grouping, e.g. 12,450 → ١٢٬٤٥٠. */
export function formatNumber(n: number): string {
  return new Intl.NumberFormat("ar-KW").format(n);
}

export function toArabicDigits(text: string | number): string {
  return String(text).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);
}

export function classLabel(r: Pick<Review, "grade" | "track">): string {
  return `الصف ${r.grade}${r.track === "عام" ? "" : ` ${r.track}`}`;
}

export function whatsappUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** Absolute link to a page of this site, including the GitHub Pages sub-path. */
export function siteUrl(path = ""): string {
  if (typeof window === "undefined") return `${BASE_PATH}${path}`;
  return `${window.location.origin}${BASE_PATH}${path}`;
}

/** Load the full text of a note. */
export async function loadNote(id: string): Promise<SummarySection[]> {
  const res = await fetch(`${BASE_PATH}/notes/${id}.json`);
  if (!res.ok) throw new Error(`note ${id}: ${res.status}`);
  return (await res.json()) as SummarySection[];
}

export function gradeFor(percent: number): { label: string; tone: "emerald" | "amber" | "rose" } {
  if (percent >= 90) return { label: "ممتاز", tone: "emerald" };
  if (percent >= 80) return { label: "جيد جدًا", tone: "emerald" };
  if (percent >= 65) return { label: "جيد", tone: "amber" };
  if (percent >= 50) return { label: "مقبول", tone: "amber" };
  return { label: "يحتاج إلى مراجعة", tone: "rose" };
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
