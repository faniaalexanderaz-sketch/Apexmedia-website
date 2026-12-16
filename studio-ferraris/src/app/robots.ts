import type { MetadataRoute } from "next";
import { STUDIO } from "@data/studio";

export default function robots(): MetadataRoute.Robots {
  // Studio inventato: niente indicizzazione, salvo INDICIZZA=1.
  if (process.env.INDICIZZA !== "1") return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${STUDIO.url}/sitemap.xml` };
}
