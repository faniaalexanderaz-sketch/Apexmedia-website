"use client";

import { useState } from "react";

/** Il tasto della durata, uguale a quello del modulo: si può provare anche qui. */
export default function SceltaDurata({ nome, valore, onCambia }: { nome?: string; valore?: "30" | "60"; onCambia?: (v: "30" | "60") => void }) {
  const [interno, setInterno] = useState<"30" | "60">("30");
  const v = valore ?? interno;
  const scegli = (x: "30" | "60") => (onCambia ? onCambia(x) : setInterno(x));
  return (
    <div role="radiogroup" aria-label="Durata del video" className="relative inline-flex w-fit shrink-0 self-start rounded-full bg-ink p-1 ring-1 ring-panna/15 sm:self-auto">
      <span
        aria-hidden
        className="absolute inset-y-1 w-[calc(50%-4px)] rounded-full bg-lime transition-transform duration-300 [transition-timing-function:var(--ease-scatto)]"
        style={{ transform: v === "60" ? "translateX(calc(100% + 0px))" : "translateX(0)" }}
      />
      {(["30", "60"] as const).map((x) => (
        <button
          key={x}
          type="button"
          role="radio"
          aria-checked={v === x}
          onClick={() => scegli(x)}
          className={`relative z-10 min-h-11 w-[92px] rounded-full text-[15px] font-bold transition-colors ${v === x ? "text-ink" : "text-panna/80"}`}
        >
          {x} secondi
        </button>
      ))}
      {nome ? <input type="hidden" name={nome} value={v} /> : null}
    </div>
  );
}
