"use client";

import { useState } from "react";
import { dataBreve, giorniTra, oggi } from "@/lib/date";
import { euro, euroCorto, percentuale } from "@/lib/formato";

/**
 * Storico del prezzo: linea a gradini (il prezzo resta fermo fino al ribasso successivo),
 * ogni ribasso etichettato con la percentuale. Hover/tastiera mostrano il dettaglio.
 */
export function StoricoPrezzo({ storico, affitto }: { storico: { data: string; prezzo: number }[]; affitto?: boolean }) {
  const [attivo, setAttivo] = useState<number | null>(null);
  const W = 520, H = 150, sx = 8, dx = 8, top = 22, bottom = 24;
  const inizio = storico[0].data;
  const giorni = Math.max(1, giorniTra(inizio, oggi()));
  const prezzi = storico.map((s) => s.prezzo);
  const max = Math.max(...prezzi), min = Math.min(...prezzi);
  const pad = (max - min || max * 0.05) * 0.35;
  const y = (p: number) => top + (1 - (p - (min - pad)) / (max + pad - (min - pad))) * (H - top - bottom);
  const x = (data: string) => sx + (giorniTra(inizio, data) / giorni) * (W - sx - dx);
  let d = "";
  storico.forEach((s, i) => {
    d += i === 0 ? `M${x(s.data)} ${y(s.prezzo)}` : ` H${x(s.data)} V${y(s.prezzo)}`;
  });
  d += ` H${W - dx}`;
  const ribassoTot = storico.length > 1 ? ((storico[storico.length - 1].prezzo - storico[0].prezzo) / storico[0].prezzo) * 100 : 0;
  const f = (n: number) => (affitto ? `${euro(n)}/mese` : euro(n));

  if (storico.length === 1) {
    return <p className="text-sm text-carbone-2">Prezzo invariato dalla pubblicazione ({dataBreve(inizio)}): <span className="num font-semibold text-carbone">{f(storico[0].prezzo)}</span>.</p>;
  }
  return (
    <figure>
      <figcaption className="mb-2 text-sm text-carbone-2">
        {storico.length - 1 === 1 ? "Un ribasso" : `${storico.length - 1} ribassi`} in {giorni} giorni: <span className="num font-semibold text-no-testo">{percentuale(ribassoTot, 1)}</span> dal prezzo di partenza.
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Storico del prezzo: da ${f(storico[0].prezzo)} a ${f(storico[storico.length - 1].prezzo)}`}>
        <line x1={sx} x2={W - dx} y1={H - bottom} y2={H - bottom} stroke="var(--color-linea)" />
        <path d={d} fill="none" stroke="var(--color-petrolio)" strokeWidth={2} strokeLinejoin="round" />
        {storico.map((s, i) => {
          const prev = storico[i - 1];
          const delta = prev ? ((s.prezzo - prev.prezzo) / prev.prezzo) * 100 : 0;
          const cx = x(s.data), cy = y(s.prezzo);
          return (
            <g key={i} tabIndex={0} role="button" aria-label={`${dataBreve(s.data)}: ${f(s.prezzo)}`} onMouseEnter={() => setAttivo(i)} onMouseLeave={() => setAttivo(null)} onFocus={() => setAttivo(i)} onBlur={() => setAttivo(null)} className="outline-none">
              <circle cx={cx} cy={cy} r={14} fill="transparent" />
              <circle cx={cx} cy={cy} r={attivo === i ? 5.5 : 4} fill={i === 0 ? "var(--color-carta)" : "var(--color-petrolio)"} stroke="var(--color-petrolio)" strokeWidth={2} />
              {i > 0 && <text x={cx + 6} y={cy - 8} fontSize={11} fontWeight={600} fill="var(--color-no-testo)" className="num">{percentuale(delta, 1)}</text>}
              <text x={Math.min(W - 44, Math.max(sx, cx - 18))} y={H - 7} fontSize={10.5} fill="var(--color-carbone-3)">{dataBreve(s.data, false)}</text>
            </g>
          );
        })}
        {attivo !== null && (
          <g pointerEvents="none">
            <rect x={Math.min(W - 128, Math.max(0, x(storico[attivo].data) - 60))} y={2} width={124} height={20} rx={4} fill="var(--color-carbone)" />
            <text x={Math.min(W - 66, Math.max(62, x(storico[attivo].data)+2))} y={16} textAnchor="middle" fontSize={11.5} fill="#fff" fontWeight={600} className="num">{euroCorto(storico[attivo].prezzo)} · {dataBreve(storico[attivo].data, false)}</text>
          </g>
        )}
      </svg>
      <table className="sr-only">
        <caption>Storico del prezzo</caption>
        <tbody>{storico.map((s) => <tr key={s.data}><td>{dataBreve(s.data)}</td><td>{f(s.prezzo)}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}
