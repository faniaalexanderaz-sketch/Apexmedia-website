import type { MetadataRoute } from "next";
import { SITO } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/logo", "/anteprima/"] },
    sitemap: `${SITO.url}/sitemap.xml`,
  };
}
