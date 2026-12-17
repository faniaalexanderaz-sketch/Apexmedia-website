/* Lista nozze: conti delle quote. Importi in euro interi. */
import type { VoceLista } from "@data/viaggi";

export type Contributo = { codice: string; voce: string; quote: number; nome: string; messaggio: string; quando: string };

export function quoteDate(v: VoceLista, contributi: Contributo[]): number {
  const mie = contributi.filter((c) => c.voce === v.id).reduce((s, c) => s + c.quote, 0);
  return Math.min(v.quote, v.date + mie);
}

export const quoteLibere = (v: VoceLista, contributi: Contributo[]) => v.quote - quoteDate(v, contributi);

export function totali(voci: VoceLista[], contributi: Contributo[]) {
  const totale = voci.reduce((s, v) => s + v.quota * v.quote, 0);
  const raccolto = voci.reduce((s, v) => s + v.quota * quoteDate(v, contributi), 0);
  return { totale, raccolto, percento: Math.round((raccolto / totale) * 100) };
}
