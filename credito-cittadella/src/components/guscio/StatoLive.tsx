"use client";

import { useStato } from "@/lib/ora";

/** "Sportello aperto · chiude alle 13:30": il punto respira solo a sportello aperto. */
export function StatoLive({ className = "", conDettaglio = false }: { className?: string; conDettaglio?: boolean }) {
  const s = useStato();
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} aria-live="polite">
      <span className="punto-vivo" data-aperto={s ? String(s.sportelloAperto) : "false"} aria-hidden="true" />
      <span className="cifre">
        {s ? s.breve : "Orari di oggi"}
        {conDettaglio && s && <span className="block text-muto">{s.dettaglio}</span>}
      </span>
    </span>
  );
}
