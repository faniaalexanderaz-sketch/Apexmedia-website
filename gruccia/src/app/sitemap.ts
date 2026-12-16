import type { MetadataRoute } from "next";
import { COLLEZIONE } from "@data/collezione";
import { MAISON } from "@data/maison";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: MAISON.sito, priority: 1 },
    { url: `${MAISON.sito}/su-appuntamento`, priority: 0.7 },
    ...COLLEZIONE.map((c) => ({ url: `${MAISON.sito}/capi/${c.slug}`, priority: 0.8 })),
  ];
}
