"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CircleAlert } from "lucide-react";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { T } from "@/components/i18n/T";

type Toast = { id: number; k: string; v?: Record<string, string | number>; tone: "ok" | "bad"; action?: { k: string; run: () => void } };
type Ctx = (k: string, o?: { v?: Record<string, string | number>; tone?: "ok" | "bad"; action?: Toast["action"] }) => void;
const ToastCtx = createContext<Ctx | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Toast[]>([]);
  const push = useCallback<Ctx>((k, o) => {
    const id = Date.now() + Math.random();
    setList((l) => [...l.slice(-2), { id, k, v: o?.v, tone: o?.tone ?? "ok", action: o?.action }]);
    window.setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), o?.action ? 6000 : 3200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(76px+env(safe-area-inset-bottom))] z-[70] flex flex-col items-center gap-2 px-4 md:bottom-6 md:left-auto md:right-6 md:items-end" aria-live="polite" role="status">
        <AnimatePresence initial={false}>
          {list.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.18 }}
              className="pointer-events-auto flex max-w-sm items-center gap-3 rounded-2xl border border-line bg-ink px-4 py-3 text-paper"
            >
              {t.tone === "ok" ? <Check size={18} strokeWidth={1.5} className="shrink-0 text-[#9cc7ab]" /> : <CircleAlert size={18} strokeWidth={1.5} className="shrink-0 text-[#e39a8a]" />}
              <span className="min-w-0 text-[14px] [&_.bi-it]:!text-paper/70"><T k={t.k} v={t.v} /></span>
              {t.action ? (
                <button className="ml-2 shrink-0 rounded-full px-3 py-1 text-[13px] font-medium text-[#d4b884] hover:bg-white/10" onClick={() => { t.action?.run(); setList((l) => l.filter((x) => x.id !== t.id)); }}>
                  <T k={t.action.k} variant="compact" />
                </button>
              ) : null}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast(): Ctx {
  const c = useContext(ToastCtx);
  if (!c) throw new Error("useToast fuori da ToastProvider");
  return c;
}
