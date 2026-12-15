import type { MetadataRoute } from "next";

const URL_SITO = process.env.NEXT_PUBLIC_SITE_URL ?? "https://credito-cittadella.vercel.app";

export default function robots(): MetadataRoute.Robots {
  const indicizza = process.env.INDICIZZA === "1";
  return {
    rules: indicizza ? { userAgent: "*", allow: "/", disallow: ["/area-clienti", "/prenota/gestisci"] } : { userAgent: "*", disallow: "/" },
    sitemap: `${URL_SITO}/sitemap.xml`,
  };
}
