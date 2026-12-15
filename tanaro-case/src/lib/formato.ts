// Formati italiani: 165.000 €, 1.250 €/mese, 95 m².
const euroFmt = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0, useGrouping: "always" });

export const numero = (n: number) => euroFmt.format(Math.round(n));
export const euro = (n: number) => `${euroFmt.format(Math.round(n))} €`;
/** 165k €, 1,2 mln € — per assi e card strette. */
export function euroCorto(n: number) {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toLocaleString("it-IT", { maximumFractionDigits: 1 })} mln €`;
  if (Math.abs(n) >= 10_000) return `${Math.round(n / 1000)}k €`;
  return euro(n);
}
export const prezzoImmobile = (prezzo: number, contratto: "vendita" | "affitto") =>
  contratto === "affitto" ? `${euro(prezzo)}/mese` : euro(prezzo);
export const mq = (n: number) => `${n} m²`;
export const percentuale = (n: number, decimali = 0) =>
  `${n.toLocaleString("it-IT", { maximumFractionDigits: decimali, minimumFractionDigits: decimali })}%`;
export const plurale = (n: number, uno: string, molti: string) => `${numero(n)} ${n === 1 ? uno : molti}`;
export const iniziali = (nome: string, cognome: string) => `${nome[0] ?? ""}${cognome[0] ?? ""}`.toUpperCase();
