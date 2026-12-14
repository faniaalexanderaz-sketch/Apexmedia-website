import "server-only";
import { cache } from "react";
import { CALCOLATRICI, PREZZI_COWORKING, type Calcolatrice } from "@/config/site";

/**
 * Quello che la titolare cambia dall'app di gestione del coworking
 * (bagnarinocoworking.it/gestione → Il mio sito): negozio aperto o chiuso,
 * calcolatrici (prezzo, sul sito sì/no, esaurita), prezzi del coworking e le
 * frasi in alto della home. Si legge ogni minuto da /api/impostazioni?formato=srl.
 * Se il coworking non risponde, valgono i dati di src/config/site.ts.
 */

const ORIGINE = (process.env.COWORKING_URL || "https://bagnarinocoworking.it").replace(/\/$/, "");

type Risposta = {
  negozio?: { chiuso?: boolean; messaggio?: string };
  calcolatrici?: { id: string; prezzo?: number; visibile?: boolean; esaurita?: boolean }[];
  testi?: { gancio?: string; descrizione?: string };
  coworking?: { mezza?: number; giornata?: number; carnet?: number; ingressiCarnet?: number; mese?: number; fisso?: number };
};

export type CalcolatriceSito = Calcolatrice & { esaurita: boolean };
export type PrezzoCoworking = { voce: string; prezzo: number; unita: string };

export type DatiTitolare = {
  negozio: { chiuso: boolean; messaggio: string };
  calcolatrici: CalcolatriceSito[];
  testi: { gancio: string; descrizione: string };
  prezziCoworking: PrezzoCoworking[];
};

const TESTI_BASE = {
  gancio: "Cassa ferma? Ti risponde il negozio, non un call center.",
  descrizione:
    "Vendita, installazione e riparazione di registratori di cassa telematici Olivetti ad Alessandria. In negozio anche calcolatrici, rotoli di carta e consumabili.",
};

const numero = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null);
const frase = (v: unknown, base: string) => (typeof v === "string" && v.trim() ? v.trim() : base);

async function leggi(): Promise<Risposta> {
  try {
    const r = await fetch(`${ORIGINE}/api/impostazioni?formato=srl`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(3000),
    });
    if (!r.ok) return {};
    return (await r.json()) as Risposta;
  } catch {
    return {};
  }
}

export const datiTitolare = cache(async (): Promise<DatiTitolare> => {
  const r = await leggi();

  const calcolatrici = CALCOLATRICI.flatMap((c) => {
    const m = r.calcolatrici?.find((x) => x.id === c.id);
    if (m && m.visibile === false) return [];
    return [{ ...c, prezzo: numero(m?.prezzo) ?? c.prezzo, esaurita: !!m?.esaurita }];
  });

  const cw = r.coworking ?? {};
  const base = Object.fromEntries(PREZZI_COWORKING.map((p, i) => [i, p.prezzo]));
  const ingressi = numero(cw.ingressiCarnet) ?? 10;
  const prezziCoworking: PrezzoCoworking[] = [
    { voce: "Mezza giornata", prezzo: numero(cw.mezza) ?? base[0], unita: "" },
    { voce: "Giornata", prezzo: numero(cw.giornata) ?? base[1], unita: "" },
    { voce: `Carnet ${ingressi} ingressi`, prezzo: numero(cw.carnet) ?? base[2], unita: "" },
    { voce: "Mese", prezzo: numero(cw.mese) ?? base[3], unita: "" },
    { voce: "Postazione fissa", prezzo: numero(cw.fisso) ?? base[4], unita: "al mese" },
  ];

  return {
    negozio: { chiuso: !!r.negozio?.chiuso, messaggio: (r.negozio?.messaggio || "").trim() },
    calcolatrici,
    testi: { gancio: frase(r.testi?.gancio, TESTI_BASE.gancio), descrizione: frase(r.testi?.descrizione, TESTI_BASE.descrizione) },
    prezziCoworking,
  };
});
