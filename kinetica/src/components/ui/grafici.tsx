"use client";

// Grafici disegnati in SVG, regole uguali ovunque:
// una sola serie = un solo colore (cobalto), niente legenda; barre sottili con l'estremità arrotondata
// e la base dritta; griglia leggera; numeri in cifre tabellari; tooltip al passaggio e al tocco;
// sequenziale (heatmap) = un solo tono, dal chiaro allo scuro. Ogni grafico ha la sua tabella.

import { useId, useState } from "react";

type Punto = { etichetta: string; valore: number | null; nota?: string };

function scalaMassimo(max: number) {
  if (max <= 0) return 1;
  const pot = Math.pow(10, Math.floor(Math.log10(max)));
  const passi = [1, 2, 2.5, 5, 10];
  for (const p of passi) if (p * pot >= max) return p * pot;
  return 10 * pot;
}

/** Percorso di una barra con gli angoli in alto arrotondati (4px) e la base dritta. */
function barra(x: number, y: number, w: number, h: number, r = 4) {
  if (h <= 0) return "";
  const rr = Math.min(r, w / 2, h);
  return `M${x},${y + h} V${y + rr} Q${x},${y} ${x + rr},${y} H${x + w - rr} Q${x + w},${y} ${x + w},${y + rr} V${y + h} Z`;
}

export function Barre({
  dati,
  altezza = 220,
  formato,
  unita,
  descrizione,
  evidenzia,
  etichetteValore = true,
}: {
  dati: Punto[];
  altezza?: number;
  formato: (v: number) => string;
  unita?: string;
  descrizione: string;
  evidenzia?: number;
  etichetteValore?: boolean;
}) {
  const [attivo, setAttivo] = useState<number | null>(null);
  const W = 600;
  const H = altezza;
  const sx = 40;
  const top = 22;
  const basso = 28;
  const max = scalaMassimo(Math.max(1, ...dati.map((d) => d.valore ?? 0)));
  const passo = (W - sx) / dati.length;
  const bw = Math.min(56, passo * 0.5);
  const y = (v: number) => top + (H - top - basso) * (1 - v / max);
  const tacche = [0, 0.5, 1].map((k) => k * max);

  return (
    <div className="relative mt-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible" role="img" aria-label={descrizione}>
        {tacche.map((t) => (
          <g key={t}>
            <line x1={sx} x2={W} y1={y(t)} y2={y(t)} stroke="var(--color-linea)" strokeWidth={t === 0 ? 1.5 : 1} strokeDasharray={t === 0 ? undefined : "3 4"} />
            <text x={sx - 8} y={y(t) + 4} textAnchor="end" fontSize="12" fill="var(--color-grafite-3)" className="num">
              {formato(t)}
            </text>
          </g>
        ))}
        {dati.map((d, i) => {
          const cx = sx + passo * i + passo / 2;
          const v = d.valore;
          const sel = attivo === i || evidenzia === i;
          return (
            <g key={d.etichetta}>
              {v !== null && v > 0 && (
                <path d={barra(cx - bw / 2, y(v), bw, y(0) - y(v))} fill={evidenzia !== undefined && evidenzia !== i ? "var(--color-cobalto)" : "var(--color-cobalto)"} opacity={evidenzia !== undefined && evidenzia !== i && attivo !== i ? 0.55 : 1} />
              )}
              {v === null && <line x1={cx - bw / 2} x2={cx + bw / 2} y1={y(0) - 1} y2={y(0) - 1} stroke="var(--color-linea-forte)" strokeWidth="2" strokeDasharray="4 3" />}
              {etichetteValore && v !== null && (
                <text x={cx} y={y(v) - 7} textAnchor="middle" fontSize="13" fontWeight={sel ? 700 : 600} fill="var(--color-grafite)" className="num">
                  {formato(v)}
                </text>
              )}
              <text x={cx} y={H - 8} textAnchor="middle" fontSize="12" fill="var(--color-grafite-2)" className="num">
                {d.etichetta}
              </text>
              <rect
                x={cx - passo / 2}
                y={top}
                width={passo}
                height={H - top}
                fill="transparent"
                onPointerEnter={() => setAttivo(i)}
                onPointerLeave={() => setAttivo(null)}
                onClick={() => setAttivo(attivo === i ? null : i)}
              />
            </g>
          );
        })}
      </svg>
      {attivo !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-[var(--radius-s)] bg-grafite px-3 py-2 text-[0.82rem] text-gesso shadow-[var(--ombra-m)]"
          style={{ left: `${((sx + passo * attivo + passo / 2) / W) * 100}%` }}
        >
          <p className="font-semibold">{dati[attivo].etichetta}</p>
          <p className="num">{dati[attivo].valore === null ? "Non ancora" : `${formato(dati[attivo].valore!)}${unita ? ` ${unita}` : ""}`}</p>
          {dati[attivo].nota && <p className="text-gesso/75">{dati[attivo].nota}</p>}
        </div>
      )}
    </div>
  );
}

/** Sparkline: andamento senza assi, punto finale marcato. */
export function Sparkline({ valori, larghezza = 120, altezza = 34, descrizione }: { valori: number[]; larghezza?: number; altezza?: number; descrizione: string }) {
  if (valori.length < 2) return null;
  const min = Math.min(...valori);
  const max = Math.max(...valori);
  const span = max - min || 1;
  const p = 4;
  const pts = valori.map((v, i) => [p + (i * (larghezza - 2 * p)) / (valori.length - 1), p + (altezza - 2 * p) * (1 - (v - min) / span)] as const);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg width={larghezza} height={altezza} viewBox={`0 0 ${larghezza} ${altezza}`} role="img" aria-label={descrizione} className="overflow-visible">
      <path d={d} fill="none" stroke="var(--color-grafite-3)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lx} cy={ly} r="4" fill="var(--color-cobalto)" stroke="var(--color-carta)" strokeWidth="2" />
    </svg>
  );
}

/** Rampa sequenziale cobalto (dal chiaro allo scuro) per la heatmap. */
const RAMPA = ["#eef0fb", "#d3d9f6", "#aab6ef", "#7a8ce6", "#4a62de", "#2340d9", "#1a2fa8", "#121f6e"];
export function coloreRampa(v: number) {
  const i = Math.max(0, Math.min(RAMPA.length - 1, Math.floor(v * RAMPA.length - 0.0001)));
  return RAMPA[i];
}
const testoSu = (v: number) => (v >= 0.5 ? "var(--color-gesso)" : "var(--color-grafite)");

export function Heatmap({ righe, colonne, valori, descrizione }: { righe: string[]; colonne: string[]; valori: (number | null)[][]; descrizione: string }) {
  const [attivo, setAttivo] = useState<[number, number] | null>(null);
  const id = useId();
  return (
    <div className="relative">
      <div className="scorri-sottile relative overflow-x-auto">
        <table className="w-full min-w-[520px] border-separate border-spacing-[3px] text-[0.78rem]" aria-describedby={id}>
          <caption id={id} className="sr-only">
            {descrizione}
          </caption>
          <thead>
            <tr>
              <th scope="col" className="w-10" />
              {colonne.map((c) => (
                <th key={c} scope="col" className="num pb-1 text-center font-medium text-grafite-2">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {righe.map((r, i) => (
              <tr key={r}>
                <th scope="row" className="pr-2 text-left font-medium text-grafite-2">
                  {r}
                </th>
                {colonne.map((c, j) => {
                  const v = valori[i][j];
                  const sel = attivo && attivo[0] === i && attivo[1] === j;
                  return (
                    <td
                      key={c}
                      className={`num h-9 rounded-[4px] text-center font-semibold ${sel ? "outline outline-2 outline-grafite" : ""}`}
                      style={v === null ? { background: "repeating-linear-gradient(135deg, transparent 0 5px, var(--color-linea) 5px 6px)" } : { background: coloreRampa(v), color: testoSu(v) }}
                      onPointerEnter={() => setAttivo([i, j])}
                      onPointerLeave={() => setAttivo(null)}
                      title={v === null ? `${r} ${c}: nessun corso` : `${r} ${c}: ${Math.round(v * 100)}% dei posti occupati`}
                    >
                      {v === null ? <span className="sr-only">nessun corso</span> : Math.round(v * 100)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-[0.78rem] text-grafite-2">
        <span>% posti occupati</span>
        <span className="flex items-center gap-1">
          <span className="num">0</span>
          <span className="flex">
            {RAMPA.map((c) => (
              <span key={c} className="h-3 w-5" style={{ background: c }} />
            ))}
          </span>
          <span className="num">100</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-5 rounded-[2px]" style={{ background: "repeating-linear-gradient(135deg, transparent 0 5px, var(--color-linea-forte) 5px 6px)" }} /> nessun corso
        </span>
      </div>
    </div>
  );
}

/** Barre orizzontali per confronti tra categorie (es. incassi per tipo di abbonamento). */
export function BarreOrizzontali({ dati, formato }: { dati: { etichetta: string; valore: number; nota?: string }[]; formato: (v: number) => string }) {
  const max = Math.max(1, ...dati.map((d) => d.valore));
  return (
    <ul className="grid gap-3">
      {dati.map((d) => (
        <li key={d.etichetta} className="grid grid-cols-[7.5rem_1fr_auto] items-center gap-3 text-[0.9rem]">
          <span className="font-medium">{d.etichetta}</span>
          <span className="h-3.5 rounded-r-[4px] bg-cobalto-velo" aria-hidden="true">
            <span className="block h-full rounded-r-[4px] bg-cobalto transition-[width] duration-500" style={{ width: `${(d.valore / max) * 100}%` }} />
          </span>
          <span className="num min-w-[5.5rem] text-right font-semibold">
            {formato(d.valore)}
            {d.nota && <span className="block text-[0.75rem] font-normal text-grafite-3">{d.nota}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
