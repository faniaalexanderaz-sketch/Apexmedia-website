"use client";

import { REPARTI } from "@/data/catalogo";
import type { VoceMargine } from "@/lib/conti";
import { cifre, euro, kg } from "@/lib/fiscal/importi";
import { SERIE } from "./GraficoMese";

export function Margini({ voci, tabella }: { voci: VoceMargine[]; tabella: boolean }) {
  const max = Math.max(...voci.map((v) => v.margine), 1);
  const qta = (v: VoceMargine) => (v.peso ? kg(v.quantita).replace(/0+ kg$/, " kg").replace(", kg", " kg") : `${v.quantita} pz`);
  const perc = (x: number) => `${Math.round(x * 100)}%`;
  if (tabella) {
    return (
      <table className="w-full text-[13px]">
        <caption className="sr-only">Articoli per margine</caption>
        <thead><tr className="border-b border-inchiostro text-left text-[12px] text-grafite"><th className="h-9 font-medium">Articolo</th><th className="text-right font-medium">Venduto</th><th className="text-right font-medium">Incasso €</th><th className="text-right font-medium">Margine €</th><th className="text-right font-medium">%</th></tr></thead>
        <tbody>
          {voci.map((v) => (
            <tr key={v.id} className="h-8 border-b border-riga"><td>{v.nome}</td><td className="num text-right">{qta(v)}</td><td className="num text-right">{cifre(v.venduto)}</td><td className="num text-right font-medium">{cifre(v.margine)}</td><td className="num text-right">{perc(v.percentuale)}</td></tr>
          ))}
        </tbody>
      </table>
    );
  }
  return (
    <ol className="grid gap-2.5">
      {voci.map((v, i) => (
        <li key={v.id} className="grid grid-cols-[18px_minmax(0,1fr)] gap-x-2 text-[13.5px]">
          <span className="num pt-px text-right text-[12px] text-grafite">{i + 1}</span>
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <span className="truncate font-medium">{v.nome}</span>
              <span className="num shrink-0 font-semibold">{euro(v.margine)}</span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span className="h-2 rounded-r-[4px]" style={{ width: `${(v.margine / max) * 100}%`, background: SERIE.banco }} />
            </div>
            <p className="num mt-0.5 text-[11.5px] text-grafite">{qta(v)} · margine {perc(v.percentuale)} · {REPARTI.find((r) => r.id === v.reparto)?.nome}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
