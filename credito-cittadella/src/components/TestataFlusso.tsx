"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { SCELTE, type IdScelta } from "@data/scelte";
import { entraTestata } from "@/lib/passaggio";
import { IconaScelta } from "./IconaScelta";

/** Intestazione dei flussi: è la stessa riga scelta in home, arrivata qui con Flip. */
export function TestataFlusso({ id, sotto, children }: { id: IdScelta; sotto: string; children?: React.ReactNode }) {
  const s = SCELTE.find((x) => x.id === id)!;
  const ref = useRef<HTMLElement>(null);
  useEffect(() => entraTestata(ref.current), []);
  return (
    <section ref={ref} className="su-notte relative overflow-hidden bg-notte text-avorio" aria-labelledby="titolo-flusso">
      <div className="contenitore grid min-h-[var(--h-testata,11rem)] grid-cols-[auto_1fr] items-center gap-x-5 py-7 md:gap-x-8 md:py-9">
        <span className="grid h-14 w-14 place-items-center rounded-full border border-ottone-chiaro md:h-16 md:w-16">
          <IconaScelta id={id} className="h-7 w-7 md:h-8 md:w-8" />
        </span>
        <div className="min-w-0">
          <h1 id="titolo-flusso" className="font-serif text-[1.55rem] leading-tight text-avorio md:text-[2.1rem]" style={{ fontVariationSettings: '"opsz" 40', fontWeight: 500 }}>
            {s.titolo}
          </h1>
          <p data-dopo-flip className="mt-2 max-w-3xl text-[1.0625rem] text-avorio/85">
            {sotto}
          </p>
        </div>
      </div>
      {children && (
        <div data-dopo-flip className="contenitore pb-6">
          {children}
        </div>
      )}
      <nav aria-label="Percorso" data-dopo-flip className="contenitore pb-5 text-[0.9375rem]">
        <Link href="/#titolo-cosa" className="link">
          ← Torna a &laquo;Cosa devi fare oggi?&raquo;
        </Link>
      </nav>
    </section>
  );
}
