"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { LangMode } from "@/lib/enums";
import { tBoth, tIt, tPrimary, tZh } from "@/lib/i18n";
import { saveLangMode } from "@/lib/actions/profile";

type Values = Record<string, string | number | Date>;

type Ctx = {
  mode: LangMode;
  setMode: (m: LangMode) => void;
  /** testo principale (in doppia lingua: cinese) */
  t: (k: string, v?: Values) => string;
  /** per title/aria-label/placeholder: in doppia lingua "中文 · Italiano" */
  tb: (k: string, v?: Values) => string;
  zh: (k: string, v?: Values) => string;
  it: (k: string, v?: Values) => string;
};

const LangCtx = createContext<Ctx | null>(null);

export function LangProvider({ initial, children, persist = true }: { initial: LangMode; children: ReactNode; persist?: boolean }) {
  const [mode, setModeState] = useState<LangMode>(initial);
  const setMode = useCallback(
    (m: LangMode) => {
      setModeState(m);
      document.documentElement.lang = m === "it" ? "it" : "zh-CN";
      document.documentElement.dataset.lang = m;
      document.cookie = `essenza_lang=${m}; path=/; max-age=31536000; samesite=lax`;
      if (persist) void saveLangMode(m);
    },
    [persist],
  );
  const value = useMemo<Ctx>(
    () => ({
      mode,
      setMode,
      t: (k, v) => tPrimary(mode, k, v),
      tb: (k, v) => tBoth(mode, k, v),
      zh: (k, v) => tZh(k, v),
      it: (k, v) => tIt(k, v),
    }),
    [mode, setMode],
  );
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export function useLang(): Ctx {
  const c = useContext(LangCtx);
  if (!c) throw new Error("useLang fuori da LangProvider");
  return c;
}
