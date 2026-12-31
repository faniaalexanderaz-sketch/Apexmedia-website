import "server-only";
import { createHmac } from "node:crypto";
import { segreto } from "./segreto";

export type TipoCodice = "iscrizione" | "prenotazione" | "attesa";
const LETTERE = "23456789abcdefghjkmnpqrstuvwxyz"; // senza 0, 1, i, l, o

/** Codice casuale per chi guarda, ma ricalcolabile: resta lo stesso anche se si cambia database. */
export function nuovoCodice(tipo: TipoCodice, locale: string, punto: string, versione: number): string {
  const b = createHmac("sha256", segreto()).update(`codice|${tipo}|${locale}|${punto}|${versione}`).digest();
  let s = "";
  for (let i = 0; i < 9; i++) s += LETTERE[(b[i * 2] * 256 + b[i * 2 + 1]) % LETTERE.length];
  return s;
}

export function indirizzo(tipo: TipoCodice, codice: string, origine: string): string {
  const base = (process.env.INDIRIZZO_PUBBLICO || origine).replace(/\/$/, "");
  return `${base}/${tipo === "prenotazione" ? "p" : "i"}/${codice}`;
}
