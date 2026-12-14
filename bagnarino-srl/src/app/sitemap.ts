import type { MetadataRoute } from "next";
import { SITO, isPlus } from "@/config/site";

/** /logo è una pagina interna: resta fuori dalla sitemap (ed è noindex) */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITO.url}/`, changeFrequency: "monthly", priority: 1 },
    ...(isPlus ? [{ url: `${SITO.url}/prodotti`, changeFrequency: "monthly" as const, priority: 0.8 }] : []),
    { url: `${SITO.url}/bagnarino`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITO.url}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
