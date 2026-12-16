import manifesto from "./manifesto.json";

type Voce = [number, number, string];
const M = manifesto as unknown as Record<string, Voce>;

export type Foto = { src: string; width: number; height: number; blurDataURL: string };

/** Foto dal manifesto generato da scripts/preset.py. `nome` senza estensione, es. "capi/cappotto-marengo-fronte". */
export function foto(nome: string): Foto {
  const v = M[nome] ?? [1200, 1600, ""];
  return { src: `/img/${nome}.webp`, width: v[0], height: v[1], blurDataURL: v[2] };
}

export const VISTE = ["profilo", "fronte", "spalle"] as const;
export type Vista = (typeof VISTE)[number];
export const NOME_VISTA: Record<Vista, string> = { profilo: "Profilo", fronte: "Davanti", spalle: "Spalle" };

export const fotoCapo = (slug: string, v: Vista) => foto(`capi/${slug}-${v}`);
