"use client";

import type { Review, SummarySection } from "@/types";
import { classLabel } from "./utils";

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Build a clean A4 page for the note, laid out right to left. */
function buildSheet(review: Review, content: SummarySection[]): HTMLElement {
  const el = document.createElement("div");
  el.dir = "rtl";
  el.style.cssText =
    "width:794px;padding:48px 56px;background:#fff;color:#1E1B4B;font-family:var(--font-cairo),Cairo,Tajawal,sans-serif;line-height:1.9;";
  const sections = content
    .map(
      (s) => `
      <section style="margin-top:22px">
        <h2 style="font-size:19px;font-weight:800;margin:0 0 8px;padding-bottom:6px;border-bottom:2px solid #10B981">${escapeHtml(s.heading)}</h2>
        <div style="font-size:15px">
          ${s.points.map((p) => `<div style="margin:4px 0;page-break-inside:avoid" dir="auto"><span style="color:#10B981;font-weight:900">●</span>&nbsp; ${escapeHtml(p)}</div>`).join("")}
        </div>
      </section>`,
    )
    .join("");
  el.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:4px solid #1E1B4B;padding-bottom:14px">
      <div>
        <div style="font-size:13px;color:#10B981;font-weight:800">منصة زاد الطالب</div>
        <h1 style="font-size:24px;font-weight:900;margin:4px 0 0">${escapeHtml(review.title)}</h1>
      </div>
      <div style="background:#F59E0B;color:#fff;border-radius:12px;padding:6px 14px;font-weight:800;font-size:13px;white-space:nowrap">${escapeHtml(review.fileType)}</div>
    </div>
    <p style="font-size:14px;color:#475569;margin:12px 0 0">
      ${escapeHtml(review.subject)} · ${escapeHtml(classLabel(review))} · الفصل ${escapeHtml(review.semester)} · ${escapeHtml(review.teacherName)}
    </p>
    ${sections}
    <p style="margin-top:36px;font-size:12px;color:#94A3B8;text-align:center">مع تمنياتنا لكم بالتفوق والنجاح · zad-altalib</p>`;
  return el;
}

/** Generate and download a real PDF file of the note. Falls back to printing. */
export async function downloadReviewPdf(review: Review, content: SummarySection[]): Promise<void> {
  const sheet = buildSheet(review, content);
  const holder = document.createElement("div");
  holder.style.cssText = "position:fixed;top:0;left:-10000px;z-index:-1";
  holder.appendChild(sheet);
  document.body.appendChild(holder);
  try {
    const html2pdf = (await import("html2pdf.js")).default;
    await html2pdf()
      .set({
        margin: 0,
        filename: `${review.title}.pdf`,
        image: { type: "jpeg", quality: 0.95 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
        jsPDF: { unit: "pt", format: "a4", orientation: "portrait" },
        pagebreak: { mode: ["css", "legacy"] },
      })
      .from(sheet)
      .save();
  } finally {
    holder.remove();
  }
}
