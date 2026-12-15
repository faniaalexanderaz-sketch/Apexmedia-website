import type { MetadataRoute } from "next";
import { OFFICINA } from "@/data/officina";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/stato" },
    sitemap: `${OFFICINA.sito}/sitemap.xml`,
  };
}
