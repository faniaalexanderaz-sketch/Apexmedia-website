export const TIMBRI_PER_PREMIO = 10;

export interface Codice {
  codice: string;
  creato: number;
  usato: boolean;
}

export interface StatoTessera {
  /** Timbri sulla tessera in corso (0–9). */
  timbri: number;
  /** Timbri presi in tutto, da sempre. */
  totali: number;
  codici: Codice[];
}

export const TESSERA_VUOTA: StatoTessera = { timbri: 0, totali: 0, codici: [] };

/** Pizze che danno timbri: quelle pagate (la pizza gratis non timbra). */
export function timbriDaOrdine(pizze: number, pizzaGratisUsata: boolean): number {
  return Math.max(0, pizze - (pizzaGratisUsata ? 1 : 0));
}

/**
 * Aggiunge timbri. Ogni 10 la tessera si riempie: nasce un codice e si riparte
 * con i timbri avanzati.
 */
export function aggiungiTimbri(
  stato: StatoTessera,
  quanti: number,
  nuovoCodice: () => string,
  adesso = Date.now(),
): { stato: StatoTessera; nuoviCodici: Codice[] } {
  const somma = stato.timbri + Math.max(0, Math.floor(quanti));
  const premi = Math.floor(somma / TIMBRI_PER_PREMIO);
  const nuoviCodici: Codice[] = Array.from({ length: premi }, () => ({ codice: nuovoCodice(), creato: adesso, usato: false }));
  return {
    stato: {
      timbri: somma % TIMBRI_PER_PREMIO,
      totali: stato.totali + Math.max(0, Math.floor(quanti)),
      codici: [...stato.codici, ...nuoviCodici],
    },
    nuoviCodici,
  };
}

export function normalizzaCodice(s: string): string {
  const c = s.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!c) return "";
  return c.startsWith("TONDO") ? `TONDO-${c.slice(5)}` : `TONDO-${c}`;
}

export type EsitoCodice = { ok: true; codice: string } | { ok: false; motivo: string };

export function verificaCodice(input: string, codici: Codice[], pizzeNelCarrello: number): EsitoCodice {
  const c = normalizzaCodice(input);
  if (!c) return { ok: false, motivo: "Scrivi il codice della tessera, tipo TONDO-4KQ7." };
  const trovato = codici.find((x) => x.codice === c);
  if (!trovato) return { ok: false, motivo: "Questo codice non lo troviamo. Controlla le lettere sulla tua tessera." };
  if (trovato.usato) return { ok: false, motivo: "Questo codice l'hai già usato. La prossima pizza gratis è a dieci timbri da qui." };
  if (pizzeNelCarrello < 1) return { ok: false, motivo: "Il codice vale una pizza: aggiungine almeno una al carrello." };
  return { ok: true, codice: c };
}

/** Codice leggibile: niente 0/O e 1/I per non sbagliare a ricopiarlo. */
export function generaCodice(rand: () => number = Math.random): string {
  const alfabeto = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 4; i++) s += alfabeto[Math.floor(rand() * alfabeto.length)];
  return `TONDO-${s}`;
}
