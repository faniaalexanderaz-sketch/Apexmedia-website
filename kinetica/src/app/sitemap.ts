import type { MetadataRoute } from "next";

const URL_SITO = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kinetica-demo.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: URL_SITO, changeFrequency: "weekly", priority: 1 }];
}
