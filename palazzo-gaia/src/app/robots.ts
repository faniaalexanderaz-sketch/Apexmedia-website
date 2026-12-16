import type { MetadataRoute } from "next";
import { PALAZZO } from "@data/palazzo";

// Attività inventata: niente motori di ricerca, salvo INDICIZZA=1.
export default function robots(): MetadataRoute.Robots {
  const si = process.env.INDICIZZA === "1";
  return {
    rules: si ? { userAgent: "*", allow: "/" } : { userAgent: "*", disallow: "/" },
    sitemap: `${PALAZZO.url}/sitemap.xml`,
  };
}
