"use client";

import { euro } from "./Stato";

/** Il numero cambia scorrendo dal basso quando cambia la lunghezza (solo transform e opacity). */
export function Cifra({ valore, testo }: { valore: number | string; testo?: string }) {
  const t = testo ?? (typeof valore === "number" ? euro(valore) : valore);
  return (
    <span className="cifra">
      <span className="cifra-dentro" key={t}>
        {t}
      </span>
    </span>
  );
}
