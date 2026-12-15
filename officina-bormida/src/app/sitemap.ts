import type { MetadataRoute } from "next";
import { OFFICINA } from "@/data/officina";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/preventivo", "/prenota"].map((p) => ({ url: `${OFFICINA.sito}${p}`, changeFrequency: "monthly", priority: p ? 0.8 : 1 }));
}
