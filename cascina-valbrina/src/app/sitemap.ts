import type { MetadataRoute } from "next";
import { CANTINA } from "@data/cantina";
import { VINI } from "@data/vini";

export default function sitemap(): MetadataRoute.Sitemap {
  const pagine = ["", "/shop", "/visita", "/wine-club", ...VINI.map((v) => `/vini/${v.slug}`)];
  return pagine.map((p) => ({ url: `${CANTINA.url}${p}`, changeFrequency: "monthly", priority: p === "" ? 1 : 0.7 }));
}
