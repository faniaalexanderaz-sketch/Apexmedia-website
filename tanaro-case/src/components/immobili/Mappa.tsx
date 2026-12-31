"use client";

import { BORMIDA, MAPPA, QUARTIERI, TANARO } from "@/data/geo";
import { euroCorto, numero } from "@/lib/formato";
import { ZONE, type Immobile } from "@/lib/tipi";

/**
 * Mappa stilizzata dei quartieri di Alessandria (non Google Maps): poligoni a linea sottile,
 * i due fiumi, i pin con il prezzo. Il quartiere selezionato si evidenzia.
 */
export function Mappa({ immobili, attivo, onAttivo, onApri, zona }: { immobili: Immobile[]; attivo: string | null; onAttivo: (id: string | null) => void; onApri: (id: string) => void; zona?: string }) {
  const ordinati = [...immobili].sort((a, b) => (a.id === attivo ? 1 : b.id === attivo ? -1 : a.mappa.y - b.mappa.y));
  return (
    <svg viewBox={`0 0 ${MAPPA.w} ${MAPPA.h}`} className="h-full w-full" role="group" aria-label="Mappa dei quartieri di Alessandria con gli immobili">
      <defs>
        <pattern id="tratteggio" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="var(--color-linea)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width={MAPPA.w} height={MAPPA.h} fill="var(--color-bianco)" />
      <path d={TANARO} fill="none" stroke="#cfd9f5" strokeWidth={22} strokeLinecap="round" />
      <path d={BORMIDA} fill="none" stroke="#cfd9f5" strokeWidth={12} strokeLinecap="round" />
      <text x={150} y={238} fontSize={14} fill="var(--color-cobalto)" opacity={0.7} className="quartiere" transform="rotate(-12 150 238)">Tanaro</text>
      <text x={800} y={215} fontSize={13} fill="var(--color-cobalto)" opacity={0.7} className="quartiere" transform="rotate(-72 800 215)">Bormida</text>
      {ZONE.map((z) => {
        const q = QUARTIERI[z];
        const sel = zona === z;
        const n = immobili.filter((i) => i.zona === z).length;
        return (
          <g key={z}>
            <path d={q.poligono} fill={sel ? "var(--color-cobalto-velo)" : "url(#tratteggio)"} fillOpacity={sel ? 1 : 0.6} stroke="var(--color-linea-forte)" strokeWidth={1.2} strokeLinejoin="round" />
            <text x={q.centro[0]} y={q.centro[1] - q.raggio * 0.75} textAnchor="middle" fontSize={z.length > 12 ? 15 : 17} fill="var(--color-carbone-2)" className="quartiere">{z}</text>
            {n > 0 && <text x={q.centro[0]} y={q.centro[1] - q.raggio * 0.75 + 16} textAnchor="middle" fontSize={11} fill="var(--color-carbone-3)" className="num">{n === 1 ? "1 immobile" : `${n} immobili`}</text>}
          </g>
        );
      })}
      {ordinati.map((i) => {
        const sel = i.id === attivo;
        const label = i.contratto === "affitto" ? `${numero(i.prezzo)} €/m` : euroCorto(i.prezzo);
        const w = label.length * 7.4 + 16;
        return (
          <g
            key={i.id}
            transform={`translate(${i.mappa.x} ${i.mappa.y})`}
            tabIndex={0}
            role="button"
            aria-label={`${i.indirizzo}, ${i.zona}, ${label}`}
            onMouseEnter={() => onAttivo(i.id)}
            onMouseLeave={() => onAttivo(null)}
            onFocus={() => onAttivo(i.id)}
            onBlur={() => onAttivo(null)}
            onClick={() => onApri(i.id)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onApri(i.id)}
            className="cursor-pointer outline-none"
          >
            <rect x={-w / 2} y={-30} width={w} height={22} rx={11} fill={sel ? "var(--color-carbone)" : i.contratto === "affitto" ? "var(--color-cobalto-velo)" : i.stato === "inTrattativa" ? "var(--color-nebbia-scura)" : "var(--color-bianco)"} stroke={sel ? "var(--color-carbone)" : "var(--color-cobalto)"} strokeWidth={sel ? 0 : 1.2} />
            <path d="M-5 -8 L0 -2 L5 -8 Z" fill={sel ? "var(--color-carbone)" : "var(--color-cobalto)"} />
            <circle r={2.5} fill="var(--color-cobalto)" />
            <text y={-15} textAnchor="middle" fontSize={12} fontWeight={600} fill={sel ? "#fff" : "var(--color-carbone)"} className="num">{label}</text>
          </g>
        );
      })}
    </svg>
  );
}
