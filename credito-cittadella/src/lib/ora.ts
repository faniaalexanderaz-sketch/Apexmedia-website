"use client";

import { useEffect, useState } from "react";
import { oraRoma, type OraRoma } from "./tempo";
import { statoFiliale } from "./stato";

/** L'ora di Alessandria, aggiornata ogni `ogni` ms. null fino al montaggio (niente errori di idratazione). */
export function useOra(ogni = 15_000): { ora: OraRoma; adesso: number } | null {
  const [v, setV] = useState<{ ora: OraRoma; adesso: number } | null>(null);
  useEffect(() => {
    const giro = () => {
      const d = new Date();
      setV({ ora: oraRoma(d), adesso: d.getTime() });
    };
    giro();
    const id = window.setInterval(giro, ogni);
    return () => window.clearInterval(id);
  }, [ogni]);
  return v;
}

export function useStato() {
  const o = useOra();
  return o ? statoFiliale(o.ora) : null;
}
