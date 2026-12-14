"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

interface AppState {
  dark: boolean;
  toggleDark: () => void;
  favorites: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
  extraDownloads: Record<string, number>;
  countDownload: (id: string) => void;
}

const Ctx = createContext<AppState | null>(null);

const FAV_KEY = "zad:favorites";
const DL_KEY = "zad:downloads";
const THEME_KEY = "zad:theme";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [extraDownloads, setExtra] = useState<Record<string, number>>({});

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    setFavorites(readJson<string[]>(FAV_KEY, []));
    setExtra(readJson<Record<string, number>>(DL_KEY, {}));
  }, []);

  const toggleDark = useCallback(() => {
    setDark((d) => {
      const next = !d;
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((f) => {
      const next = f.includes(id) ? f.filter((x) => x !== id) : [id, ...f];
      localStorage.setItem(FAV_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const countDownload = useCallback((id: string) => {
    setExtra((d) => {
      const next = { ...d, [id]: (d[id] ?? 0) + 1 };
      localStorage.setItem(DL_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo<AppState>(
    () => ({
      dark,
      toggleDark,
      favorites,
      isFavorite: (id) => favorites.includes(id),
      toggleFavorite,
      extraDownloads,
      countDownload,
    }),
    [dark, toggleDark, favorites, toggleFavorite, extraDownloads, countDownload],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside AppProvider");
  return v;
}

/** Runs before paint so the page never flashes the wrong theme. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;
