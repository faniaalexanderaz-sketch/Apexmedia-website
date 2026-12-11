// Versione leggera del prodotto da passare ai componenti client (card, carrello, filtri).
import type { CategoriaId, Conservazione, Occasione, Prodotto, Variante, ConFoto } from "./types";
import { statoProdotto, type Stato } from "../stato";

export interface ProdottoCard {
  slug: string;
  categoria: CategoriaId;
  nome: string;
  sottotitolo: string;
  produttore?: string;
  origine: string;
  specie?: string;
  stagionaturaMesi?: number;
  conservazione: Conservazione;
  occasioni: Occasione[];
  varianti: Variante[];
  tipo?: Prodotto["tipo"];
  modalita?: Prodotto["modalita"];
  preavvisoGiorni?: number;
  prezzoDa?: number;
  visual: ConFoto;
  immagine?: { url: string; alt: string; width: number; height: number };
  stato: Stato;
}

export function toCard(p: Prodotto, oggi = new Date()): ProdottoCard {
  return {
    slug: p.slug,
    categoria: p.categoria,
    nome: p.nome,
    sottotitolo: p.sottotitolo,
    produttore: p.produttore,
    origine: p.origine,
    specie: p.specie,
    stagionaturaMesi: p.stagionaturaMesi,
    conservazione: p.conservazione,
    occasioni: p.occasioni,
    varianti: p.varianti,
    tipo: p.tipo,
    modalita: p.modalita,
    preavvisoGiorni: p.preavvisoGiorni,
    prezzoDa: p.prezzoDa,
    visual: p.visual,
    immagine: p.immagini?.[0],
    stato: statoProdotto(p, undefined, oggi),
  };
}

/** Variante mostrata in card: la prima ordinabile (il formato d'ingresso) */
export function varianteIngresso(p: Pick<ProdottoCard, "varianti">): Variante {
  return p.varianti.find((v) => v.stock > 0) ?? p.varianti[0];
}
