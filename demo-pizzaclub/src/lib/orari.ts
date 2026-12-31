import { orariPrenotabili } from "@/data/locali";
import { giorniTra, giornoDi, oraDi } from "./tempo";
export const GIORNI_PRENOTABILI = 30;
/** Orari ancora prenotabili: rispetta chiusure e turni, e per stasera lascia mezz'ora di margine. */
export function orariLiberi(loc: string, g: string, ora: Date): string[] {
  const og = giornoDi(ora);
  if (g < og || giorniTra(og, g) > GIORNI_PRENOTABILI) return [];
  if (g > og) return orariPrenotabili(loc, g);
  return oraDi(ora) >= "23:30" ? [] : orariPrenotabili(loc, g, oraDi(new Date(ora.getTime() + 30 * 60_000)));
}
