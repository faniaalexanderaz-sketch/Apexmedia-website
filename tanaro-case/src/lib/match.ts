// Match automatico acquirente ↔ immobile. Funzione pura: niente store, niente date,
// così si testa (src/lib/match.test.ts) e si porta così com'è su un server.
//
// Ogni criterio impostato dall'acquirente vale un certo peso. Un criterio può essere:
//  - "ok"    rispettato              → peso pieno   (chip verde)
//  - "quasi" quasi rispettato        → parte del peso (chip ambra, es. "budget +4%")
//  - "no"    mancante                → zero          (chip rosso)
// Il punteggio è la somma dei punti presi sul totale dei pesi in gioco, da 0 a 100.
// Alcuni tetti evitano match illusori: fuori budget di oltre il 10% non si supera il 50%,
// fuori zona (e non confinante) il 60%, troppo piccola (m² o locali mancanti) il 65%:
// restano visibili tra i compatibili, ma non finiscono mai tra i match da proporre.

import type { ClasseEnergetica, Criteri, Immobile, Zona } from "./tipi";
import { CLASSI } from "./tipi";

export type EsitoCriterio = "ok" | "quasi" | "no";
export type Criterio = "zona" | "budget" | "mq" | "locali" | "piano" | "ascensore" | "box" | "giardino" | "classe";
export type Motivo = { criterio: Criterio; esito: EsitoCriterio; etichetta: string };
export type RisultatoMatch = { punteggio: number; motivi: Motivo[] };

/** Sopra questa soglia un acquirente è "compatibile" e compare nelle schede. */
export const SOGLIA_COMPATIBILE = 60;
/** Sopra questa soglia il match finisce nella pagina Match, da proporre. */
export const SOGLIA_FORTE = 75;

export const PESI: Record<Criterio, number> = {
  zona: 25,
  budget: 25,
  mq: 14,
  locali: 12,
  piano: 6,
  ascensore: 6,
  box: 6,
  giardino: 6,
  classe: 6,
};

/** Quartieri che confinano: un immobile nel quartiere accanto è "quasi" in zona. */
export const CONFINI: Record<Zona, Zona[]> = {
  Centro: ["Pista Vecchia", "Orti", "Cristo", "Galimberti"],
  Pista: ["Pista Vecchia", "Galimberti"],
  "Pista Vecchia": ["Pista", "Centro"],
  Cristo: ["Centro", "Galimberti", "Spinetta"],
  Orti: ["Centro", "Valle San Bartolomeo"],
  Galimberti: ["Centro", "Pista", "Cristo"],
  Spinetta: ["Cristo"],
  "Valle San Bartolomeo": ["Orti"],
};

const perc = (n: number) => `${n > 0 ? "+" : "−"}${Math.abs(Math.round(n))}%`;
const indiceClasse = (c: ClasseEnergetica) => CLASSI.indexOf(c);
const nomePiano = (p: number) => (p === 0 ? "piano terra" : `${p}° piano`);

type Valutazione = { esito: EsitoCriterio; quota: number; etichetta: string };

function valuta(criterio: Criterio, c: Criteri, i: Immobile): Valutazione | null {
  switch (criterio) {
    case "zona": {
      if (c.zone.length === 0) return null;
      if (c.zone.includes(i.zona)) return { esito: "ok", quota: 1, etichetta: i.zona };
      if (c.zone.some((z) => CONFINI[z].includes(i.zona))) return { esito: "quasi", quota: 0.5, etichetta: `${i.zona}, zona vicina` };
      return { esito: "no", quota: 0, etichetta: `${i.zona}, fuori zona` };
    }
    case "budget": {
      if (c.budgetMax <= 0) return null;
      const scarto = ((i.prezzo - c.budgetMax) / c.budgetMax) * 100;
      if (scarto <= 0) return { esito: "ok", quota: 1, etichetta: "Nel budget" };
      if (scarto <= 5) return { esito: "quasi", quota: 0.7, etichetta: `Budget ${perc(scarto)}` };
      if (scarto <= 10) return { esito: "quasi", quota: 0.4, etichetta: `Budget ${perc(scarto)}` };
      return { esito: "no", quota: 0, etichetta: `Budget ${perc(scarto)}` };
    }
    case "mq": {
      if (c.mqMin <= 0) return null;
      if (i.mq >= c.mqMin) return { esito: "ok", quota: 1, etichetta: `${i.mq} m²` };
      const scarto = ((i.mq - c.mqMin) / c.mqMin) * 100;
      if (scarto >= -10) return { esito: "quasi", quota: 0.5, etichetta: `m² ${perc(scarto)}` };
      return { esito: "no", quota: 0, etichetta: `Solo ${i.mq} m²` };
    }
    case "locali": {
      if (c.localiMin <= 0) return null;
      if (i.locali >= c.localiMin) return { esito: "ok", quota: 1, etichetta: `${i.locali} locali` };
      if (i.locali === c.localiMin - 1) return { esito: "quasi", quota: 0.5, etichetta: "Un locale in meno" };
      return { esito: "no", quota: 0, etichetta: `Solo ${i.locali} locali` };
    }
    case "piano": {
      if (c.piano === "qualsiasi") return null;
      if (c.piano === "noTerra") {
        return i.piano >= 1
          ? { esito: "ok", quota: 1, etichetta: nomePiano(i.piano) }
          : { esito: "no", quota: 0, etichetta: "Piano terra" };
      }
      if (i.piano >= 3) return { esito: "ok", quota: 1, etichetta: nomePiano(i.piano) };
      if (i.piano === 2) return { esito: "quasi", quota: 0.5, etichetta: "2° piano, non alto" };
      return { esito: "no", quota: 0, etichetta: `${nomePiano(i.piano)}, troppo basso` };
    }
    case "ascensore": {
      if (!c.ascensore) return null;
      if (i.ascensore) return { esito: "ok", quota: 1, etichetta: "Ascensore" };
      if (i.piano <= 1) return { esito: "quasi", quota: 0.6, etichetta: `${nomePiano(i.piano)}, senza ascensore` };
      return { esito: "no", quota: 0, etichetta: "Senza ascensore" };
    }
    case "box": {
      if (!c.box) return null;
      return i.box ? { esito: "ok", quota: 1, etichetta: "Box auto" } : { esito: "no", quota: 0, etichetta: "Senza box" };
    }
    case "giardino": {
      if (!c.giardino) return null;
      if (i.giardino) return { esito: "ok", quota: 1, etichetta: "Giardino" };
      if (i.balcone) return { esito: "quasi", quota: 0.3, etichetta: "Solo balcone" };
      return { esito: "no", quota: 0, etichetta: "Senza giardino" };
    }
    case "classe": {
      if (!c.classeMin) return null;
      const d = indiceClasse(i.classe) - indiceClasse(c.classeMin);
      if (d <= 0) return { esito: "ok", quota: 1, etichetta: `Classe ${i.classe}` };
      if (d === 1) return { esito: "quasi", quota: 0.5, etichetta: `Classe ${i.classe}, una sotto` };
      return { esito: "no", quota: 0, etichetta: `Classe ${i.classe}` };
    }
  }
}

const ORDINE: Criterio[] = ["zona", "budget", "mq", "locali", "piano", "ascensore", "box", "giardino", "classe"];

/** Punteggio di compatibilità tra criteri e immobile. null se il contratto non coincide. */
export function calcolaMatch(c: Criteri, i: Immobile): RisultatoMatch | null {
  if (c.contratto !== i.contratto) return null;
  let presi = 0;
  let totale = 0;
  const motivi: Motivo[] = [];
  for (const criterio of ORDINE) {
    const v = valuta(criterio, c, i);
    if (!v) continue;
    totale += PESI[criterio];
    presi += PESI[criterio] * v.quota;
    motivi.push({ criterio, esito: v.esito, etichetta: v.etichetta });
  }
  if (totale === 0) return { punteggio: 0, motivi };
  let punteggio = Math.round((presi / totale) * 100);
  if (motivi.some((m) => m.criterio === "budget" && m.esito === "no")) punteggio = Math.min(punteggio, 50);
  if (motivi.some((m) => m.criterio === "zona" && m.esito === "no")) punteggio = Math.min(punteggio, 60);
  if (motivi.some((m) => (m.criterio === "mq" || m.criterio === "locali") && m.esito === "no")) punteggio = Math.min(punteggio, 65);
  // Prima i criteri mancanti, poi i quasi, poi i rispettati: si legge subito cosa non va.
  const peso = { no: 0, quasi: 1, ok: 2 } as const;
  motivi.sort((a, b) => peso[a.esito] - peso[b.esito]);
  return { punteggio, motivi };
}
