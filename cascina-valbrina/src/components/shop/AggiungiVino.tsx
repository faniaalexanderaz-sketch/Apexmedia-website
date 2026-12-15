"use client";

import { useState } from "react";
import { Minus, Plus } from "@phosphor-icons/react";
import { vinoDa } from "@data/vini";
import { aggiungiBottiglia } from "@/lib/vola";
import { euro } from "@/lib/soldi";

/** Quantità + "Aggiungi al carrello". La bottiglia che vola è quella con l'id indicato. */
export function AggiungiVino({ slug, origine, grande = false }: { slug: string; origine: string; grande?: boolean }) {
  const [qta, setQta] = useState(1);
  const v = vinoDa(slug)!;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center rounded-full border border-[var(--linea-forte)]" role="group" aria-label="Quantità">
        <button type="button" className="grid h-11 w-11 place-items-center rounded-full" onClick={() => setQta((q) => Math.max(1, q - 1))} aria-label="Una bottiglia in meno" disabled={qta === 1}>
          <Minus size={16} weight="light" aria-hidden />
        </button>
        <output className="num w-7 text-center" aria-live="polite">
          {qta}
        </output>
        <button type="button" className="grid h-11 w-11 place-items-center rounded-full" onClick={() => setQta((q) => Math.min(36, q + 1))} aria-label="Una bottiglia in più">
          <Plus size={16} weight="light" aria-hidden />
        </button>
      </div>
      <button
        type="button"
        className={`btn btn-rosso ${grande ? "" : "btn-piccolo"}`}
        onClick={() => aggiungiBottiglia(slug, document.getElementById(origine)?.querySelector("svg"), qta)}
      >
        Aggiungi al carrello · <span className="num">{euro(v.prezzo * qta)}</span>
      </button>
    </div>
  );
}
