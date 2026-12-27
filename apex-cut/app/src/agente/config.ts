// Modelli e prezzi dell'agente: stanno in un file a parte (risorse/agente/modelli.json), mai nel codice.
import { z } from "zod";

const Prezzo = z.object({
  /** Dollari per milione di token. */
  ingresso: z.number().min(0), uscita: z.number().min(0), scritturaCache: z.number().min(0), letturaCache: z.number().min(0),
});
export type Prezzo = z.infer<typeof Prezzo>;

const Ruolo = z.object({
  modello: z.string().min(1).max(80),
  sforzo: z.enum(["low", "medium", "high", "xhigh", "max"]),
  maxToken: z.int().min(1000).max(128000),
});

export const ConfigAgente = z.object({
  fonte: z.string().max(300),
  /** Data in cui i prezzi sono stati controllati sulla pagina ufficiale. */
  verificato: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  ruoli: z.object({ regia: Ruolo, rapido: Ruolo }),
  prezzi: z.record(z.string(), Prezzo),
  /** Limiti di spesa di partenza, in dollari. Quelli scelti nelle Impostazioni vincono su questi. */
  limiti: z.object({ perVideo: z.number().min(0), perMese: z.number().min(0) }),
}).refine((c) => c.prezzi[c.ruoli.regia.modello] && c.prezzi[c.ruoli.rapido.modello], "Manca il prezzo di un modello usato.");
export type ConfigAgente = z.infer<typeof ConfigAgente>;
export type RuoloModello = keyof ConfigAgente["ruoli"];

export function leggiConfig(testo: string): ConfigAgente {
  return ConfigAgente.parse(JSON.parse(testo));
}
