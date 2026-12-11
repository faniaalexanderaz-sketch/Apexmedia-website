import type { MetadataRoute } from "next";
import { CATEGORIE, getCatalogo } from "@/lib/catalog";
import { GUIDE } from "@/lib/guide";
import { SITO } from "@/lib/site";
import { urlProdotto } from "@/lib/url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const ora = new Date();
  const statiche = ["", "/boutique", "/riserva", "/regali-aziendali", "/la-maison", "/provenienza", "/spedizioni", "/contatti", "/guide", "/legale/termini", "/legale/recesso", "/legale/privacy", "/legale/cookie"];
  return [
    ...statiche.map((u) => ({ url: `${SITO.url}${u}`, lastModified: ora, priority: u === "" ? 1 : 0.6 })),
    ...CATEGORIE.map((c) => ({ url: `${SITO.url}/boutique/${c.id}`, lastModified: ora, priority: 0.8 })),
    ...(await getCatalogo()).map((p) => ({ url: `${SITO.url}${urlProdotto(p)}`, lastModified: ora, priority: 0.7 })),
    ...GUIDE.map((g) => ({ url: `${SITO.url}/guide/${g.slug}`, lastModified: ora, priority: 0.6 })),
  ];
}
