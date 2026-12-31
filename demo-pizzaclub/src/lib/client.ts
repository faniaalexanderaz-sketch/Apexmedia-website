"use client";
/* Chiamate dal browser. Se la rete cade si riprova da soli con gli stessi dati: ogni scrittura porta una chiave
   o un valore finale, quindi un invio ripetuto non conta due volte. */
export class ErroreApi extends Error {
  constructor(public stato: number, messaggio: string, public campi?: Record<string, string>) {
    super(messaggio);
  }
  get rete() {
    return this.stato === 0;
  }
}
const aspetta = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function chiedi<T>(via: string, opz: { metodo?: string; corpo?: unknown; segnale?: AbortSignal; tentativi?: number } = {}): Promise<T> {
  const { metodo = "GET", corpo, segnale, tentativi = metodo === "GET" ? 1 : 3 } = opz;
  for (let k = 0; ; k++) {
    const tempo = AbortSignal.timeout(12000);
    try {
      const r = await fetch(via, {
        method: metodo, cache: "no-store", signal: segnale ? AbortSignal.any([segnale, tempo]) : tempo,
        headers: corpo === undefined ? undefined : { "Content-Type": "application/json" }, body: corpo === undefined ? undefined : JSON.stringify(corpo),
      });
      if (r.ok) return (await r.json()) as T; // una risposta tronca vale come rete caduta
      const d = await r.json().catch(() => ({}));
      if (r.status >= 500 && k + 1 < tentativi) throw new TypeError("riprova");
      throw new ErroreApi(r.status, d.errore ?? "Qualcosa non ha funzionato. Riprova tra poco.", d.campi);
    } catch (e) {
      if (e instanceof ErroreApi) throw e;
      if (segnale?.aborted) throw e;
      if (k + 1 >= tentativi) throw new ErroreApi(0, "La connessione è caduta. I tuoi dati sono ancora qui: riprova.");
      await aspetta(700 * 2 ** k);
    }
  }
}
export function nuovaChiave(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

const MASCHILI = new Set(["andrea", "luca", "nicola", "mattia", "elia", "gianluca", "enea", "battista", "tobia", "gianmaria", "zaccaria", "geremia", "isaia"]);
const FEMMINILI = new Set(["alice", "irene", "beatrice", "agnese", "adele", "matilde", "noemi", "ester", "miriam", "carmen", "ines", "rachele", "michelle", "nicole", "denise", "rosy", "giuly", "mary", "cloe", "zoe", "dafne", "ingrid", "sharon", "karen", "jennifer", "vanessa", "consuelo", "maribel", "isabel", "asia", "celeste", "penelope", "jasmine", "yasmine", "elisabeth", "ivonne"]);
/** "Matteo è appena entrato", "Giulia è appena entrata" */
export function appenaEntrato(nome: string): string {
  const n = nome.trim().toLowerCase();
  const f = FEMMINILI.has(n) || (n.endsWith("a") && !MASCHILI.has(n));
  return `${nome} è appena entrat${f ? "a" : "o"}`;
}
