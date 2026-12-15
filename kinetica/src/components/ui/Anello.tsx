"use client";

// Anello di "carico": lo stesso indicatore in sito, area clienti e gestionale.
// In versione a segmenti ogni tacca è un posto vero (12 tacche = 12 persone al massimo).

import { useEffect, useState } from "react";

type Props = {
  valore: number;
  massimo: number;
  dimensione?: number;
  spessore?: number;
  segmenti?: boolean;
  su?: "chiaro" | "cobalto";
  etichetta?: string;
  children?: React.ReactNode;
  anima?: boolean;
};

export function Anello({ valore, massimo, dimensione = 44, spessore, segmenti, su = "chiaro", etichetta, children, anima = true }: Props) {
  const [mostra, setMostra] = useState(anima ? 0 : valore);
  useEffect(() => {
    if (!anima) {
      setMostra(valore);
      return;
    }
    const t = requestAnimationFrame(() => setMostra(valore));
    return () => cancelAnimationFrame(t);
  }, [valore, anima]);

  const s = spessore ?? Math.max(3, Math.round(dimensione / 9));
  const r = (dimensione - s) / 2;
  const c = dimensione / 2;
  const liberi = massimo - valore;
  const quasiPieno = massimo > 1 && liberi <= 2;
  const pieno = valore >= massimo;
  const coloreVuoto = su === "cobalto" ? "rgb(247 247 242 / 0.28)" : "var(--color-linea)";
  const colorePieno = quasiPieno || pieno ? "var(--color-arancio)" : su === "cobalto" ? "var(--color-gesso)" : "var(--color-cobalto)";
  const usaSegmenti = segmenti ?? massimo <= 12;
  const label = etichetta ?? `${valore} posti occupati su ${massimo}`;

  return (
    <span className="relative inline-grid place-items-center shrink-0" style={{ width: dimensione, height: dimensione }} role="img" aria-label={label}>
      <svg width={dimensione} height={dimensione} viewBox={`0 0 ${dimensione} ${dimensione}`} className="-rotate-90" aria-hidden="true">
        {usaSegmenti && massimo > 1 ? (
          Array.from({ length: massimo }, (_, i) => {
            const giro = 2 * Math.PI * r;
            const passo = giro / massimo;
            const vuoto = Math.min(passo * 0.28, s * 0.9);
            return (
              <circle
                key={i}
                cx={c}
                cy={c}
                r={r}
                fill="none"
                strokeWidth={s}
                strokeDasharray={`${passo - vuoto} ${giro - passo + vuoto}`}
                strokeDashoffset={-i * passo}
                style={{
                  stroke: i < mostra ? colorePieno : coloreVuoto,
                  transition: `stroke 0.35s ease ${anima ? i * 35 : 0}ms`,
                }}
              />
            );
          })
        ) : (
          <>
            <circle cx={c} cy={c} r={r} fill="none" strokeWidth={s} style={{ stroke: coloreVuoto }} />
            <circle
              cx={c}
              cy={c}
              r={r}
              fill="none"
              strokeWidth={s}
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * r}
              strokeDashoffset={2 * Math.PI * r * (1 - Math.min(1, mostra / Math.max(1, massimo)))}
              style={{ stroke: colorePieno, transition: "stroke-dashoffset 0.9s var(--ease-scatto)" }}
            />
          </>
        )}
      </svg>
      {children && <span className="absolute inset-0 grid place-items-center">{children}</span>}
    </span>
  );
}
