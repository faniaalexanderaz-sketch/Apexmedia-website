import type { MetadataRoute } from "next";
import { SITO } from "@/lib/sito";

export default function sitemap(): MetadataRoute.Sitemap {
  const pagine = ["", "/portfolio", "/stili", "/prezzi", "/prova", "/termini", "/privacy", "/cookie"];
  return pagine.map((p) => ({
    url: `${SITO.url}${p}`,
    changeFrequency: p === "" || p === "/prezzi" ? "weekly" : "monthly",
    priority: p === "" ? 1 : p === "/prezzi" || p === "/prova" ? 0.9 : p === "/stili" || p === "/portfolio" ? 0.8 : 0.3,
  }));
}
