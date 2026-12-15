"use client";

import { useEffect } from "react";
import { Bell, ShieldCheck, WarningCircle } from "@phosphor-icons/react";
import { NOTIFICHE } from "@data/area";
import { useArea, useConto } from "@/lib/area/store";
import { aggiungiGiorni, dataLunga } from "@/lib/tempo";

const ICONA = { info: Bell, avviso: WarningCircle, sicurezza: ShieldCheck };

export function Notifiche() {
  const conto = useConto()!;
  const segna = useArea((s) => s.segnaLetti);
  const elenco = NOTIFICHE[conto.profilo.id];
  const letti = conto.letti;

  // aprire la pagina le segna come lette, ma il pallino resta visibile finché si è qui
  useEffect(() => {
    const t = setTimeout(() => segna(elenco.map((n) => n.id)), 1200);
    return () => clearTimeout(t);
  }, [elenco, segna]);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="titolo-2">Notifiche</h1>
      <p className="mt-1 text-muto">Gli avvisi sul tuo conto, dal più recente. Le soglie si cambiano in Impostazioni.</p>
      <ol className="foglio mt-8 divide-y divide-pietra">
        {elenco.map((n) => {
          const I = ICONA[n.tipo];
          const nuova = !letti.includes(n.id);
          return (
            <li key={n.id} className="flex gap-4 p-5">
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border ${n.tipo === "sicurezza" ? "border-notte bg-notte text-avorio" : n.tipo === "avviso" ? "border-mattone text-mattone" : "border-pietra-2 text-notte"}`}>
                <I size={22} weight="light" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-3 font-semibold text-notte">
                  {n.titolo}
                  {nuova && <span className="rounded-full bg-ottone-testo px-2 py-0.5 text-[0.75rem] font-semibold text-avorio">Nuova</span>}
                </p>
                <p className="mt-1">{n.testo}</p>
                <p className="mt-1 text-[0.9rem] text-muto">
                  {n.giorniFa === 0 ? "Oggi" : <span className="capitalize">{dataLunga(aggiungiGiorni(conto.oggi, -n.giorniFa))}</span>} alle {n.ora}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
