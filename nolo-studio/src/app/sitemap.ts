import type { MetadataRoute } from "next";
import { SITO } from "@/lib/sito";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/condizioni", "/privacy", "/cookie"].map((p) => ({
    url: `${SITO.url}${p}`,
    changeFrequency: p === "" ? "weekly" : "yearly",
    priority: p === "" ? 1 : 0.3,
  }));
}
