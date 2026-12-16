import { COLLEZIONE, type Capo } from "@data/collezione";
import { ATELIER, BOUTIQUE, STORIA } from "@data/maison";

/** Ogni passo dello scroll cambia ciò che le tre ante riflettono. Ordine delle ante: sinistra, centro, destra. */
export type Lastra = { img: string; alt: string };
export type Passo =
  | { tipo: "capo"; capo: Capo; lastre: [Lastra, Lastra, Lastra]; id: string }
  | { tipo: "atelier" | "appuntamento" | "maison"; lastre: [Lastra, Lastra, Lastra]; id: string };

export const CAPITOLI = {
  collezione: { titolo: "La collezione", passo: 0 },
  atelier: { titolo: "L'atelier", passo: COLLEZIONE.length },
  appuntamento: { titolo: "Su appuntamento", passo: COLLEZIONE.length + 1 },
  maison: { titolo: "Maison", passo: COLLEZIONE.length + 2 },
} as const;
export type IdCapitolo = keyof typeof CAPITOLI;

export const PASSI: Passo[] = [
  ...COLLEZIONE.map((capo) => ({
    tipo: "capo" as const,
    capo,
    id: capo.slug,
    lastre: [
      { img: `capi/${capo.slug}-profilo`, alt: `${capo.nome}, di profilo: ${capo.soggetto}` },
      { img: `capi/${capo.slug}-fronte`, alt: `${capo.nome}, davanti: ${capo.soggetto}` },
      { img: `capi/${capo.slug}-spalle`, alt: `${capo.nome}, di spalle` },
    ] as [Lastra, Lastra, Lastra],
  })),
  { tipo: "atelier", id: "atelier", lastre: ATELIER.map((a) => ({ img: `foto/${a.img}`, alt: a.alt })) as [Lastra, Lastra, Lastra] },
  {
    tipo: "appuntamento",
    id: "appuntamento",
    lastre: [
      { img: `foto/${BOUTIQUE.sinistra.img}`, alt: BOUTIQUE.sinistra.alt },
      { img: `foto/${BOUTIQUE.centro.img}`, alt: BOUTIQUE.centro.alt },
      { img: `foto/${BOUTIQUE.destra.img}`, alt: BOUTIQUE.destra.alt },
    ],
  },
  { tipo: "maison", id: "maison", lastre: STORIA.map((s) => ({ img: `foto/${s.img}`, alt: `${s.anno}: ${s.titolo}` })) as [Lastra, Lastra, Lastra] },
];

/** Da un hash (#atelier, #cappotto-marengo, #collezione) all'indice del passo. */
export function passoDaHash(h: string): number {
  const id = h.replace(/^#/, "");
  if (!id) return 0;
  if (id in CAPITOLI) return CAPITOLI[id as IdCapitolo].passo;
  const i = PASSI.findIndex((p) => p.id === id);
  return i < 0 ? 0 : i;
}

export function capitoloDi(passo: number): IdCapitolo | null {
  for (const [k, v] of Object.entries(CAPITOLI)) if (v.passo === passo) return k as IdCapitolo;
  return null;
}
