"use client";

import { useState } from "react";
import { NOME_ABBONAMENTO } from "@/data/catalogo";
import { dataBreve, euro, mese, meseBreve, nomeMese, numero, oggi } from "@/lib/date";
import { getMember } from "@/lib/repo";
import { incassiPerTipo, incassoMese, ultimiMesi } from "@/lib/calcoli";
import type { Dati, Pagamento } from "@/lib/tipi";
import { useDati } from "@/components/ui/Avvio";
import { Barre, BarreOrizzontali } from "@/components/ui/grafici";
import { Icona } from "@/components/ui/Icona";
import { toast } from "@/components/ui/Toast";
import { Numero } from "./Numero";
import { Testata } from "./Shell";

/** CSV vero, pronto per Excel in italiano: separatore ";" e BOM UTF-8 per gli accenti. */
function esportaCsv(d: Dati, pagamenti: Pagamento[], nomeFile: string) {
  const cella = (v: string | number) => {
    const s = String(v);
    return /[;"\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  const righe = [
    ["Data", "Cliente", "Telefono", "Tipo", "Metodo", "Importo (EUR)"],
    ...pagamenti.map((p) => {
      const m = getMember(d, p.iscritto);
      return [p.data, m ? `${m.nome} ${m.cognome}` : "", m?.telefono ?? "", NOME_ABBONAMENTO[p.tipo], p.metodo, p.importo.toFixed(2).replace(".", ",")];
    }),
  ];
  const csv = "﻿" + righe.map((r) => r.map(cella).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nomeFile;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(`Esportati ${pagamenti.length} pagamenti in ${nomeFile}.`);
}

export function Incassi() {
  const dati = useDati();
  const mesi = ultimiMesi();
  const [scelto, setScelto] = useState(mesi[5]);
  const [tabella, setTabella] = useState(false);
  if (!dati) return null;
  const g = oggi();
  const totali = mesi.map((m) => incassoMese(dati, m));
  const completi = totali.slice(0, 5);
  const media = completi.reduce((s, n) => s + n, 0) / completi.length;
  const perTipo = incassiPerTipo(dati, scelto);
  const pagMese = dati.pagamenti.filter((p) => p.data.startsWith(scelto)).sort((a, b) => (a.data < b.data ? 1 : -1));
  const totaleScelto = incassoMese(dati, scelto);
  const parziale = scelto === mese(g);

  return (
    <>
      <Testata
        titolo="Incassi"
        sotto="Abbonamenti e personal degli ultimi sei mesi. Prezzi IVA compresa."
        azioni={
          <>
            <button className="btn btn-bordo text-grafite" onClick={() => esportaCsv(dati, pagMese, `kinetica-incassi-${scelto}.csv`)} disabled={!pagMese.length}>
              <Icona nome="scarica" size={18} /> CSV di {nomeMese(scelto)}
            </button>
            <button
              className="btn btn-scuro"
              onClick={() =>
                esportaCsv(
                  dati,
                  dati.pagamenti.filter((p) => p.data >= mesi[0]).sort((a, b) => (a.data < b.data ? 1 : -1)),
                  `kinetica-incassi-${mesi[0]}-${mesi[5]}.csv`,
                )
              }
            >
              <Icona nome="scarica" size={18} /> Esporta 6 mesi
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="carta p-4">
          <p className="text-[0.85rem] text-grafite-2 first-letter:uppercase">{nomeMese(mese(g))}, fino a oggi</p>
          <p className="mt-2 text-[1.8rem] font-semibold leading-none">
            <Numero valore={totali[5]} formato={(v) => euro(Math.round(v))} />
          </p>
        </div>
        <div className="carta p-4">
          <p className="text-[0.85rem] text-grafite-2 first-letter:uppercase">{nomeMese(mesi[4])}</p>
          <p className="num mt-2 text-[1.8rem] font-semibold leading-none">{euro(totali[4])}</p>
        </div>
        <div className="carta p-4">
          <p className="text-[0.85rem] text-grafite-2">Media mensile, 5 mesi chiusi</p>
          <p className="num mt-2 text-[1.8rem] font-semibold leading-none">{euro(Math.round(media))}</p>
        </div>
        <div className="carta p-4">
          <p className="text-[0.85rem] text-grafite-2">Pagamenti di {nomeMese(scelto)}</p>
          <p className="num mt-2 text-[1.8rem] font-semibold leading-none">{pagMese.length}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 xl:grid-cols-[1.3fr_1fr]">
        <section className="carta p-4" aria-labelledby="i-mesi">
          <div className="flex items-start justify-between">
            <div>
              <h2 id="i-mesi" className="font-semibold">
                Entrate per mese
              </h2>
              <p className="text-[0.82rem] text-grafite-2">Scegli un mese qui sotto per vederne il dettaglio.</p>
            </div>
            <button className="btn btn-s btn-quieto" aria-pressed={tabella} onClick={() => setTabella((t) => !t)}>
              {tabella ? "Vedi grafico" : "Vedi tabella"}
            </button>
          </div>
          {tabella ? (
            <table className="mt-3 w-full text-[0.9rem]">
              <tbody>
                {mesi.map((m, i) => (
                  <tr key={m} className="border-b border-linea">
                    <td className="py-2 first-letter:uppercase">{nomeMese(m)}</td>
                    <td className="num py-2 text-right">{euro(totali[i])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <Barre
              dati={mesi.map((m, i) => ({ etichetta: meseBreve(m), valore: totali[i], nota: m === mese(g) ? "mese in corso" : undefined }))}
              formato={(v) => (v >= 1000 ? `${numero(v / 1000, 1)}k` : numero(v))}
              unita="€"
              evidenzia={mesi.indexOf(scelto)}
              descrizione={`Entrate per mese: ${mesi.map((m, i) => `${nomeMese(m)} ${euro(totali[i])}`).join(", ")}`}
            />
          )}
          <div className="mt-3 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Mese da analizzare">
            {mesi.map((m) => (
              <button key={m} role="radio" aria-checked={scelto === m} className="chip capitalize" onClick={() => setScelto(m)}>
                {meseBreve(m)}
              </button>
            ))}
          </div>
        </section>
        <section className="carta p-4" aria-labelledby="i-tipo">
          <h2 id="i-tipo" className="font-semibold">
            Per tipo, {nomeMese(scelto)}
          </h2>
          <p className="mb-4 text-[0.82rem] text-grafite-2">
            Totale <span className="num font-semibold text-grafite">{euro(totaleScelto)}</span>
            {parziale && " · mese in corso"}
          </p>
          <BarreOrizzontali
            dati={perTipo.map((t) => ({ etichetta: NOME_ABBONAMENTO[t.tipo], valore: t.totale, nota: `${t.quanti} ${t.quanti === 1 ? "pagamento" : "pagamenti"}` }))}
            formato={(v) => euro(v)}
          />
        </section>
      </div>

      <section className="carta mt-4 overflow-hidden" aria-labelledby="i-lista">
        <h2 id="i-lista" className="border-b border-linea px-4 py-3 font-semibold">
          Pagamenti di {nomeMese(scelto)}
        </h2>
        {pagMese.length ? (
          <div className="max-h-[420px] overflow-y-auto">
            <table className="w-full text-[0.9rem]">
              <thead className="sticky top-0 bg-carta text-[0.8rem] text-grafite-2">
                <tr className="border-b border-linea">
                  <th className="px-4 py-2 text-left font-medium">Data</th>
                  <th className="py-2 text-left font-medium">Cliente</th>
                  <th className="py-2 text-left font-medium">Tipo</th>
                  <th className="hidden py-2 text-left font-medium sm:table-cell">Metodo</th>
                  <th className="px-4 py-2 text-right font-medium">Importo</th>
                </tr>
              </thead>
              <tbody>
                {pagMese.map((p) => {
                  const m = getMember(dati, p.iscritto);
                  return (
                    <tr key={p.id} className="border-b border-linea last:border-0">
                      <td className="num px-4 py-2">{dataBreve(p.data)}</td>
                      <td className="py-2">{m ? `${m.nome} ${m.cognome}` : "—"}</td>
                      <td className="py-2">{NOME_ABBONAMENTO[p.tipo]}</td>
                      <td className="hidden py-2 text-grafite-2 sm:table-cell">{p.metodo}</td>
                      <td className="num px-4 py-2 text-right font-semibold">{euro(p.importo)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-6 text-grafite-2">Nessun pagamento in questo mese.</p>
        )}
      </section>
    </>
  );
}
