/**
 * Foto ritagliate (sfondo trasparente, ombra già nel file) in `public/img/ritagli/`.
 * Solo le pizze fotografate davvero: le altre nel listino restano senza foto.
 * Prompt e origine in `CREDITS.md`.
 */
export interface Foto {
  src: string;
  /** Versione piccola per listino e carrello. */
  piccola: string;
  w: number;
  h: number;
}

const R = "/img/ritagli";

const PIZZE: Record<string, Foto> = {
  tardiva: { src: `${R}/tardiva.webp`, piccola: `${R}/tardiva-s.webp`, w: 1320, h: 1319 },
  nebbia: { src: `${R}/nebbia.webp`, piccola: `${R}/nebbia-s.webp`, w: 1320, h: 1313 },
  rapa: { src: `${R}/rapa.webp`, piccola: `${R}/rapa-s.webp`, w: 1316, h: 1320 },
  margherita: { src: `${R}/margherita.webp`, piccola: `${R}/margherita-s.webp`, w: 1320, h: 1320 },
};

/** Le pizze dell'apertura, nell'ordine in cui si sfogliano (id di `menu.ts`). */
export const FOTO_APERTURA = ["tardiva", "nebbia", "rapa", "margherita"] as const;

export function fotoPizza(voceId: string | undefined): Foto | undefined {
  return voceId ? PIZZE[voceId] : undefined;
}

export const CARTONE_CHIUSO = { src: `${R}/cartone-chiuso.webp`, piccola: `${R}/cartone-chiuso-s.webp`, w: 1386, h: 1400 };
export const CARTONE_APERTO = { src: `${R}/cartone-aperto.webp`, w: 1400, h: 1312 };
