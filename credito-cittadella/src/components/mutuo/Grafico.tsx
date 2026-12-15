"use client";

import { useId, useMemo, useState } from "react";
import type { Anno } from "@/lib/mutuo";
import { euro } from "@/lib/mutuo";

/**
 * Quota capitale e quota interessi pagate ogni anno (colonne impilate).
 * Si ridisegna con una transizione di sole trasformazioni: ogni colonna è alta quanto il grafico
 * e viene scalata dal basso.
 */
export function GraficoAmmortamento({ anni, titolo = "Quanto paghi ogni anno, diviso tra capitale e interessi" }: { anni: Anno[]; titolo?: string }) {
  const id = useId();
  const [attivo, setAttivo] = useState<number | null>(null);
  const L = 720, H = 300, sx = 64, dx = 12, sopra = 16, sotto = 34;
  const ph = H - sopra - sotto;
  const pw = L - sx - dx;
  const max = useMemo(() => {
    const m = Math.max(...anni.map((a) => a.capitale + a.interessi));
    const passo = m > 40_000 ? 10_000 : m > 15_000 ? 5_000 : m > 6_000 ? 2_000 : 1_000;
    return Math.ceil(m / passo) * passo;
  }, [anni]);
  const tacche = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max);
  const passo = pw / anni.length;
  const larga = Math.max(3, passo * 0.64);
  const sel = attivo !== null ? anni[attivo] : null;
  const eticheteAnni = anni.length > 20 ? 5 : anni.length > 12 ? 2 : 1;

  return (
    <figure className="m-0" aria-labelledby={`${id}-t`}>
      <figcaption id={`${id}-t`} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <span className="titolo-3 text-[1.25rem]">{titolo}</span>
        <span className="flex gap-5 text-[0.95rem]" aria-hidden="true">
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-[2px] bg-notte" /> Capitale
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-[2px] bg-ottone" /> Interessi
          </span>
        </span>
      </figcaption>

      <div className="relative mt-4">
        <svg viewBox={`0 0 ${L} ${H}`} className="w-full" role="img" aria-label={`Grafico a colonne: ${anni.length} anni. Il primo anno paghi ${euro(anni[0].interessi)} di interessi e ${euro(anni[0].capitale)} di capitale; l'ultimo anno ${euro(anni[anni.length - 1].interessi)} di interessi e ${euro(anni[anni.length - 1].capitale)} di capitale. La tabella completa è qui sotto.`}>
          {tacche.map((t) => {
            const y = sopra + ph - (t / max) * ph;
            return (
              <g key={t}>
                <line x1={sx} x2={L - dx} y1={y} y2={y} stroke="var(--c-pietra)" strokeWidth={t === 0 ? 1.2 : 1} />
                <text x={sx - 10} y={y + 4} textAnchor="end" className="cifre" style={{ font: "400 12px var(--f-sans)", fill: "var(--c-muto)" }}>
                  {t === 0 ? "0" : `${(t / 1000).toLocaleString("it-IT")} mila`}
                </text>
              </g>
            );
          })}
          {anni.map((a, i) => {
            const x = sx + i * passo + (passo - larga) / 2;
            const kc = a.capitale / max;
            const ki = a.interessi / max;
            const fuoco = attivo === null || attivo === i;
            return (
              <g key={a.anno} style={{ opacity: fuoco ? 1 : 0.45, transition: "opacity .2s" }}>
                <rect
                  x={x}
                  y={sopra}
                  width={larga}
                  height={ph}
                  fill="var(--c-notte)"
                  className="barra"
                  style={{ transform: `scaleY(${kc})` }}
                />
                <rect
                  x={x}
                  y={sopra}
                  width={larga}
                  height={ph}
                  fill="var(--c-ottone)"
                  className="barra"
                  style={{ transform: `translateY(${-kc * ph}px) scaleY(${ki})` }}
                />
                {(i === 0 || (i + 1) % eticheteAnni === 0) && (
                  <text x={x + larga / 2} y={H - 12} textAnchor="middle" className="cifre" style={{ font: "400 12px var(--f-sans)", fill: "var(--c-muto)" }}>
                    {a.anno}°
                  </text>
                )}
                <rect
                  x={sx + i * passo}
                  y={sopra}
                  width={passo}
                  height={ph}
                  fill="transparent"
                  onMouseEnter={() => setAttivo(i)}
                  onMouseLeave={() => setAttivo(null)}
                />
              </g>
            );
          })}
        </svg>
        <p className="mt-1 text-center text-[0.875rem] text-muto">Anno del mutuo</p>
        <p className="mt-3 min-h-[3.2rem] text-[1rem]" aria-live="polite">
          {sel ? (
            <>
              <strong className="text-notte">{sel.anno}° anno</strong>: paghi <strong className="cifre text-notte">{euro(sel.capitale)}</strong> di capitale e{" "}
              <strong className="cifre text-ottone-testo">{euro(sel.interessi)}</strong> di interessi. Alla fine dell&apos;anno restano da restituire{" "}
              <span className="cifre">{euro(sel.residuo)}</span>.
            </>
          ) : (
            <span className="text-muto">
              Passa sopra una colonna, o scegli un anno qui sotto, per vedere i numeri. All&apos;inizio paghi soprattutto interessi, alla fine soprattutto capitale.
            </span>
          )}
        </p>
        <label className="mt-2 flex flex-wrap items-center gap-3 text-[1rem]">
          <span className="font-semibold text-notte">Anno da esaminare</span>
          <input
            type="range"
            min={1}
            max={anni.length}
            value={(attivo ?? -1) + 1 || 1}
            onChange={(e) => setAttivo(+e.target.value - 1)}
            onBlur={() => setAttivo(null)}
            className="cursore w-56"
            style={{ ["--pieno" as string]: `${(((attivo ?? 0) ) / Math.max(1, anni.length - 1)) * 100}%` }}
            aria-valuetext={`${(attivo ?? 0) + 1}° anno`}
          />
        </label>
      </div>

      <details className="mt-6 rounded-[6px] border border-pietra bg-carta">
        <summary className="cursor-pointer p-4 font-semibold text-notte">Vedi il piano anno per anno in tabella</summary>
        <div className="max-h-80 overflow-auto px-4 pb-4">
          <table className="cifre w-full text-left text-[0.95rem]">
            <caption className="sr-only">Piano di ammortamento annuale</caption>
            <thead className="sticky top-0 bg-carta">
              <tr className="border-b border-pietra-2">
                <th scope="col" className="py-2 pr-4 font-semibold">Anno</th>
                <th scope="col" className="py-2 pr-4 text-right font-semibold">Capitale</th>
                <th scope="col" className="py-2 pr-4 text-right font-semibold">Interessi</th>
                <th scope="col" className="py-2 text-right font-semibold">Debito residuo</th>
              </tr>
            </thead>
            <tbody>
              {anni.map((a) => (
                <tr key={a.anno} className="border-b border-pietra">
                  <th scope="row" className="py-1.5 pr-4 font-normal">{a.anno}°</th>
                  <td className="py-1.5 pr-4 text-right">{euro(a.capitale)}</td>
                  <td className="py-1.5 pr-4 text-right">{euro(a.interessi)}</td>
                  <td className="py-1.5 text-right">{euro(a.residuo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
