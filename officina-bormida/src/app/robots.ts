import type { MetadataRoute } from "next";

// Sito dimostrativo: le pagine restano leggibili ai motori così vedono il noindex (in layout.tsx).
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" } };
}
