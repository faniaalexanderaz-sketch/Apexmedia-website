import "server-only";
import { cache } from "react";
import { CATEGORIE, PRODOTTI } from "./data";
import type { CategoriaId, Conservazione, Prodotto } from "./types";
import { prodottiShopify } from "../shopify";

export { CATEGORIE, OCCASIONI } from "./data";

const CONSERVAZIONI: Conservazione[] = ["ambiente", "refrigerato", "surgelato"];

/** Catalogo completo: contenuti locali + prezzi, varianti, stock e foto da Shopify se collegato. */
export const getCatalogo = cache(async (): Promise<Prodotto[]> => {
  const shop = await prodottiShopify();
  if (!shop) return PRODOTTI;
  return PRODOTTI.map((p) => {
    const s = shop.get(p.slug);
    if (!s) return p;
    const cons = CONSERVAZIONI.find((c) => c === s.conservazione);
    return {
      ...p,
      conservazione: cons ?? p.conservazione,
      origine: s.origine ?? p.origine,
      tracciabilita: { ...p.tracciabilita, cites: s.cites ?? p.tracciabilita.cites },
      immagini: s.images.map((i) => ({ url: i.url, alt: i.altText ?? p.nome, width: i.width, height: i.height })),
      varianti: s.variants.map((x, i) => ({
        id: `${p.slug}-${i}`,
        label: x.title === "Default Title" ? (p.varianti[0]?.label ?? "Pezzo unico") : x.title,
        grammi: x.grams ?? p.varianti[i]?.grammi ?? 0,
        prezzo: x.price,
        stock: x.quantityAvailable ?? (x.availableForSale ? 10 : 0),
        shopifyId: x.id,
      })),
    };
  });
});

export async function getProdotto(slug: string) {
  return (await getCatalogo()).find((p) => p.slug === slug);
}

export async function getProdottiCategoria(id: CategoriaId) {
  return (await getCatalogo()).filter((p) => p.categoria === id);
}

export function getCategoria(id: string) {
  return CATEGORIE.find((c) => c.id === id);
}

export async function getProdotti(slugs: string[] = []) {
  const tutti = await getCatalogo();
  return slugs.map((s) => tutti.find((p) => p.slug === s)).filter((p): p is Prodotto => Boolean(p));
}

export { urlProdotto } from "../url";
