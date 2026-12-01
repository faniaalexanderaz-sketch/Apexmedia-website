import type { MetadataRoute } from "next";
import { SITO } from "@/lib/sito";

export default function sitemap(): MetadataRoute.Sitemap {
  const pagine = ["", "/stili", "/prezzi", "/prova", "/termini", "/privacy", "/cookie"];
  return pagine.map((p) => ({
    url: `${SITO.url}${p}`,
    changeFrequency: p === "" || p === "/prezzi" ? "weekly" : "monthly",
    priority: p === "" ? 1 : p === "/prezzi" || p === "/prova" ? 0.9 : p === "/stili" ? 0.8 : 0.3,
  }));
}
