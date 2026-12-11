import type { Prodotto, Variante } from "./catalog/types";

export type StatoId =
  | "disponibile"
  | "ultimi"
  | "prenotazione"
  | "stagione"
  | "fuori-stagione"
  | "allocazione"
  | "esaurito"
  | "su-richiesta";

export interface Stato {
  id: StatoId;
  label: string;
  /** Si può mettere nel carrello */
  ordinabile: boolean;
}

const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

export function inStagione(stagione: { da: number; a: number } | undefined, oggi = new Date()): boolean {
  if (!stagione) return true;
  const m = oggi.getMonth() + 1;
  return stagione.da <= stagione.a ? m >= stagione.da && m <= stagione.a : m >= stagione.da || m <= stagione.a;
}

export function testoStagione(stagione: { da: number; a: number }): string {
  return `da ${MESI[stagione.da - 1]} a ${MESI[stagione.a - 1]}`;
}

/** Stato reale: deriva solo da stock, stagione e modalità di vendita. Nessuna scarsità inventata. */
export function statoProdotto(p: Pick<Prodotto, "tipo" | "modalita" | "stagione" | "varianti">, variante?: Variante, oggi = new Date()): Stato {
  if (p.tipo === "servizio") return { id: "su-richiesta", label: "Su richiesta", ordinabile: false };
  const stock = variante ? variante.stock : p.varianti.reduce((s, x) => s + x.stock, 0);
  const stagioneOk = inStagione(p.stagione, oggi);
  if (p.stagione && !stagioneOk) return { id: "fuori-stagione", label: "Fuori stagione", ordinabile: false };
  if (p.modalita === "concierge") return { id: "allocazione", label: "Su allocazione", ordinabile: false };
  if (stock <= 0) return { id: "esaurito", label: "Esaurito", ordinabile: false };
  if (stock <= 3) return { id: "ultimi", label: "Ultimi pezzi", ordinabile: true };
  if (p.modalita === "prenotazione") return { id: "prenotazione", label: "Su prenotazione", ordinabile: true };
  if (p.stagione) return { id: "stagione", label: "Di stagione", ordinabile: true };
  return { id: "disponibile", label: "Disponibile", ordinabile: true };
}
