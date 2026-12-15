"use client";

import Link from "next/link";
import { useState } from "react";
import { AGEVOLAZIONI, PER_CHI, type IdPerChi } from "@data/prodotti";

/** Tutte le agevolazioni, filtrate per "chi sei". */
export function ElencoAgevolazioni() {
  const [chi, setChi] = useState<IdPerChi | "tutti">("tutti");
  const voci = chi === "tutti" ? AGEVOLAZIONI : AGEVOLAZIONI.filter((a) => a.per.includes(chi));
  return (
    <section className="contenitore py-12 md:py-16" aria-labelledby="titolo-agev">
      <h2 id="titolo-agev" className="titolo-2">
        Chi sei?
      </h2>
      <div role="radiogroup" aria-label="Chi sei" className="mt-6 flex flex-wrap gap-3">
        {[{ id: "tutti" as const, nome: "Fammi vedere tutto" }, ...PER_CHI].map((p) => (
          <label key={p.id} className="scelta scelta-piccola">
            <input type="radio" name="chi" checked={chi === p.id} onChange={() => setChi(p.id)} className="sr-only" />
            <span className="font-semibold text-notte">{p.nome}</span>
          </label>
        ))}
      </div>
      <p className="mt-6 text-muto" aria-live="polite">
        {voci.length === 1 ? "Un'agevolazione" : `${voci.length} agevolazioni`} {chi === "tutti" ? "in tutto" : "per te"}.
      </p>
      <ul className="mt-4 border-b border-pietra-2">
        {voci.map((a) => (
          <li key={a.id} className="grid gap-x-10 gap-y-3 border-t border-pietra-2 py-7 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)_auto] sm:items-center">
            <p className="cifre font-serif text-[2.4rem] leading-none text-ottone-testo" style={{ fontVariationSettings: '"opsz" 60' }}>
              {a.cifra}
            </p>
            <div>
              <h3 className="font-serif text-[1.5rem] leading-tight text-notte" style={{ fontWeight: 500 }}>
                {a.titolo}
              </h3>
              <p className="mt-1 text-[1.0625rem] text-muto">{a.testo}</p>
            </div>
            <Link href={a.href} className="link justify-self-start whitespace-nowrap sm:justify-self-end">
              {a.azione} →
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
