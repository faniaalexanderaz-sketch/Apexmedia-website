import { SITO } from "@/config/site";
import type { Contenuti } from "@/lib/contenuti";
import { categorieDa, type ProdottoSito } from "./daContenuti";

/** Elenco dei prodotti per Google (ItemList). Il prezzo entra solo se c'è ed è visibile. */
export function elencoProdotti(c: Contenuti, prodotti: ProdottoSito[]) {
  const categorie = categorieDa(c);
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Prodotti Olivetti da ${SITO.nome}, ${c.comune.citta}`,
    numberOfItems: prodotti.length,
    itemListElement: prodotti.map((p, i) => {
      const prezzo = p.prezzoSito?.mostra ? (p.prezzoSito.offerta ?? p.prezzoSito.prezzo) : null;
      return {
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Product",
          name: `Olivetti ${p.nome}`,
          description: p.perChi,
          category: categorie.find((x) => x.id === p.categoria)?.filtro,
          brand: { "@type": "Brand", name: "Olivetti" },
          image: /^https?:/.test(p.foto) ? p.foto : `${SITO.url}${p.foto}`,
          url: `${SITO.url}/prodotti?categoria=${p.categoria}`,
          ...(prezzo ? { offers: { "@type": "Offer", price: prezzo, priceCurrency: "EUR", seller: { "@id": `${SITO.url}/#azienda` } } } : {}),
        },
      };
    }),
  };
}
