import type { MetadataRoute } from "next";

const URL_SITO = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tondo-pizza.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/componi", "/fedelta"].map((p) => ({ url: `${URL_SITO}${p}`, changeFrequency: "weekly", priority: p ? 0.8 : 1 }));
}
