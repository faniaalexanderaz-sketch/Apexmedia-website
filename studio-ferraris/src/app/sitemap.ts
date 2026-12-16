import type { MetadataRoute } from "next";
import { STUDIO } from "@data/studio";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/prima-consulenza", "/quanto-costa", "/informativa"].map((p) => ({ url: `${STUDIO.url}${p}`, changeFrequency: "monthly" }));
}
