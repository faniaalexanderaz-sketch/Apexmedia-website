import type { Centesimi } from "@/data/tipi";

/** 1250 → "12,50 €". Niente Intl: stesso risultato su server, browser e test. */
export function euro(c: Centesimi, opzioni: { segno?: boolean } = {}): string {
  const neg = c < 0;
  const a = Math.abs(Math.round(c));
  const testo = `${Math.floor(a / 100)},${String(a % 100).padStart(2, "0")} €`;
  if (neg) return `−${testo}`;
  return opzioni.segno && c > 0 ? `+${testo}` : testo;
}
