"use client";

import { useEffect, useState } from "react";
import { oraRoma, statoLocale } from "@/lib/tempo";

/** Badge live: forno acceso o quando riapriamo. Si calcola nel browser, con l'ora di Alessandria. */
export function StatoForno({ compatto = false }: { compatto?: boolean }) {
  const [stato, setStato] = useState<{ aperto: boolean; testo: string } | null>(null);
  useEffect(() => {
    const aggiorna = () => setStato(statoLocale(oraRoma()));
    aggiorna();
    const t = window.setInterval(aggiorna, 30_000);
    return () => window.clearInterval(t);
  }, []);
  const testo = stato?.testo ?? "Forno…";
  const [prima, dopo] = testo.split(" · ");
  return (
    <span
      className="inline-flex min-h-9 items-center gap-2 rounded-full bg-[var(--color-crema)] px-3 py-1.5 text-[0.82rem] font-semibold leading-tight text-[var(--color-nero)] ring-2 ring-[var(--color-nero)]"
      aria-live="polite"
    >
      <span
        className={`h-2.5 w-2.5 flex-none rounded-full ${stato?.aperto ? "pallino-vivo bg-[#3F8F2F]" : "bg-[var(--color-pomodoro)]"}`}
        aria-hidden="true"
      />
      {compatto ? (
        <span>
          {prima}
          <span className="sr-only"> · {dopo}</span>
        </span>
      ) : (
        <span>{testo}</span>
      )}
    </span>
  );
}
