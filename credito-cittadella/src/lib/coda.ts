import { servizioCoda, type IdServizioCoda } from "@data/servizi";
import { hash } from "./slot";

/**
 * Coda simulata e deterministica: dato il seme del giorno e i millisecondi passati
 * dall'apertura, chiunque ricarichi la pagina vede gli stessi numeri.
 * Il tabellone chiama il prossimo ogni 20–40 secondi (simulazione accelerata).
 */
export const PASSO_MIN = 20_000;
export const PASSO_MAX = 40_000;

export const intervallo = (s: IdServizioCoda, seme: string, k: number) =>
  PASSO_MIN + Math.floor(hash(`${seme}|${s}|${k}`) * (PASSO_MAX - PASSO_MIN + 1));

/** Quanti numeri sono stati chiamati e fra quanti ms arriva il prossimo. */
export function chiamati(s: IdServizioCoda, seme: string, ms: number): { n: number; prossimoTra: number } {
  let t = 0;
  let n = 0;
  for (;;) {
    const passo = intervallo(s, seme, n);
    if (t + passo > ms) return { n, prossimoTra: t + passo - ms };
    t += passo;
    n++;
  }
}

/** Persone in attesa (oltre a chi è allo sportello). */
export function inAttesa(s: IdServizioCoda, seme: string, n: number) {
  const [min, max] = servizioCoda(s).attesa;
  return min + Math.floor(hash(`${seme}|${s}|attesa|${Math.floor(n / 4)}`) * (max - min + 1));
}

export type Tabellone = { servizio: IdServizioCoda; ultimo: number; sportello: number; inAttesa: number; minuti: number; prossimoTra: number };

export function tabellone(s: IdServizioCoda, seme: string, ms: number): Tabellone {
  const { n, prossimoTra } = chiamati(s, seme, ms);
  const sv = servizioCoda(s);
  const attesa = inAttesa(s, seme, n);
  return {
    servizio: s,
    ultimo: n,
    sportello: sv.sportelli[Math.max(0, n - 1) % sv.sportelli.length],
    inAttesa: attesa,
    minuti: stimaMinuti(s, attesa),
    prossimoTra,
  };
}

export const stimaMinuti = (s: IdServizioCoda, davanti: number) => {
  const sv = servizioCoda(s);
  return davanti <= 0 ? 0 : Math.max(1, Math.ceil((davanti * sv.minutiMedi) / sv.sportelli.length));
};

/** Il numero che riceve chi lo prende adesso: dopo tutti quelli in attesa. */
export function prendiNumero(s: IdServizioCoda, seme: string, ms: number) {
  const { n } = chiamati(s, seme, ms);
  return n + inAttesa(s, seme, n) + 1;
}

export type Fase = "attesa" | "quasi" | "chiamato" | "passato";
export type StatoTicket = { fase: Fase; davanti: number; minuti: number; sportello: number; ultimo: number; prossimoTra: number };

export function statoTicket(s: IdServizioCoda, numero: number, seme: string, ms: number): StatoTicket {
  const t = tabellone(s, seme, ms);
  const davanti = Math.max(0, numero - t.ultimo - 1);
  let fase: Fase = "attesa";
  if (t.ultimo >= numero + 3) fase = "passato";
  else if (t.ultimo >= numero) fase = "chiamato";
  else if (davanti <= 2) fase = "quasi";
  const sv = servizioCoda(s);
  return {
    fase,
    davanti,
    minuti: stimaMinuti(s, davanti),
    sportello: sv.sportelli[(numero - 1) % sv.sportelli.length],
    ultimo: t.ultimo,
    prossimoTra: t.prossimoTra,
  };
}

export const etichetta = (s: IdServizioCoda, n: number) => `${servizioCoda(s).lettera}-${String(n % 1000).padStart(3, "0")}`;
