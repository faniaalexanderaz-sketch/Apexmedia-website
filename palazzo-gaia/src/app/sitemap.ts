import type { MetadataRoute } from "next";
import { CAMERE } from "@data/camere";
import { PALAZZO } from "@data/palazzo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: PALAZZO.url, changeFrequency: "monthly", priority: 1 },
    { url: `${PALAZZO.url}/prenota`, changeFrequency: "weekly", priority: 0.9 },
    ...CAMERE.map((c) => ({ url: `${PALAZZO.url}/camere/${c.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
