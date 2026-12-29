import type { MetadataRoute } from "next";
import { BOTTEGA, indicizzabile } from "@/lib/bottega";

/* Fuori dal dominio vero (anteprime, prove) il sito chiede ai motori di ricerca di non entrare. */
export default function robots(): MetadataRoute.Robots {
  if (!indicizzabile()) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/pagamento", "/account", "/ordine-completato", "/pagamento-annullato", "/traccia-ordine", "/cerca", "/admin.html", "/gestione/", "/stile"] }],
    sitemap: `${BOTTEGA.dominio}/sitemap.xml`,
  };
}
