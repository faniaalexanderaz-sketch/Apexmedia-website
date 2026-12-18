"use client";
import { animate, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { T } from "@/components/i18n/T";

/** Numero che si aggiorna con una transizione breve. */
export function AnimatedNumber({ value, format }: { value: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      el.textContent = format(value);
      prev.current = value;
      return;
    }
    const c = animate(prev.current, value, { duration: 0.22, ease: [0.22, 0.61, 0.36, 1], onUpdate: (v) => (el.textContent = format(Math.round(v))) });
    prev.current = value;
    return () => c.stop();
  }, [value, format, reduce]);
  return <span ref={ref} className="num">{format(value)}</span>;
}

/** Confronto con il periodo precedente: ↑ 12% */
export function Delta({ now, prev, unit = "%" }: { now: number; prev: number; unit?: "%" | "pt" }) {
  if (unit === "pt") {
    const d = now - prev;
    if (d === 0) return <span className="num text-[12px] text-it">± 0</span>;
    return <span className={`num text-[12px] ${d > 0 ? "text-ok" : "text-bad"}`}>{d > 0 ? "↑" : "↓"} {Math.abs(d)} pt</span>;
  }
  if (!prev) return now ? <span className="num text-[12px] text-ok">↑</span> : <span className="num text-[12px] text-it">—</span>;
  const pct = Math.round(((now - prev) / prev) * 100);
  if (pct === 0) return <span className="num text-[12px] text-it">± 0%</span>;
  return <span className={`num text-[12px] ${pct > 0 ? "text-ok" : "text-bad"}`}>{pct > 0 ? "↑" : "↓"} {Math.abs(pct)}%</span>;
}

/** Stato vuoto utile: una frase chiara e l'azione giusta, niente illustrazioni. */
export function Empty({ k, children }: { k: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 py-6 text-[14px] text-ink-2">
      <T k={k} />
      {children}
    </div>
  );
}

export function SectionTitle({ k, count, children, id }: { k: string; count?: number; children?: React.ReactNode; id?: string }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b border-line pb-2">
      <h2 id={id} className="flex items-baseline gap-2 text-[17px] font-semibold tracking-tight">
        <T k={k} />
        {typeof count === "number" ? <span className="num text-[13px] font-normal text-it">{count}</span> : null}
      </h2>
      {children}
    </div>
  );
}

const STATUS_STYLE: Record<string, string> = {
  completata: "text-ok",
  no_show: "bg-bad-soft text-bad",
  annullata: "bg-sunk text-ink-2",
};
export function StatusBadge({ status }: { status: string }) {
  if (status === "completata") return null;
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[12px] font-medium ${STATUS_STYLE[status] ?? ""}`}>
      <T k={`enum.status.${status}`} variant="compact" />
    </span>
  );
}
