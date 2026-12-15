"use client";

import { useEffect, useId, useRef, useState } from "react";
import { GLOSSARIO } from "@data/mutuo";
import { GLOSSARIO_PRODOTTI } from "@data/prodotti";

const PAROLE = [...GLOSSARIO, ...GLOSSARIO_PRODOTTI];

/** Parola del glossario: un tocco apre la spiegazione semplice, Esc la chiude. */
export function Termine({ t, children }: { t: string; children?: React.ReactNode }) {
  const [aperto, setAperto] = useState(false);
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  const voce = PAROLE.find((g) => g.termine === t);
  useEffect(() => {
    if (!aperto) return;
    const fuori = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setAperto(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAperto(false);
    document.addEventListener("mousedown", fuori);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fuori);
      document.removeEventListener("keydown", esc);
    };
  }, [aperto]);
  if (!voce) return <>{children ?? t}</>;
  return (
    <span ref={ref} className="relative inline-block">
      <button
        type="button"
        aria-expanded={aperto}
        aria-controls={id}
        onClick={() => setAperto((v) => !v)}
        className="cursor-help border-b border-dotted border-current font-semibold"
      >
        {children ?? t}
        <span className="sr-only"> (cos&apos;è?)</span>
      </button>
      {aperto && (
        <span id={id} role="note" className="su-notte absolute top-full left-0 z-30 mt-2 block w-[min(20rem,80vw)] rounded-[6px] bg-notte p-4 text-left text-[0.95rem] leading-relaxed font-normal text-avorio shadow-lg">
          <strong className="block font-serif text-[1.1rem] text-ottone-chiaro">{voce.termine}</strong>
          {voce.spiegazione}
        </span>
      )}
    </span>
  );
}
