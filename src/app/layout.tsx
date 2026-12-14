import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import { AppProvider, THEME_SCRIPT } from "@/lib/store";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo", display: "swap" });

export const metadata: Metadata = {
  title: "زاد الطالب | مراجعات ومذكرات واختبارات لطلاب الكويت",
  description: "منصة تعليمية كويتية تجمع المذكرات والملخصات والاختبارات التفاعلية من الصف السادس حتى الثاني عشر.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8FAFC" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0A1F" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="font-sans">
        <AppProvider>
          <Navbar />
          <main className="mx-auto min-h-[70vh] w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 md:pb-12">{children}</main>
          <Footer />
        </AppProvider>
      </body>
    </html>
  );
}
