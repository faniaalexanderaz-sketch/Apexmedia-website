"use client";

import { useEffect, useState } from "react";
import { oraRoma, statoLocale } from "@/lib/tempo";

/** Stato del forno, in testo: acceso o quando riapre. Si calcola nel browser, con l'ora di Alessandria. */
export function StatoForno() {
  const [stato, setStato] = useState<{ aperto: boolean; testo: string } | null>(null);
  useEffect(() => {
    const aggiorna = () => setStato(statoLocale(oraRoma()));
    aggiorna();
    const t = window.setInterval(aggiorna, 30_000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <span className="inline-flex items-center gap-2 text-[0.88rem] leading-tight font-bold" aria-live="polite">
      <span
        className={`h-2.5 w-2.5 flex-none rounded-full ${stato?.aperto ? "pallino-vivo bg-[var(--color-nero)]" : "border-2 border-[var(--color-nero)]"}`}
        aria-hidden="true"
      />
      {stato?.testo ?? "Da martedì a domenica, dalle 18:30"}
    </span>
  );
}
