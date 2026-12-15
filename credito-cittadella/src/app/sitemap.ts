import type { MetadataRoute } from "next";

const URL_SITO = process.env.NEXT_PUBLIC_SITE_URL ?? "https://credito-cittadella.vercel.app";

/** L'area clienti demo resta fuori dalla sitemap. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/prenota", "/ticket", "/mutuo", "/prestiti", "/conti", "/conti/under-35", "/carte", "/carte/platinum", "/risparmio", "/agevolazioni", "/filiale", "/servizi", "/contatti", "/note-legali"].map((p) => ({
    url: `${URL_SITO}${p}`,
    changeFrequency: "monthly",
    priority: p === "" ? 1 : 0.7,
  }));
}
