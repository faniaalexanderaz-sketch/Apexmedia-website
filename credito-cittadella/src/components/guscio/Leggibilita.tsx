"use client";

import { scriviPref, usePref } from "@/lib/preferenze";

/** A / A+ / A++ e alto contrasto. Restano salvati nel browser. */
export function Leggibilita({ compatto = false }: { compatto?: boolean }) {
  const p = usePref();
  const misure = [
    { v: 0 as const, t: "A", nome: "Testo normale", cls: "text-[0.9rem]" },
    { v: 1 as const, t: "A+", nome: "Testo più grande", cls: "text-[1.02rem]" },
    { v: 2 as const, t: "A++", nome: "Testo molto grande", cls: "text-[1.14rem]" },
  ];
  return (
    <div className={`flex items-center ${compatto ? "gap-3" : "gap-5"}`}>
      <div role="group" aria-label="Dimensione del testo" className="flex items-center rounded-[4px] border border-pietra-2">
        {misure.map((m) => (
          <button
            key={m.v}
            type="button"
            onClick={() => scriviPref({ testo: m.v })}
            aria-pressed={p.testo === m.v}
            aria-label={m.nome}
            className={`grid h-9 min-w-10 place-items-center px-2 font-serif font-semibold leading-none transition-colors ${m.cls} ${
              p.testo === m.v ? "bg-notte text-avorio" : "text-notte hover:bg-pietra"
            }`}
          >
            {m.t}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => scriviPref({ contrasto: !p.contrasto })}
        aria-pressed={p.contrasto}
        className="inline-flex h-9 items-center gap-2 rounded-[4px] border border-pietra-2 px-3 text-[0.875rem] font-semibold text-notte hover:bg-pietra aria-pressed:bg-notte aria-pressed:text-avorio"
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
          <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10 2a8 8 0 0 1 0 16z" fill="currentColor" />
        </svg>
        Alto contrasto
      </button>
    </div>
  );
}
