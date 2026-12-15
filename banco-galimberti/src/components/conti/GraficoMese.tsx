"use client";

import { useState } from "react";
import type { GiornoMese } from "@/lib/conti";
import { cifre, euro } from "@/lib/fiscal/importi";
import { dataLunga, giornoSettimana } from "@/lib/date";

// Colori verificati con lo script del controllo palette (daltonismo e contrasto sulla carta): ALL PASS.
export const SERIE = { banco: "#2F4BA8", fatture: "#B07D12" };

/** Passo "tondo" per la griglia: 500, 1.000, 2.500 € ... */
function passo(max: number) {
  const tondi = [10000, 25000, 50000, 100000, 200000, 250000, 500000, 1000000];
  return tondi.find((t) => max / t <= 4) ?? 1000000;
}

/** Incasso giorno per giorno del mese: colonne impilate banco + fatture, griglia leggera, tooltip al passaggio. */
export function GraficoMese({ serie, tabella }: { serie: GiornoMese[]; tabella: boolean }) {
  const [sopra, setSopra] = useState<number | null>(null);
  const max = Math.max(...serie.map((g) => g.banco + g.fatture), 1);
  const p = passo(max);
  const tetto = Math.ceil(max / p) * p;
  const linee = Array.from({ length: tetto / p + 1 }, (_, i) => i * p);
  const g = sopra !== null ? serie[sopra] : null;

  if (tabella) {
    return (
      <table className="w-full text-[13.5px]">
        <caption className="sr-only">Incasso per giorno</caption>
        <thead>
          <tr className="border-b border-inchiostro text-left text-[12px] text-grafite">
            <th className="h-9 font-medium">Giorno</th>
            <th className="text-right font-medium">Banco €</th>
            <th className="text-right font-medium">Fatture €</th>
            <th className="text-right font-medium">Totale €</th>
          </tr>
        </thead>
        <tbody className="num">
          {serie.map((x) => (
            <tr key={x.data} className="h-8 border-b border-riga">
              <td>{x.data.split("-").reverse().slice(0, 2).join("/")}{x.chiuso ? <span className="ml-2 font-sans text-[12px] text-matita">chiuso</span> : ""}</td>
              <td className="text-right">{cifre(x.banco)}</td>
              <td className="text-right">{cifre(x.fatture)}</td>
              <td className="text-right font-medium">{cifre(x.banco + x.fatture)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  return (
    <div className="relative">
      <div className="relative ml-12 h-[240px]" onMouseLeave={() => setSopra(null)}>
        {linee.map((v) => (
          <div key={v} className="absolute inset-x-0 border-t border-riga" style={{ bottom: `${(v / tetto) * 100}%` }}>
            <span className="num absolute -left-12 -translate-y-1/2 text-[11px] text-grafite">{new Intl.NumberFormat("it-IT", { useGrouping: "always" } as Intl.NumberFormatOptions).format(Math.round(v / 100))}</span>
          </div>
        ))}
        <div className="absolute inset-0 flex items-end gap-[2px]">
          {serie.map((x, i) => {
            const hb = (x.banco / tetto) * 100;
            const hf = (x.fatture / tetto) * 100;
            return (
              <button
                key={x.data}
                className="group relative flex h-full flex-1 flex-col justify-end focus-visible:outline-none"
                onMouseEnter={() => setSopra(i)}
                onFocus={() => setSopra(i)}
                onBlur={() => setSopra(null)}
                aria-label={`${dataLunga(x.data)}: banco ${euro(x.banco)}, fatture ${euro(x.fatture)}`}
              >
                <span className={`absolute inset-x-0 bottom-0 top-0 rounded-t-[4px] ${sopra === i ? "bg-inchiostro-velo" : ""}`} />
                {x.fatture > 0 && <span className="relative mx-auto mb-[2px] w-full max-w-[22px] rounded-t-[4px]" style={{ height: `${hf}%`, background: SERIE.fatture }} />}
                {x.banco > 0 && <span className={`relative mx-auto w-full max-w-[22px] ${x.fatture > 0 ? "" : "rounded-t-[4px]"}`} style={{ height: `${hb}%`, background: SERIE.banco }} />}
              </button>
            );
          })}
        </div>
        {g && (
          <div className="pointer-events-none absolute top-0 z-10 w-[200px] rounded-m bg-nero px-3 py-2 text-[12.5px] text-bianco shadow-lg" style={{ left: `clamp(0px, calc(${((sopra! + 0.5) / serie.length) * 100}% - 100px), calc(100% - 200px))` }}>
            <p className="font-medium capitalize">{dataLunga(g.data)}</p>
            {g.chiuso ? (
              <p className="text-matita">Bottega chiusa</p>
            ) : (
              <dl className="num mt-1 grid grid-cols-[1fr_auto] gap-x-3">
                <dt className="flex items-center gap-1.5 font-sans"><i className="h-2 w-2 rounded-[2px]" style={{ background: SERIE.banco }} />Banco</dt><dd className="text-right">{cifre(g.banco)}</dd>
                <dt className="flex items-center gap-1.5 font-sans"><i className="h-2 w-2 rounded-[2px]" style={{ background: SERIE.fatture }} />Fatture</dt><dd className="text-right">{cifre(g.fatture)}</dd>
                <dt className="font-sans">{g.scontrini} scontrini</dt><dd className="text-right font-semibold">{cifre(g.banco + g.fatture)}</dd>
              </dl>
            )}
          </div>
        )}
      </div>
      <div className="ml-12 mt-1.5 flex gap-[2px]">
        {serie.map((x) => (
          <span key={x.data} className={`num flex-1 text-center text-[10.5px] ${giornoSettimana(x.data) === 0 ? "text-matita" : "text-grafite"}`}>
            {serie.length > 20 && x.giorno % 2 === 0 && x.giorno !== serie.length ? "" : x.giorno}
          </span>
        ))}
      </div>
    </div>
  );
}
