"use client";

import { adesso, fasceDi, GIORNI, giornoSettimana, min, piuGiorni, type Data } from "@/lib/orari";
import { useOra } from "../useOra";

// Chi c'è in farmacia, giorno per giorno (0 = domenica).
const TURNI_TEAM: Record<number, string[]> = {
  1: ["Piero", "Carlo"],
  2: ["Piero", "Carlo"],
  3: ["Piero", "Giulia"],
  4: ["Piero", "Carlo"],
  5: ["Piero", "Giulia"],
  6: ["Piero", "Giulia"],
};

const SPECIALE: Record<number, string> = {
  2: "Si fanno gli ECG",
  4: "Si fanno gli ECG",
  3: "Consulenze pelle",
  5: "Consulenze pelle",
  6: "Consulenze pelle",
};

/** Oggi se la farmacia deve ancora chiudere, altrimenti il prossimo giorno di apertura. */
function prossimoGiorno(data: Data, minuti: number): { data: Data; quando: string } {
  const oggi = fasceDi(data);
  if (oggi.length && minuti < min(oggi[oggi.length - 1].a)) return { data, quando: "Oggi" };
  for (let i = 1; i < 10; i++) {
    const g = piuGiorni(data, i);
    if (fasceDi(g).length && TURNI_TEAM[giornoSettimana(g)]) {
      const nome = GIORNI[giornoSettimana(g)];
      return { data: g, quando: i === 1 ? "Domani" : nome.charAt(0).toUpperCase() + nome.slice(1) };
    }
  }
  return { data, quando: "Oggi" };
}

export function OggiAlBanco() {
  const ora = useOra();
  if (!ora) return <div className="cartellino cartellino-vuoto" aria-hidden />;
  const { data, minuti } = adesso(ora);
  const giorno = prossimoGiorno(data, minuti);
  const g = giornoSettimana(giorno.data);
  const chi = TURNI_TEAM[g] ?? ["Piero"];

  return (
    <div className="cartellino">
      <p className="cartellino-etichetta">{giorno.quando} al banco</p>
      <p className="cartellino-nomi">{chi.join(" e ")}</p>
      {SPECIALE[g] && <p className="cartellino-nota">{SPECIALE[g]}</p>}
    </div>
  );
}
