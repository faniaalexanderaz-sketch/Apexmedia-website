"use client";

import { GIORNI_BREVI } from "@/lib/date";

// Scala sequenziale a una sola tinta (inchiostro), dal chiaro allo scuro.
const SCALA = ["#F1F2F8", "#D5DAEE", "#AEB8E0", "#7F8FCB", "#4F64B0", "#2F4BA8", "#1D2E6B"];
const ORE = Array.from({ length: 13 }, (_, i) => i + 8);

export function Affluenza({ medie, massimo, giorni, tabella }: { medie: number[][]; massimo: number; giorni: number[]; tabella: boolean }) {
  const fmt = (n: number) => n.toLocaleString("it-IT", { maximumFractionDigits: 1 });
  if (tabella) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-[12.5px]">
          <caption className="sr-only">Scontrini medi per giorno e ora</caption>
          <thead><tr className="text-grafite"><th className="h-8 text-left font-medium">Ora</th>{GIORNI_BREVI.map((g) => <th key={g} className="text-right font-medium">{g}</th>)}</tr></thead>
          <tbody className="num">
            {ORE.map((h, i) => (
              <tr key={h} className="h-7 border-t border-riga"><td>{h}–{h + 1}</td>{medie.map((r, w) => <td key={w} className="text-right">{giorni[w] ? fmt(r[i]) : "—"}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return (
    <div>
      <div className="grid grid-cols-[34px_repeat(7,minmax(0,1fr))] gap-[2px] text-[11px]">
        <span />
        {GIORNI_BREVI.map((g, w) => <span key={g} className={`pb-1 text-center font-medium ${giorni[w] ? "text-grafite" : "text-matita"}`}>{g}</span>)}
        {ORE.map((h, i) => (
          <div key={h} className="contents">
            <span className="num pr-1 text-right leading-[22px] text-grafite">{h}</span>
            {medie.map((r, w) => {
              const v = r[i];
              const k = !giorni[w] ? -1 : v === 0 ? 0 : Math.min(SCALA.length - 1, 1 + Math.floor((v / massimo) * (SCALA.length - 1.001)));
              return (
                <span
                  key={w}
                  title={giorni[w] ? `${GIORNI_BREVI[w]} ${h}–${h + 1}: ${fmt(v)} scontrini in media` : `${GIORNI_BREVI[w]}: chiuso`}
                  className="h-[22px] rounded-[3px]"
                  style={k < 0 ? { background: "repeating-linear-gradient(135deg, transparent 0 4px, #E2DAC6 4px 5px)" } : { background: SCALA[k] }}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2 text-[11.5px] text-grafite">
        <span>meno gente</span>
        <span className="flex gap-[2px]">{SCALA.map((c) => <i key={c} className="h-2.5 w-5 rounded-[2px]" style={{ background: c }} />)}</span>
        <span>più gente</span>
        <span className="ml-auto num">max {fmt(massimo)} scontrini/ora</span>
      </div>
    </div>
  );
}
