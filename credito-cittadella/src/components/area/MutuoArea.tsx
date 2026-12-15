"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useConto } from "@/lib/area/store";
import { pianoAnnuale } from "@/lib/mutuo";
import { dataLunga } from "@/lib/tempo";
import { GraficoAmmortamento } from "../mutuo/Grafico";
import { statoMutuo } from "./Home";
import { Importo } from "./Importo";

export function MutuoArea() {
  const conto = useConto()!;
  const m = statoMutuo(conto.oggi);
  const annuale = useMemo(() => pianoAnnuale(m.capitale, m.tan, m.anni), [m.capitale, m.tan, m.anni]);
  const anniRestanti = Math.ceil((m.totali - m.pagate) / 12);
  const prossime = m.piano.slice(m.pagate, m.pagate + 12);
  const [a, me] = m.prossima.split("-").map(Number);
  const meseDi = (i: number) => {
    const t = me - 1 + i;
    return `${String((t % 12) + 1).padStart(2, "0")}/${a + Math.floor(t / 12)}`;
  };

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="titolo-2">Mutuo casa</h1>
      <p className="mt-1 text-muto">
        {m.immobile} · TAN fisso {m.tan.toLocaleString("it-IT")}% · {m.anni} anni
      </p>

      <dl className="mt-8 grid gap-px overflow-hidden rounded-[6px] border border-pietra bg-pietra sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-carta p-5">
          <dt className="text-[0.95rem] text-muto">Capitale da restituire</dt>
          <dd className="mt-1 font-serif text-[1.7rem] text-notte">
            <Importo c={Math.round(m.residuo * 100)} />
          </dd>
        </div>
        <div className="bg-carta p-5">
          <dt className="text-[0.95rem] text-muto">Rate pagate</dt>
          <dd className="cifre mt-1 font-serif text-[1.7rem] text-notte">
            {m.pagate} <span className="font-sans text-[1rem] text-muto">di {m.totali}</span>
          </dd>
        </div>
        <div className="bg-carta p-5">
          <dt className="text-[0.95rem] text-muto">Rate che mancano</dt>
          <dd className="cifre mt-1 font-serif text-[1.7rem] text-notte">{m.totali - m.pagate}</dd>
        </div>
        <div className="bg-carta p-5">
          <dt className="text-[0.95rem] text-muto">Prossima rata</dt>
          <dd className="mt-1 font-serif text-[1.7rem] text-notte">
            <Importo c={Math.round(m.rata * 100)} />
          </dd>
          <dd className="text-[0.9rem] text-muto">{dataLunga(m.prossima)}</dd>
        </div>
      </dl>
      <div className="mt-4 h-2.5 rounded-full bg-pietra" aria-hidden>
        <div className="h-full rounded-full bg-ottone" style={{ width: `${(m.pagate / m.totali) * 100}%` }} />
      </div>

      <div className="foglio mt-8 flex flex-wrap items-center justify-between gap-4 p-5">
        <p className="max-w-xl">
          Vuoi sapere quanto cambierebbe la rata restituendo una parte del mutuo prima? Prova il calcolatore con il debito residuo e gli anni che mancano.
        </p>
        <Link href={`/mutuo?importo=${Math.round(m.residuo * 0.8)}&anni=${Math.max(10, anniRestanti)}&valore=${m.valore}`} className="btn btn-primario">
          Simula un&apos;estinzione parziale
        </Link>
      </div>

      <div className="mt-12">
        <GraficoAmmortamento anni={annuale} titolo="Il tuo piano: capitale e interessi anno per anno" />
      </div>

      <section className="mt-12" aria-labelledby="t-prossime">
        <h2 id="t-prossime" className="titolo-3">
          Le prossime 12 rate
        </h2>
        <div className="foglio mt-4 overflow-x-auto">
          <table className="cifre w-full min-w-[32rem] text-left text-[0.95rem]">
            <caption className="sr-only">Prossime rate del mutuo</caption>
            <thead>
              <tr className="border-b border-pietra-2 text-muto">
                <th scope="col" className="p-3 font-semibold">Mese</th>
                <th scope="col" className="p-3 text-right font-semibold">Rata</th>
                <th scope="col" className="p-3 text-right font-semibold">Capitale</th>
                <th scope="col" className="p-3 text-right font-semibold">Interessi</th>
                <th scope="col" className="p-3 text-right font-semibold">Debito dopo</th>
              </tr>
            </thead>
            <tbody>
              {prossime.map((r, i) => (
                <tr key={r.mese} className="border-b border-pietra last:border-0">
                  <th scope="row" className="p-3 font-normal">{meseDi(i)}</th>
                  <td className="p-3 text-right"><Importo c={Math.round(r.rata * 100)} /></td>
                  <td className="p-3 text-right"><Importo c={Math.round(r.capitale * 100)} /></td>
                  <td className="p-3 text-right"><Importo c={Math.round(r.interessi * 100)} /></td>
                  <td className="p-3 text-right"><Importo c={Math.round(r.residuo * 100)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
