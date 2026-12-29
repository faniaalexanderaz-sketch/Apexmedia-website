import type { MetadataRoute } from "next";
import { BOTTEGA } from "@/lib/bottega";
import { CATEGORIE, PRODOTTI } from "@/lib/catalogo";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${BOTTEGA.dominio}${p}`;
  return [
    { url: u("/"), changeFrequency: "weekly", priority: 1 },
    { url: u("/composizioni"), changeFrequency: "weekly", priority: 0.9 },
    ...CATEGORIE.map((c) => ({ url: u(`/collezioni/${c.id}`), changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: u("/collezioni/fino-a-50"), changeFrequency: "weekly", priority: 0.7 },
    ...PRODOTTI.map((p) => ({ url: u(`/composizioni/${p.slug}`), changeFrequency: "monthly" as const, priority: 0.8, images: [u(p.copertina)] })),
    { url: u("/su-misura"), changeFrequency: "yearly", priority: 0.6 },
    { url: u("/spedizioni-e-resi"), changeFrequency: "yearly", priority: 0.4 },
    { url: u("/termini"), changeFrequency: "yearly", priority: 0.2 },
    { url: u("/privacy"), changeFrequency: "yearly", priority: 0.2 },
    { url: u("/cookie"), changeFrequency: "yearly", priority: 0.2 },
  ];
}
