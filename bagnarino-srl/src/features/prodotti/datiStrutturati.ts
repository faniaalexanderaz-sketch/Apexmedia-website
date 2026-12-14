import { SITO } from "@/config/site";
import { CATEGORIE, type Prodotto } from "./data";

/** Elenco dei prodotti per Google (ItemList). Il prezzo entra solo se c'è. */
export function elencoProdotti(prodotti: Prodotto[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Prodotti Olivetti da Bagnarino S.r.l., Alessandria",
    numberOfItems: prodotti.length,
    itemListElement: prodotti.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Product",
        name: `Olivetti ${p.nome}`,
        description: p.perChi,
        category: CATEGORIE.find((c) => c.id === p.categoria)?.filtro,
        brand: { "@type": "Brand", name: "Olivetti" },
        image: `${SITO.url}${p.foto}`,
        url: `${SITO.url}/prodotti?categoria=${p.categoria}`,
        ...(p.prezzo ? { offers: { "@type": "Offer", price: p.prezzo, priceCurrency: "EUR", seller: { "@id": `${SITO.url}/#azienda` } } } : {}),
      },
    })),
  };
}
