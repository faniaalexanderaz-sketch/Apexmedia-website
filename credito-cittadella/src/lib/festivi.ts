import { aggiungiGiorni, dowISO } from "./tempo";
import { GIORNI_APERTURA } from "@data/filiale";

/** Domenica di Pasqua (algoritmo di Meeus/Jones/Butcher). */
export function pasqua(anno: number): string {
  const a = anno % 19, b = Math.floor(anno / 100), c = anno % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mese = Math.floor((h + l - 7 * m + 114) / 31);
  const giorno = ((h + l - 7 * m + 114) % 31) + 1;
  return `${anno}-${String(mese).padStart(2, "0")}-${String(giorno).padStart(2, "0")}`;
}

/** Festivi italiani + San Baudolino (10 novembre), patrono di Alessandria. */
const FISSI: Record<string, string> = {
  "01-01": "Capodanno",
  "01-06": "Epifania",
  "04-25": "Festa della Liberazione",
  "05-01": "Festa del lavoro",
  "06-02": "Festa della Repubblica",
  "08-15": "Ferragosto",
  "11-01": "Ognissanti",
  "11-10": "San Baudolino, patrono di Alessandria",
  "12-08": "Immacolata",
  "12-25": "Natale",
  "12-26": "Santo Stefano",
};

export function festivo(iso: string): string | null {
  const fisso = FISSI[iso.slice(5)];
  if (fisso) return fisso;
  const p = pasqua(+iso.slice(0, 4));
  if (iso === p) return "Pasqua";
  if (iso === aggiungiGiorni(p, 1)) return "Lunedì dell'Angelo";
  return null;
}

export const lavorativo = (iso: string) => GIORNI_APERTURA.includes(dowISO(iso)) && !festivo(iso);

/** I prossimi n giorni lavorativi a partire da `da` (incluso). */
export function prossimiLavorativi(da: string, n: number): string[] {
  const out: string[] = [];
  let g = da;
  for (let i = 0; out.length < n && i < 400; i++) {
    if (lavorativo(g)) out.push(g);
    g = aggiungiGiorni(g, 1);
  }
  return out;
}
