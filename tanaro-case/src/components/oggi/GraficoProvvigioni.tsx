"use client";

import { Table2, ChartColumn } from "lucide-react";
import { useState } from "react";
import { Segmenti } from "@/components/ui/Segmenti";
import { maiuscola, meseBreve, nomeMese } from "@/lib/date";
import { euro, euroCorto } from "@/lib/formato";
import { incassiPerMese } from "@/lib/kpi";
import type { Dati, IdAgente } from "@/lib/tipi";

/**
 * Provvigioni incassate, ultimi 6 mesi, per agente: barre impilate (il totale del mese è la
 * lettura principale, la composizione la seconda). Colori per agente fissi e validati per
 * daltonismo; 2px di stacco tra i segmenti; legenda sempre visibile; vista tabella.
 */
export function GraficoProvvigioni({ d }: { d: Dati }) {
  const [vista, setVista] = useState<"grafico" | "tabella">("grafico");
  const [hover, setHover] = useState<{ m: number; a?: IdAgente } | null>(null);
  const dati = incassiPerMese(d);
  const max = Math.max(...dati.map((x) => x.totale), 1);
  const scala = Math.ceil(max / 5000) * 5000;
  const W = 640, H = 250, sx = 54, top = 20, bottom = 30;
  const colW = (W - sx) / dati.length;
  const barW = Math.min(46, colW * 0.5);
  const y = (v: number) => top + (1 - v / scala) * (H - top - bottom);
  const tacche = [0, scala / 2, scala];

  return (
    <section className="pannello min-w-0 p-4 sm:p-5" aria-labelledby="titolo-provv">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="titolo-provv" className="display text-[1.0625rem]">Provvigioni incassate</h2>
          <p className="text-sm text-carbone-2">Ultimi 6 mesi, per agente, IVA esclusa. {maiuscola(nomeMese(dati[5].indice))} è in corso.</p>
        </div>
        <Segmenti etichetta="Vista" piccolo valore={vista} onCambia={setVista} opzioni={[{ valore: "grafico", label: <><ChartColumn size={14} /> Grafico</> }, { valore: "tabella", label: <><Table2 size={14} /> Tabella</> }]} />
      </div>
      <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label="Legenda">
        {d.agenti.map((a) => (
          <li key={a.id} className="flex items-center gap-1.5 text-carbone"><span className="h-3 w-3 rounded-[3px]" style={{ background: a.colore }} aria-hidden />{a.nome}</li>
        ))}
      </ul>
      {vista === "grafico" ? (
        <div className="scroll-sottile overflow-x-auto">
        <div className="relative min-w-[520px]">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Grafico a barre delle provvigioni incassate per mese e agente. La vista tabella riporta i valori.">
            {tacche.map((t) => (
              <g key={t}>
                <line x1={sx} x2={W} y1={y(t)} y2={y(t)} stroke="var(--color-linea)" strokeDasharray={t ? "2 4" : undefined} />
                <text x={sx - 8} y={y(t) + 4} textAnchor="end" fontSize={13} fill="var(--color-carbone-2)" className="num">{euroCorto(t)}</text>
              </g>
            ))}
            {dati.map((m, k) => {
              const cx = sx + colW * k + colW / 2;
              let base = H - bottom;
              const segmenti = d.agenti.filter((a) => m.perAgente[a.id] > 0);
              return (
                <g key={m.mese} onMouseLeave={() => setHover(null)}>
                  <rect x={cx - colW / 2} y={top} width={colW} height={H - top - bottom} fill={hover?.m === k ? "rgb(23 24 26 / 0.04)" : "transparent"} onMouseEnter={() => setHover({ m: k })} />
                  {segmenti.map((a, j) => {
                    const h = (m.perAgente[a.id] / scala) * (H - top - bottom);
                    const yy = base - h;
                    const ultimo = j === segmenti.length - 1;
                    const rect = (
                      <path
                        key={a.id}
                        d={ultimo
                          ? `M${cx - barW / 2} ${base} V${yy + Math.min(4, h)} Q${cx - barW / 2} ${yy} ${cx - barW / 2 + 4} ${yy} H${cx + barW / 2 - 4} Q${cx + barW / 2} ${yy} ${cx + barW / 2} ${yy + Math.min(4, h)} V${base} Z`
                          : `M${cx - barW / 2} ${base} V${yy} H${cx + barW / 2} V${base} Z`}
                        fill={a.colore}
                        opacity={m.parziale ? 0.55 : hover && hover.a && hover.a !== a.id ? 0.45 : 1}
                        stroke="var(--color-bianco)"
                        strokeWidth={j ? 2 : 0}
                        paintOrder="stroke"
                        onMouseEnter={() => setHover({ m: k, a: a.id })}
                      />
                    );
                    base = yy;
                    return rect;
                  })}
                  {m.totale > 0 && <text x={cx} y={y(m.totale) - 6} textAnchor="middle" fontSize={13.5} fontWeight={600} fill="var(--color-carbone)" className="num">{euroCorto(m.totale)}</text>}
                  <text x={cx} y={H - 8} textAnchor="middle" fontSize={13.5} fill="var(--color-carbone)">{meseBreve(m.indice)}{m.parziale ? "*" : ""}</text>
                </g>
              );
            })}
          </svg>
          {hover && (
            <div className="pointer-events-none absolute top-2 z-10 min-w-44 rounded-[var(--radius-s)] bg-carbone px-3 py-2 text-[0.875rem] text-bianco shadow-[var(--ombra-m)]" style={{ left: `clamp(0px, calc(${((sx + colW * hover.m + colW / 2) / W) * 100}% - 88px), calc(100% - 180px))` }}>
              <p className="mb-1 font-semibold capitalize">{nomeMese(dati[hover.m].indice)}{dati[hover.m].parziale ? " (in corso)" : ""}</p>
              {d.agenti.map((a) => (
                <p key={a.id} className={`num flex items-center justify-between gap-4 ${hover.a && hover.a !== a.id ? "opacity-60" : ""}`}>
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-[2px]" style={{ background: a.colore }} />{a.nome}</span>{euro(dati[hover.m].perAgente[a.id])}
                </p>
              ))}
              <p className="num mt-1 flex justify-between border-t border-white/20 pt-1 font-semibold"><span>Totale</span>{euro(dati[hover.m].totale)}</p>
            </div>
          )}
          <p className="mt-1 text-xs text-carbone-2">* mese in corso, segmenti più chiari</p>
        </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="num w-full text-sm">
            <caption className="sr-only">Provvigioni incassate per mese e agente</caption>
            <thead><tr className="border-b border-linea-forte text-left text-xs text-carbone-2"><th className="py-2 pr-3 font-semibold">Mese</th>{d.agenti.map((a) => <th key={a.id} className="py-2 pr-3 text-right font-semibold">{a.nome}</th>)}<th className="py-2 text-right font-semibold">Totale</th></tr></thead>
            <tbody>
              {dati.map((m) => (
                <tr key={m.mese} className="h-12 border-b border-linea">
                  <td className="py-2 pr-3 capitalize">{nomeMese(m.indice)}{m.parziale ? " (in corso)" : ""}</td>
                  {d.agenti.map((a) => <td key={a.id} className="py-2 pr-3 text-right">{m.perAgente[a.id] ? euro(m.perAgente[a.id]) : "—"}</td>)}
                  <td className="py-2 text-right font-semibold">{euro(m.totale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
