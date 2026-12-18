"use client";
import { AnimatePresence, motion } from "framer-motion";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { T } from "@/components/i18n/T";
import { Button } from "./Button";

type Opts = { title: string; body?: string; bodyValues?: Record<string, string | number>; confirm?: string; danger?: boolean; typeToConfirm?: string };
type Ctx = (o: Opts) => Promise<boolean>;
const ConfirmCtx = createContext<Ctx | null>(null);

/** Conferma prima di ogni eliminazione: const ok = await confirm({ title: "..." }) */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<(Opts & { resolve: (v: boolean) => void }) | null>(null);
  const [typed, setTyped] = useState("");
  const okRef = useRef<HTMLButtonElement>(null);
  const confirm = useCallback<Ctx>((o) => new Promise((resolve) => { setTyped(""); setState({ ...o, resolve }); }), []);
  const close = (v: boolean) => {
    state?.resolve(v);
    setState(null);
  };
  useEffect(() => {
    if (!state) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close(false);
    document.addEventListener("keydown", onKey);
    if (!state.typeToConfirm) window.setTimeout(() => okRef.current?.focus(), 30);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  const blocked = !!state?.typeToConfirm && typed.trim().toUpperCase() !== state.typeToConfirm.toUpperCase();
  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      {typeof document !== "undefined"
        ? createPortal(
            <AnimatePresence>
              {state ? (
                <div className="fixed inset-0 z-[60] flex items-end justify-center p-4 sm:items-center">
                  <motion.div className="absolute inset-0 bg-[rgba(20,18,15,0.36)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} onClick={() => close(false)} />
                  <motion.div
                    role="alertdialog"
                    aria-modal="true"
                    className="relative w-full max-w-md rounded-lg border border-line bg-paper p-5"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.18 }}
                  >
                    <h2 className="text-[18px] font-semibold"><T k={state.title} /></h2>
                    {state.body ? <p className="mt-2 text-ink-2"><T k={state.body} v={state.bodyValues} /></p> : null}
                    {state.typeToConfirm ? (
                      <label className="mt-4 block text-[13px] text-ink-2">
                        <T k="common.typeToConfirm" v={{ word: state.typeToConfirm }} variant="inline" />
                        <input className="mt-1.5 w-full rounded-xl border border-line-strong bg-surface px-3 py-2.5" value={typed} onChange={(e) => setTyped(e.target.value)} autoFocus />
                      </label>
                    ) : null}
                    <div className="mt-5 flex flex-wrap justify-end gap-2">
                      <Button variant="ghost" onClick={() => close(false)}><T k="common.cancel" /></Button>
                      <Button ref={okRef} variant={state.danger ? "danger" : "primary"} disabled={blocked} onClick={() => close(true)}>
                        <T k={state.confirm ?? "common.confirm"} />
                      </Button>
                    </div>
                  </motion.div>
                </div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </ConfirmCtx.Provider>
  );
}

export function useConfirm(): Ctx {
  const c = useContext(ConfirmCtx);
  if (!c) throw new Error("useConfirm fuori da ConfirmProvider");
  return c;
}
