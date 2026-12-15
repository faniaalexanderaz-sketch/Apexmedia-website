"use client";

import Link from "next/link";
import { useState } from "react";
import { BISOGNI_CARTA, CARTE, CONFRONTO_CARTE, type IdCarta } from "@data/prodotti";
import { CartaProdotto } from "./CartaProdotto";
import { Prenotami } from "./Prenotami";

/** "Cosa ti serve?": scegli un bisogno, restano accese solo le carte giuste. */
export function CatalogoCarte() {
  const [bisogno, setBisogno] = useState("tutto");
  const accese = new Set<IdCarta>(BISOGNI_CARTA.find((b) => b.id === bisogno)!.carte);
  const n = accese.size;

  return (
    <>
      <section className="contenitore py-12 md:py-16" aria-labelledby="titolo-bisogno">
        <h2 id="titolo-bisogno" className="titolo-2">
          Cosa ti serve?
        </h2>
        <p className="mt-3 text-muto">Tocca la frase che ti somiglia: ti lasciamo solo le carte adatte.</p>
        <div role="radiogroup" aria-label="Cosa ti serve" className="mt-6 flex flex-wrap gap-3">
          {BISOGNI_CARTA.map((b) => (
            <label key={b.id} className="scelta scelta-piccola">
              <input type="radio" name="bisogno" checked={bisogno === b.id} onChange={() => setBisogno(b.id)} className="sr-only" />
              <span className="font-semibold text-notte">{b.domanda}</span>
            </label>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {n === 1 ? "Una carta adatta" : `${n} carte adatte`}
        </p>

        <ul className="mt-10 border-b border-pietra-2">
          {[...CARTE].sort((a, b) => Number(accese.has(b.id)) - Number(accese.has(a.id))).map((c) => {
            const on = accese.has(c.id);
            return (
              <li
                key={c.id}
                id={c.id}
                className={`grid scroll-mt-40 gap-x-10 gap-y-6 border-t border-pietra-2 py-8 transition-opacity duration-300 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_minmax(0,16rem)] md:py-10 ${on ? "" : "opacity-35"}`}
              >
                <div className={`max-w-[17rem] transition-transform duration-500 ${on ? "" : "scale-95 grayscale"}`}>
                  <CartaProdotto c={c} />
                </div>
                <div>
                  <p className="occhiello">{c.tipo}</p>
                  <h3 className="mt-2 font-serif text-[1.75rem] leading-tight text-notte" style={{ fontVariationSettings: '"opsz" 36', fontWeight: 500 }}>
                    {c.nome}
                    {!on && <span className="sr-only"> (non è quella che cerchi)</span>}
                  </h3>
                  <p className="mt-2 text-[1.125rem] text-notte">{c.bisogno}</p>
                  <ul className="mt-4 space-y-1.5 text-[1rem] text-muto">
                    {c.vantaggi.map((v) => (
                      <li key={v} className="flex gap-3">
                        <span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rotate-45 bg-ottone" />
                        {v}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-4">
                  <dl className="space-y-3 text-[1rem]">
                    <div>
                      <dt className="text-muto">Canone</dt>
                      <dd className="font-semibold text-notte">{c.canone}</dd>
                    </div>
                    <div>
                      <dt className="text-muto">Quando paghi</dt>
                      <dd className="font-semibold text-notte">{c.quando}</dd>
                    </div>
                  </dl>
                  {c.id === "platinum" ? (
                    <Link href="/carte/platinum" className="btn btn-primario w-full">
                      Scopri la Platinum
                    </Link>
                  ) : (
                    <Prenotami motivo="conto" nota={`Vorrei richiedere la ${c.nome}.`} className="btn btn-secondario w-full">
                      Richiedila in filiale
                    </Prenotami>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="contenitore pb-8" aria-labelledby="titolo-confronto-carte">
        <h2 id="titolo-confronto-carte" className="titolo-2">
          Tutte le carte a confronto
        </h2>
        <div className="foglio mt-8 overflow-x-auto">
          <table className="w-full min-w-[46rem] text-left text-[1rem]">
            <caption className="sr-only">Confronto tra le carte di Credito Cittadella (dati inventati)</caption>
            <thead>
              <tr className="border-b border-pietra-2">
                <th scope="col" className="p-4 font-semibold text-muto">
                  <span className="sr-only">Voce</span>
                </th>
                {CARTE.map((c) => (
                  <th key={c.id} scope="col" className={`p-4 align-bottom font-serif text-[1.1rem] font-medium text-notte ${accese.has(c.id) ? "" : "opacity-50"}`}>
                    {c.nome}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="cifre">
              {CONFRONTO_CARTE.map((r) => (
                <tr key={r.voce} className="border-b border-pietra last:border-0">
                  <th scope="row" className="p-4 font-semibold text-notte">
                    {r.voce}
                  </th>
                  {CARTE.map((c) => (
                    <td key={c.id} className={`p-4 ${accese.has(c.id) ? "text-notte" : "text-muto opacity-60"}`}>
                      {r.valori[c.id]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
