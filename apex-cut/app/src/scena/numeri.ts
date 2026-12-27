// Numeri che salgono e grafici che crescono: funzioni pure del tempo, usate dal disegno e dai test.
// I numeri sono quelli scritti da chi fa il video: qui si decide solo come ci si arriva.
import { expoFuori, limita, rimbalzoMorbido } from "./matematica";

/** Quanto dura la salita di un numero e la crescita di una colonna (secondi). */
export const SALITA = 1.2;
export const CRESCITA = 0.7;
/** Ritardo tra una colonna e la successiva (secondi). */
export const SCALINO = 0.18;

/** Quanta parte della scena (dopo l'entrata dell'elemento) puo' prendersi un numero per arrivare: il resto serve a leggerlo fermo. */
export const PARTE_PER_SALIRE = 0.55;

/**
 * Di quanto accelerare una salita perche' finisca in tempo: un numero deve arrivare al suo valore e restarci,
 * anche in una scena corta. 1 = alla sua velocita'; 2 = al doppio. `naturale` e `resto` in secondi
 * (resto = quanto manca alla fine della scena quando l'elemento entra).
 */
export function fretta(naturale: number, resto: number): number {
  const concesso = Math.max(0.25, resto * PARTE_PER_SALIRE);
  return Math.max(1, naturale / concesso);
}

/** Quanto dura in tutto la crescita di un grafico con n colonne (secondi). */
export function durataCrescita(n: number): number {
  return CRESCITA + Math.max(0, n - 1) * SCALINO;
}

/** Un numero scritto all'italiana: punto per le migliaia, virgola per i decimali. */
export function scriviNumero(valore: number, decimali: number): string {
  const fisso = Math.abs(valore).toFixed(decimali);
  const [interi, dec] = fisso.split(".");
  const conPunti = interi!.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const zero = Number(fisso) === 0;
  return `${valore < 0 && !zero ? "-" : ""}${conPunti}${dec ? `,${dec}` : ""}`;
}

/** Valore mostrato da un contatore `tau` fotogrammi dopo la sua entrata: parte da `da`, frena e si ferma esattamente su `a`. */
export function valoreContatore(n: { da: number; a: number; decimali: number }, tau: number, fps: number): number {
  const u = limita(tau / (SALITA * fps), 0, 1);
  if (u >= 1) return n.a;
  const k = Math.pow(10, n.decimali);
  return Math.round((n.da + (n.a - n.da) * expoFuori(u)) * k) / k;
}

/** Il testo di un contatore in un dato istante. */
export function testoContatore(n: { da: number; a: number; decimali: number; prefisso: string; suffisso: string }, tau: number, fps: number): string {
  return `${n.prefisso}${scriviNumero(valoreContatore(n, tau, fps), n.decimali)}${n.suffisso}`;
}

/** Il testo piu' largo che un contatore puo' mostrare: serve a dare al cartellino una misura che non cambia. */
export function testoPiuLargo(n: { da: number; a: number; decimali: number; prefisso: string; suffisso: string }): string {
  const a = scriviNumero(n.a, n.decimali), b = scriviNumero(n.da, n.decimali);
  return `${n.prefisso}${a.length >= b.length ? a : b}${n.suffisso}`;
}

export interface NumeroNellaParola { inizio: number; fine: number; valore: number; decimali: number; migliaia: boolean }

/** Il primo numero dentro una parola ("+38%", "3 GIORNI", "1.200", "4,5"), o null se non c'e'. */
export function numeroNellaParola(testo: string): NumeroNellaParola | null {
  const m = /\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?/.exec(testo);
  if (!m) return null;
  const scritto = m[0];
  const migliaia = /\.\d{3}/.test(scritto);
  const [interi, dec] = scritto.replace(/\./g, "").split(",");
  const valore = Number(`${interi}${dec ? `.${dec}` : ""}`);
  if (!Number.isFinite(valore)) return null;
  return { inizio: m.index, fine: m.index + scritto.length, valore, decimali: dec ? dec.length : 0, migliaia };
}

/**
 * La parola con il suo numero a un certo punto della salita (u da 0 a 1). Ha sempre la stessa lunghezza della parola
 * finita: le cifre che non servono ancora sono spazi, cosi' ogni lettera resta al suo posto.
 */
export function parolaCheConta(testo: string, u: number): string {
  const n = numeroNellaParola(testo);
  if (!n || u >= 1) return testo;
  const k = Math.pow(10, n.decimali);
  const v = Math.round(n.valore * expoFuori(limita(u, 0, 1)) * k) / k;
  let scritto = scriviNumero(v, n.decimali);
  if (!n.migliaia) scritto = scritto.replace(/\./g, "");
  const largo = n.fine - n.inizio;
  if (scritto.length > largo) return testo; // non dovrebbe succedere: meglio la parola finita che una rotta
  return testo.slice(0, n.inizio) + scritto.padStart(largo, " ") + testo.slice(n.fine);
}

/** Altezza di una colonna (0 → 1) `sec` secondi dopo l'entrata del grafico: le colonne partono una dopo l'altra. */
export function crescitaColonna(indice: number, sec: number): number {
  const u = limita((sec - indice * SCALINO) / CRESCITA, 0, 1);
  return u <= 0 ? 0 : u >= 1 ? 1 : limita(rimbalzoMorbido(u, 1.5), 0, 1.08);
}

/** Proporzione (larghezza / altezza) di un grafico a colonne con n voci. */
export function proporzioneBarre(n: number): number {
  return (n * 0.85 + (n - 1) * 0.3 + 0.7) / 4.2;
}
