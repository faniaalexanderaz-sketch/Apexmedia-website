import { CONSULENTI, type IdMotivo } from "@data/consulenti";
import { CONSULENZA } from "@data/filiale";
import { motivo } from "@data/motivi";

/** Hash stabile (FNV-1a): gli slot occupati non cambiano da una visita all'altra. */
export function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

const PASSO = 30;
/** Una mezz'ora del consulente è occupata in modo finto ma stabile (circa 4 su 10). */
export const occupato = (consulente: string, giorno: string, inizio: number) => hash(`${consulente}|${giorno}|${inizio}`) < 0.42;

/** Il consulente è libero per tutta la durata, dentro una fascia di consulenza? */
export function libero(consulente: string, giorno: string, inizio: number, durata: number) {
  const fascia = CONSULENZA.find((f) => inizio >= f.apre && inizio + durata <= f.chiude);
  if (!fascia) return false;
  for (let t = inizio - ((inizio - fascia.apre) % PASSO); t < inizio + durata; t += PASSO) {
    if (occupato(consulente, giorno, t)) return false;
  }
  return true;
}

export const consulentiPer = (m: IdMotivo) => CONSULENTI.filter((c) => c.motivi.includes(m));

export type Slot = { inizio: number; consulente: string };

/**
 * Orari prenotabili di un giorno.
 * `consulente` = id oppure "primo" (il primo libero tra quelli adatti al motivo).
 * `adesso` = minuti di Roma se il giorno è oggi: servono almeno 60 minuti di preavviso.
 */
export function slotDelGiorno(m: IdMotivo, consulente: string, giorno: string, adesso?: number): Slot[] {
  const durata = motivo(m)?.durata ?? 30;
  const candidati = consulente === "primo" ? consulentiPer(m).map((c) => c.id) : [consulente];
  const out: Slot[] = [];
  for (const f of CONSULENZA) {
    for (let t = f.apre; t + durata <= f.chiude; t += PASSO) {
      if (adesso !== undefined && t < adesso + 60) continue;
      const chi = candidati.find((c) => libero(c, giorno, t, durata));
      if (chi) out.push({ inizio: t, consulente: chi });
    }
  }
  return out;
}

const ALFABETO = "ACDEFHJKLMNPRTUVWXY3479";
export function codicePrenotazione(seme: string) {
  let s = "";
  let h = seme;
  for (let i = 0; i < 5; i++) {
    h = `${h}${i}`;
    s += ALFABETO[Math.floor(hash(h) * ALFABETO.length)];
  }
  return `CC-${s}`;
}
