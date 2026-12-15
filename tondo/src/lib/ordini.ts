import type { Centesimi } from "@/data/tipi";
import type { Zona } from "@/data/zone";
import type { Modalita, Riga, Totali } from "./carrello";

export interface Ordine {
  id: string;
  creato: number;
  righe: Riga[];
  modalita: Modalita;
  zona?: Zona["id"];
  quartiere?: string;
  cliente: { nome: string; telefono: string; indirizzo?: string; citofono?: string };
  orario: { tipo: "asap" | "fascia"; etichetta: string; giorno: string };
  pagamento: "contanti" | "carta";
  totali: Totali;
  codice?: string;
  timbri: number;
  /** Secondi aggiunti a mano con "Avanza (demo)". */
  spinta: number;
  tempoStimato: [number, number];
}

export const FASI_CONSEGNA = ["Ricevuto", "Impasto steso", "In forno", "In consegna", "Consegnato"] as const;
export const FASI_ASPORTO = ["Ricevuto", "Impasto steso", "In forno", "Pronto al ritiro", "Ritirato"] as const;

/** Secondi dall'ordine in cui inizia ogni fase (demo: tutto in un minuto). */
export const SOGLIE_FASI = [0, 10, 22, 38, 60];

export function fasi(m: Modalita): readonly string[] {
  return m === "consegna" ? FASI_CONSEGNA : FASI_ASPORTO;
}

export function secondiTrascorsi(o: Pick<Ordine, "creato" | "spinta">, adesso: number): number {
  return Math.max(0, (adesso - o.creato) / 1000 + o.spinta);
}

export function faseAttuale(o: Pick<Ordine, "creato" | "spinta">, adesso: number): number {
  const s = secondiTrascorsi(o, adesso);
  let f = 0;
  for (let i = 0; i < SOGLIE_FASI.length; i++) if (s >= SOGLIE_FASI[i]) f = i;
  return f;
}

/** Avanzamento 0–1 lungo la linea del tracking (per il cartone che si muove). */
export function avanzamento(o: Pick<Ordine, "creato" | "spinta">, adesso: number): number {
  return Math.min(1, secondiTrascorsi(o, adesso) / SOGLIE_FASI[SOGLIE_FASI.length - 1]);
}

/** Quanti secondi aggiungere per saltare alla fase successiva. */
export function spintaPerProssimaFase(o: Pick<Ordine, "creato" | "spinta">, adesso: number): number {
  const f = faseAttuale(o, adesso);
  if (f >= SOGLIE_FASI.length - 1) return 0;
  return SOGLIE_FASI[f + 1] - secondiTrascorsi(o, adesso) + 0.01;
}

export function numeroOrdine(rand: () => number = Math.random): string {
  return `T-${String(1000 + Math.floor(rand() * 9000))}`;
}

export function totaleOrdine(o: Ordine): Centesimi {
  return o.totali.totale;
}
