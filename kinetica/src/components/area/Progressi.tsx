"use client";

import { useState } from "react";
import { CORSI } from "@/data/catalogo";
import { giornoBreve, mese, mesePrecedente, nomeMese, oggi } from "@/lib/date";
import { presenzeMese } from "@/lib/calcoli";
import { Barre } from "@/components/ui/grafici";
import { TestataArea, useCliente } from "./comune";

export function Progressi() {
  const { dati, io } = useCliente();
  const [tabella, setTabella] = useState(false);
  if (!dati || !io) return null;
  const g = oggi();
  const m = mese(g);
  const giorni = presenzeMese(dati, io.id, m);
  const scorso = presenzeMese(dati, io.id, mesePrecedente(m)).reduce((s, n) => s + n, 0);
  const totale = giorni.reduce((s, n) => s + n, 0);
  // Settimane del mese: 1–7, 8–14, 15–21, 22–28, 29–fine
  const settimane = [0, 7, 14, 21, 28]
    .filter((d) => d < giorni.length)
    .map((d) => {
      const fine = Math.min(d + 7, giorni.length);
      return { etichetta: `${d + 1}–${fine}`, valore: giorni.slice(d, fine).reduce((s, n) => s + n, 0), futura: d + 1 > Number(g.slice(8)) };
    });
  const ultime = dati.lezioni
    .filter((l) => l.iscritti.includes(io.id) && l.data <= g)
    .sort((a, b) => (a.data + a.ora < b.data + b.ora ? 1 : -1))
    .slice(0, 6);
  const nomeM = nomeMese(m);

  return (
    <>
      <TestataArea titolo="Progressi" sotto={`Le tue presenze di ${nomeM}.`} />
      <div className="grid grid-cols-2 gap-3 px-5">
        <div className="rounded-[var(--radius-m)] bg-carta p-4">
          <p className="text-[0.85rem] text-grafite-2">A {nomeM}, finora</p>
          <p className="num mt-1 text-[2.4rem] font-semibold leading-none">{totale}</p>
          <p className="text-[0.85rem] text-grafite-2">{totale === 1 ? "lezione" : "lezioni"}</p>
        </div>
        <div className="rounded-[var(--radius-m)] bg-carta p-4">
          <p className="text-[0.85rem] text-grafite-2">A {nomeMese(mesePrecedente(m))}</p>
          <p className="num mt-1 text-[2.4rem] font-semibold leading-none text-grafite-2">{scorso}</p>
          <p className="text-[0.85rem] text-grafite-2">in tutto il mese</p>
        </div>
      </div>

      <section className="mx-5 mt-4 rounded-[var(--radius-m)] bg-carta p-4" aria-labelledby="g-pres">
        <div className="flex items-center justify-between gap-2">
          <h2 id="g-pres" className="font-semibold">
            Lezioni per settimana
          </h2>
          <button className="btn btn-s btn-quieto" aria-pressed={tabella} onClick={() => setTabella((t) => !t)}>
            {tabella ? "Vedi grafico" : "Vedi tabella"}
          </button>
        </div>
        {tabella ? (
          <table className="mt-3 w-full text-[0.92rem]">
            <thead>
              <tr className="border-b border-linea text-left text-grafite-2">
                <th className="py-2 font-medium">Giorni di {nomeM}</th>
                <th className="py-2 text-right font-medium">Lezioni</th>
              </tr>
            </thead>
            <tbody>
              {settimane.map((s) => (
                <tr key={s.etichetta} className="border-b border-linea">
                  <td className="num py-2">{s.etichetta}</td>
                  <td className="num py-2 text-right">{s.futura ? "—" : s.valore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Barre
            dati={settimane.map((s) => ({ etichetta: s.etichetta, valore: s.futura ? null : s.valore }))}
            altezza={180}
            formato={(v) => String(v)}
            unita="lezioni"
            descrizione={`Lezioni per settimana a ${nomeM}: ${settimane.map((s) => `${s.etichetta}: ${s.futura ? "non ancora" : s.valore}`).join(", ")}`}
          />
        )}
        <p className="mt-2 text-[0.82rem] text-grafite-3">Giorni del mese. Le settimane che devono ancora arrivare sono vuote.</p>
      </section>

      <section className="px-5 pt-6" aria-labelledby="ultime">
        <h2 id="ultime" className="titolo-m text-[1.2rem]">
          Ultime lezioni
        </h2>
        {ultime.length ? (
          <ul className="mt-3 divide-y divide-linea rounded-[var(--radius-m)] bg-carta px-4">
            {ultime.map((l) => (
              <li key={l.id} className="flex items-center justify-between py-3 text-[0.95rem]">
                <span className="font-medium">{CORSI[l.corso].nome}</span>
                <span className="num text-grafite-2">
                  {giornoBreve(l.data)} · {l.ora}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-grafite-2">Le lezioni a cui partecipi compariranno qui.</p>
        )}
      </section>
    </>
  );
}
