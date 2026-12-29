"use client";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { useDesktop } from "./useMedia";

/** Pannello laterale su Mac, bottom sheet su iPhone. */
export function Sheet({ open, onClose, title, children, footer, width = 520 }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; width?: number }) {
  const desktop = useDesktop();
  const panel = useRef<HTMLDivElement>(null);
  const { tb } = useLang();

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    const id = window.setTimeout(() => {
      const el = panel.current?.querySelector<HTMLElement>("[data-autofocus]") ?? panel.current?.querySelector<HTMLElement>("input,select,textarea,button");
      el?.focus();
    }, 60);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      window.clearTimeout(id);
      prev?.focus?.();
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50" role="presentation">
          <motion.div className="absolute inset-0 bg-[rgba(20,18,15,0.32)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} onClick={onClose} />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={tb(title)}
            className={
              desktop
                ? "absolute inset-y-0 right-0 flex flex-col border-l border-line bg-paper"
                : "pb-safe absolute inset-x-0 bottom-0 flex max-h-[92dvh] flex-col rounded-t-lg border-t border-line bg-paper"
            }
            style={desktop ? { width: `min(${width}px, 100vw)` } : undefined}
            initial={desktop ? { x: 40, opacity: 0 } : { y: "100%" }}
            animate={desktop ? { x: 0, opacity: 1 } : { y: 0 }}
            exit={desktop ? { x: 40, opacity: 0 } : { y: "100%" }}
            transition={{ duration: 0.22, ease: [0.22, 0.61, 0.36, 1] }}
            drag={desktop ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 600) onClose();
            }}
          >
            {!desktop ? <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-line-strong" aria-hidden="true" /> : null}
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-5 py-3">
              <h2 className="text-[19px] font-semibold tracking-tight">
                <T k={title} />
              </h2>
              <button type="button" onClick={onClose} className="inline-flex size-11 items-center justify-center rounded-full text-ink-2 hover:bg-sunk hover:text-ink" aria-label={tb("common.close")} title={tb("common.close")}>
                <X size={20} strokeWidth={1.5} />
              </button>
            </header>
            <div className="scroll-thin min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4" onPointerDownCapture={(e) => e.stopPropagation()}>
              {children}
            </div>
            {footer ? <footer className="shrink-0 border-t border-line bg-paper px-5 py-3">{footer}</footer> : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
