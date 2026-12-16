import type { MetadataRoute } from "next";
import { MAISON } from "@data/maison";

const indicizza = process.env.NEXT_PUBLIC_INDICIZZA === "1";

export default function robots(): MetadataRoute.Robots {
  return indicizza ? { rules: { userAgent: "*", allow: "/", disallow: "/cassa" }, sitemap: `${MAISON.sito}/sitemap.xml` } : { rules: { userAgent: "*", disallow: "/" } };
}
