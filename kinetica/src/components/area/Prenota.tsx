"use client";

import { useState } from "react";
import { CORSI } from "@/data/catalogo";
import { giornoSettimana, NOMI_GIORNI_BREVI, oggi, piuGiorni } from "@/lib/date";
import { getLessons } from "@/lib/repo";
import type { IdCorso } from "@/lib/tipi";
import { RigaLezione } from "./RigaLezione";
import { TestataArea, useCliente } from "./comune";

export function Prenota() {
  const { dati, io } = useCliente();
  const g = oggi();
  const [giorno, setGiorno] = useState(g);
  const [soloPosti, setSoloPosti] = useState(false);
  if (!dati || !io) return null;
  const giorni = Array.from({ length: 7 }, (_, i) => piuGiorni(g, i));
  const lezioni = getLessons(dati, giorno, giorno).filter((l) => !soloPosti || l.iscritti.length < l.capienza || l.iscritti.includes(io.id));
  const contaGiorno = (d: string) => getLessons(dati, d, d).filter((l) => l.iscritti.includes(io.id)).length;

  return (
    <>
      <TestataArea titolo="Prenota" sotto="I corsi dei prossimi 7 giorni. Disdici fino a 2 ore prima." />
      <div className="sticky top-0 z-10 border-b border-linea bg-gesso px-5 pb-3 pt-1">
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Giorno">
          {giorni.map((d) => {
            const gs = giornoSettimana(d);
            const chiuso = gs === 7;
            const mie = contaGiorno(d);
            return (
              <button
                key={d}
                role="tab"
                aria-selected={giorno === d}
                onClick={() => setGiorno(d)}
                className={`relative flex min-h-[60px] min-w-[52px] flex-col items-center justify-center rounded-[var(--radius-m)] border-[1.5px] px-2 transition-colors ${giorno === d ? "border-grafite bg-grafite text-gesso" : "border-linea-forte bg-carta"} ${chiuso ? "opacity-50" : ""}`}
              >
                <span className="text-[0.72rem] font-semibold">{d === g ? "Oggi" : NOMI_GIORNI_BREVI[gs]}</span>
                <span className="num text-[1.15rem] font-semibold leading-tight">{Number(d.slice(8))}</span>
                {mie > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-arancio" aria-label={`${mie} prenotazioni`} />}
              </button>
            );
          })}
        </div>
        <label className="mt-3 flex min-h-[44px] cursor-pointer items-center gap-3 text-[0.92rem]">
          <input type="checkbox" checked={soloPosti} onChange={(e) => setSoloPosti(e.target.checked)} className="h-5 w-5 accent-[var(--color-cobalto)]" />
          Mostra solo i corsi con posti liberi
        </label>
      </div>
      <div className="px-5 pt-4" role="tabpanel">
        {giornoSettimana(giorno) === 7 ? (
          <Vuoto titolo="Domenica siamo chiusi." testo="Riapriamo lunedì alle 7:00 con Functional." />
        ) : lezioni.length ? (
          <ul className="grid gap-3">
            {lezioni.map((l) => (
              <RigaLezione key={l.id} l={l} io={io.id} />
            ))}
          </ul>
        ) : (
          <Vuoto titolo="Nessun corso con posti liberi in questo giorno." testo="Togli il filtro per vedere i corsi pieni e metterti in lista d'attesa." />
        )}
        <p className="mt-6 text-[0.84rem] text-grafite-3">
          Il personal ({CORSI["personal" as IdCorso].durata} min) è prenotabile qui quando il trainer apre una fascia: è il corso con un posto solo.
        </p>
      </div>
    </>
  );
}

function Vuoto({ titolo, testo }: { titolo: string; testo: string }) {
  return (
    <div className="rounded-[var(--radius-m)] border border-dashed border-linea-forte p-5">
      <p className="font-semibold">{titolo}</p>
      <p className="mt-1 text-[0.92rem] text-grafite-2">{testo}</p>
    </div>
  );
}
