// I loghi di un cliente: solo file ufficiali caricati da Alex (SVG o PNG), ognuno con il motivo per cui si puo' usare.
// L'app non disegna, non ricostruisce e non genera mai un logo: lo mostra com'e', su un cartellino.
import { z } from "zod";

export const Logo = z.object({
  id: z.string().regex(/^l[0-9a-f]{10}$/),
  nome: z.string().trim().min(1).max(80),
  /** Nome del file nella cartella dei loghi dell'app: mai un percorso. */
  file: z.string().regex(/^l[0-9a-f]{10}\.(svg|png)$/),
  /** Perche' possiamo usarlo: cliente, partner certificato, prodotto venduto. Vuoto = avviso prima di esportare. */
  motivo: z.string().trim().max(200),
  larghezza: z.number().positive().max(100000),
  altezza: z.number().positive().max(100000),
});
export type Logo = z.infer<typeof Logo>;

/** Quello che l'agente sa di un logo, piu' dove sta il file. */
export interface LogoInfo extends Logo { percorso: string }

/** Larghezza e altezza di un SVG lette da width/height o dal viewBox. null se il file non le dichiara. */
export function misuraSvg(testo: string): { larghezza: number; altezza: number } | null {
  const apertura = /<svg\b[^>]*>/i.exec(testo)?.[0];
  if (!apertura) return null;
  const attributo = (nome: string): string | null => new RegExp(`\\s${nome}\\s*=\\s*["']([^"']+)["']`, "i").exec(apertura)?.[1] ?? null;
  const numero = (v: string | null): number | null => {
    const m = v ? /^\s*([0-9]*\.?[0-9]+)\s*(px)?\s*$/i.exec(v) : null; // solo numeri puri o px: percentuali ed em non dicono una misura
    const n = m ? Number(m[1]) : NaN;
    return Number.isFinite(n) && n > 0 ? n : null;
  };
  const l = numero(attributo("width")), a = numero(attributo("height"));
  if (l && a) return { larghezza: l, altezza: a };
  const vb = attributo("viewBox")?.trim().split(/[\s,]+/).map(Number);
  if (vb && vb.length === 4 && vb.every(Number.isFinite) && vb[2]! > 0 && vb[3]! > 0) {
    // con una sola misura dichiarata l'altra segue le proporzioni del viewBox
    if (l) return { larghezza: l, altezza: (l * vb[3]!) / vb[2]! };
    if (a) return { larghezza: (a * vb[2]!) / vb[3]!, altezza: a };
    return { larghezza: vb[2]!, altezza: vb[3]! };
  }
  return null;
}
