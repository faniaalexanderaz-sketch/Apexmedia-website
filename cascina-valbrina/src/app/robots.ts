import type { MetadataRoute } from "next";
import { CANTINA } from "@data/cantina";

export default function robots(): MetadataRoute.Robots {
  const indicizza = process.env.INDICIZZA === "1";
  return {
    rules: indicizza ? { userAgent: "*", allow: "/", disallow: ["/cassa", "/arrivederci"] } : { userAgent: "*", disallow: "/" },
    sitemap: `${CANTINA.url}/sitemap.xml`,
  };
}
