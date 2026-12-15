"use client";

import { useEffect, useState } from "react";
import { apertura, type Apertura } from "@/lib/tempo";

/** "Aperti · chiudiamo alle 18:30" calcolato sull'ora di Alessandria, aggiornato ogni minuto. */
export default function StatoApertura({ compatto = false }: { compatto?: boolean }) {
  const [a, setA] = useState<Apertura | null>(null);
  useEffect(() => {
    const aggiorna = () => setA(apertura());
    aggiorna();
    const t = setInterval(aggiorna, 60_000);
    return () => clearInterval(t);
  }, []);

  return (
    <p
      className={`inline-flex min-h-8 items-center gap-2 border-[1.5px] border-nero px-2.5 font-mono text-[13px] leading-tight ${a?.aperto ? "bg-giallo" : "bg-cemento"}`}
      aria-live="polite"
    >
      <span className="spia" data-aperto={a?.aperto ? "true" : "false"} aria-hidden="true" />
      {a ? (
        <span>
          <strong className="font-semibold">{a.testo}</strong>
          {a.sotto && !compatto ? <> · {a.sotto}</> : null}
          {a.sotto && compatto ? <span className="hidden sm:inline"> · {a.sotto}</span> : null}
        </span>
      ) : (
        <span>Orari: lun–ven 8–18:30</span>
      )}
    </p>
  );
}
