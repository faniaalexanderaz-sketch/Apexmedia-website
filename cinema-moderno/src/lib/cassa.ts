// Biglietti e tessere della demo: restano solo in questo browser (localStorage).
export type Biglietto = {
  codice: string;
  proiezione: string; // id proiezione
  film: string;
  inizio: number;
  ora: string;
  data: string; // iso
  posti: { id: string; tariffa: "intero" | "ridotto" | "cineforum" | "dieci"; prezzo: number }[];
  totale: number;
  nome: string;
  pagamento: "simulato" | "cassa";
  creato: number;
};

export type Tessera = { codice: string; tipo: "socio" | "dieci"; nome: string; cognome?: string; creato: number; ingressi?: number };

const KB = "cinema-moderno-biglietti";
const KT = "cinema-moderno-tessere";

function leggi<T>(k: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(k) || "[]") as T[];
  } catch {
    return [];
  }
}
function scrivi<T>(k: string, v: T[]) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
  window.dispatchEvent(new Event("cassa"));
}

export const biglietti = () => leggi<Biglietto>(KB);
export const tessere = () => leggi<Tessera>(KT);
export const salvaBiglietto = (b: Biglietto) => scrivi(KB, [b, ...biglietti()].slice(0, 30));
export const salvaTessera = (t: Tessera) => scrivi(KT, [t, ...tessere()].slice(0, 10));

/** Posti presi da questo browser per una proiezione (così la pianta li mostra occupati). */
export const postiMiei = (proiezione: string) => new Set(biglietti().filter((b) => b.proiezione === proiezione).flatMap((b) => b.posti.map((p) => p.id)));

export function nuovoCodice(prefisso: string) {
  const alfabeto = "ACDEFGHJKLMNPQRTUVWXY3479";
  let s = "";
  const r = crypto.getRandomValues(new Uint32Array(6));
  for (const n of r) s += alfabeto[n % alfabeto.length];
  return `${prefisso}-${s.slice(0, 3)}${s.slice(3)}`;
}
