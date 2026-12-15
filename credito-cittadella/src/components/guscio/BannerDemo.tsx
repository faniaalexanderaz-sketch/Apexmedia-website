"use client";

import { useEffect, useRef } from "react";

/** Banner fisso, sempre visibile, non chiudibile. Misura la propria altezza per l'header. */
export function BannerDemo() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty("--h-banner", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} role="note" aria-label="Avviso: sito dimostrativo" className="no-stampa sticky top-0 z-[70] bg-notte text-avorio">
      <p className="contenitore flex items-center justify-center gap-2 py-1.5 text-center text-[0.8125rem] leading-snug font-medium">
        <span aria-hidden="true" className="inline-block h-1.5 w-1.5 shrink-0 rotate-45 bg-ottone" />
        Sito dimostrativo realizzato da Apex Media. Credito Cittadella è una banca inventata.
      </p>
    </div>
  );
}
