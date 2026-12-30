"use client";

import { useEffect, useState } from "react";
import { apertura, type Apertura } from "@/lib/tempo";

/** "Aperti · chiudiamo alle 18:30" calcolato sull'ora di Alessandria, aggiornato ogni minuto. */
export default function StatoApertura() {
  const [a, setA] = useState<Apertura | null>(null);
  useEffect(() => {
    const aggiorna = () => setA(apertura());
    aggiorna();
    const t = setInterval(aggiorna, 60_000);
    return () => clearInterval(t);
  }, []);

  return (
    <p className="inline-flex min-h-8 items-center gap-2 text-[14px] leading-tight" aria-live="polite">
      <span className="spia" data-aperto={a?.aperto ? "true" : "false"} aria-hidden="true" />
      {a ? (
        <span>
          <strong className="font-semibold">{a.testo}</strong>
          {a.sotto ? <span className="hidden min-[430px]:inline">, {a.sotto}</span> : null}
        </span>
      ) : (
        <span>Lun–ven 8–18:30</span>
      )}
    </p>
  );
}
