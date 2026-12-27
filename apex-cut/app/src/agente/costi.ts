// Quanto costa l'agente: conto vero dai token usati, stima prima di un montaggio, limiti di spesa.
// Qui non c'e' nessun contenuto dei clienti: solo cifre, per mese e per progetto.
import { z } from "zod";
import type { ConfigAgente, Prezzo } from "./config";

/** I contatori che l'API restituisce a ogni risposta. */
export interface Uso {
  input_tokens: number;
  output_tokens: number;
  cache_creation_input_tokens?: number | null;
  cache_read_input_tokens?: number | null;
}

/** Costo in dollari di una risposta. */
export function costo(uso: Uso, p: Prezzo): number {
  const m = 1_000_000;
  return (uso.input_tokens * p.ingresso + uso.output_tokens * p.uscita
    + (uso.cache_creation_input_tokens ?? 0) * p.scritturaCache + (uso.cache_read_input_tokens ?? 0) * p.letturaCache) / m;
}

/** Token di un testo, a spanne: l'italiano con il lessico nuovo sta attorno a 3 caratteri per token. */
export const tokenDi = (testo: string): number => Math.ceil(testo.length / 3);

export interface Stima { minimo: number; massimo: number }

/**
 * Stima di un montaggio completo, prima di partire.
 * Ogni giro rimanda tutta la conversazione: le istruzioni fisse costano poco perche' restano in cache,
 * il resto cresce a ogni giro. In uscita: ragionamento piu' circa 220 token per scena creata.
 */
export function stima(p: Prezzo, fissi: number, richiesta: number, scene: number, fotogrammi: number): Stima {
  const giri = 3 + Math.ceil(scene / 4);
  const uscita = 1500 + scene * 220 + giri * 250;
  const perGiro = richiesta + 900 + scene * 160;
  let ingresso = 0, lettura = 0;
  for (let g = 0; g < giri; g++) { ingresso += perGiro * 0.5 + (g === 0 ? perGiro : 0); lettura += fissi + perGiro * g * 0.5; }
  const immagini = fotogrammi * 700;
  const base = ((ingresso + immagini) * p.ingresso + uscita * p.uscita + fissi * p.scritturaCache + lettura * p.letturaCache) / 1_000_000;
  return { minimo: base * 0.6, massimo: base * 1.8 };
}

const Registro = z.object({
  /** "2026-12" -> dollari spesi nel mese. */
  mesi: z.record(z.string(), z.number().min(0)),
  /** Identificativo del progetto -> dollari spesi su quel video. */
  progetti: z.record(z.string(), z.number().min(0)),
});
export type Registro = z.infer<typeof Registro>;

export const registroVuoto = (): Registro => ({ mesi: {}, progetti: {} });

export function leggiRegistro(testo: string | null): Registro {
  if (!testo) return registroVuoto();
  try { return Registro.parse(JSON.parse(testo)); } catch { return registroVuoto(); }
}

export const meseDi = (quando: Date): string => `${quando.getFullYear()}-${String(quando.getMonth() + 1).padStart(2, "0")}`;

export function aggiungi(r: Registro, mese: string, progetto: string, dollari: number): Registro {
  return {
    mesi: { ...r.mesi, [mese]: (r.mesi[mese] ?? 0) + dollari },
    progetti: { ...r.progetti, [progetto]: (r.progetti[progetto] ?? 0) + dollari },
  };
}

export interface Limiti { perVideo: number; perMese: number }

/** Se un limite e' gia' raggiunto (o lo sarebbe con la spesa prevista) dice quale, in parole semplici. */
export function limiteRaggiunto(r: Registro, mese: string, progetto: string, limiti: Limiti, prevista = 0): string | null {
  const video = r.progetti[progetto] ?? 0, delMese = r.mesi[mese] ?? 0;
  if (limiti.perVideo > 0 && video + prevista >= limiti.perVideo) {
    return `Su questo video l'agente ha già speso ${dollari(video)} e il limite che hai messo è ${dollari(limiti.perVideo)}.`;
  }
  if (limiti.perMese > 0 && delMese + prevista >= limiti.perMese) {
    return `Questo mese l'agente ha già speso ${dollari(delMese)} e il limite che hai messo è ${dollari(limiti.perMese)}.`;
  }
  return null;
}

export function dollari(n: number): string {
  return `${n < 0.1 ? n.toFixed(3) : n.toFixed(2)} $`.replace(".", ",");
}

export function prezzoDi(config: ConfigAgente, modello: string): Prezzo {
  const p = config.prezzi[modello];
  if (!p) throw new Error(`Manca il prezzo del modello ${modello}.`);
  return p;
}
