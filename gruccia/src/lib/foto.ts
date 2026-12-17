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

/** srcset diretto da /_next/image, per le <img> che non passano da next/image. */
export function srcset(src: string, w: number) {
  return [640, 1280, 1920]
    .filter((x) => x <= w + 1)
    .map((x) => `/_next/image?url=${encodeURIComponent(src)}&w=${x}&q=80 ${x}w`)
    .join(", ");
}
