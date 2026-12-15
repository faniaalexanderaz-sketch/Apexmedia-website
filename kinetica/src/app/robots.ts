import type { MetadataRoute } from "next";

const URL_SITO = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kinetica-fawn.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/area", "/gestionale", "/accesso"] }], sitemap: `${URL_SITO}/sitemap.xml` };
}
