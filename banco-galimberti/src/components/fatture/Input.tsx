"use client";

import { useEffect, useState } from "react";
import { cifre, leggiEuro } from "@/lib/fiscal/importi";

/** Campo importo: si scrive libero ("12,5"), al blur diventa centesimi e si riformatta. */
export function InputEuro({ valore, cambia, etichetta, className = "" }: { valore: number; cambia: (c: number) => void; etichetta: string; className?: string }) {
  const [t, setT] = useState(cifre(valore));
  const [errato, setErrato] = useState(false);
  useEffect(() => setT(cifre(valore)), [valore]);
  return (
    <input
      aria-label={etichetta}
      aria-invalid={errato}
      inputMode="decimal"
      value={t}
      onChange={(e) => setT(e.target.value)}
      onBlur={() => {
        const v = leggiEuro(t);
        if (v === null || v < 0) {
          setErrato(true);
          return;
        }
        setErrato(false);
        cambia(v);
        setT(cifre(v));
      }}
      className={`num h-11 w-full rounded-m bg-bianco px-2.5 text-right ring-1 ring-inset outline-none focus:ring-2 ${errato ? "ring-rosso" : "ring-riga-forte focus:ring-inchiostro"} ${className}`}
    />
  );
}

/** Quantità in millesimi: "2", "0,350", "12,5". */
export function InputQuantita({ valore, cambia, etichetta }: { valore: number; cambia: (m: number) => void; etichetta: string }) {
  const fmt = (m: number) => (m % 1000 === 0 ? String(m / 1000) : (m / 1000).toLocaleString("it-IT", { maximumFractionDigits: 3 }));
  const [t, setT] = useState(fmt(valore));
  const [errato, setErrato] = useState(false);
  useEffect(() => setT(fmt(valore)), [valore]);
  return (
    <input
      aria-label={etichetta}
      aria-invalid={errato}
      inputMode="decimal"
      value={t}
      onChange={(e) => setT(e.target.value)}
      onBlur={() => {
        const s = t.trim().replace(/\./g, "").replace(",", ".");
        if (!/^\d+(\.\d{1,3})?$/.test(s) || Number(s) <= 0) {
          setErrato(true);
          return;
        }
        setErrato(false);
        const [i, d = ""] = s.split(".");
        cambia(Number(i) * 1000 + Number(d.padEnd(3, "0")));
      }}
      className={`num h-11 w-full rounded-m bg-bianco px-2.5 text-right ring-1 ring-inset outline-none focus:ring-2 ${errato ? "ring-rosso" : "ring-riga-forte focus:ring-inchiostro"}`}
    />
  );
}
