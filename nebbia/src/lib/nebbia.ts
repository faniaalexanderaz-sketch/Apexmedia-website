// Interfaccia della nebbia per il resto del sito (transizioni, sbuffi, loader).
import type { Motore } from "./nebbia-motore";

let motore: Motore | null = null;
// più fitta col mouse (si dirada col cursore), un po' meno col dito
export let DENSITA_BASE = 0.98;
export function impostaBase(v: number) {
  DENSITA_BASE = v;
}
export const DENSITA_MURO = 3.2; // copre tutto: usata nelle transizioni tra le viste

export const nebbia = {
  collega(m: Motore | null) {
    motore = m;
  },
  get attiva() {
    return !!motore && !motore.statico;
  },
  densita(v: number, subito = false, velocita = 1.6) {
    motore?.impostaDensita(v, subito, velocita);
  },
  traccia(x: number, y: number, forza = 1) {
    motore?.traccia(x, y, forza);
  },
  // promessa che si risolve quando la nebbia ha coperto la pagina
  copri(ms = 420): Promise<void> {
    if (!motore || motore.statico) return Promise.resolve();
    motore.impostaDensita(DENSITA_MURO, false, 3.2);
    return new Promise((r) => setTimeout(r, ms));
  },
  dirada(velocita = 1.1) {
    motore?.impostaDensita(DENSITA_BASE, false, velocita);
  },
};
