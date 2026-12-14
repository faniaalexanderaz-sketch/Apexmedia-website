import type { MetadataRoute } from "next";
import { SITO } from "@/config/site";
import { contenuti } from "@/lib/contenuti";

export const revalidate = 300;

/** /logo è una pagina interna: resta fuori dalla sitemap (ed è noindex). /prodotti c'è solo nel piano Plus. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { isPlus } = await contenuti();
  return [
    { url: `${SITO.url}/`, changeFrequency: "monthly", priority: 1 },
    ...(isPlus ? [{ url: `${SITO.url}/prodotti`, changeFrequency: "monthly" as const, priority: 0.8 }] : []),
    { url: `${SITO.url}/bagnarino`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITO.url}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
