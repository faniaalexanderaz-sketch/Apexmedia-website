import type { MetadataRoute } from "next";
import { SITO } from "@/lib/sito";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/area", "/admin", "/accedi", "/api", "/grazie"] },
    sitemap: `${SITO.url}/sitemap.xml`,
  };
}
