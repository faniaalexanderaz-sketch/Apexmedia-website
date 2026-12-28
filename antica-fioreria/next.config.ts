import type { NextConfig } from "next";
import indirizzi from "./catalogo/indirizzi.json";

/* Categorie del sito precedente → pagine nuove. Quelle senza pagina propria vanno all'elenco completo. */
const CATEGORIE = ["natale", "novita", "anniversario", "mamma", "decorazioni", "bouquet", "primavera", "estate", "autunno"];

const indicizzabile =
  process.env.VERCEL_ENV === "production" && /(^|\.)anticafioreriadelcentro\.it$/.test((process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "").toLowerCase());

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      // la tavola di stile è materiale di lavoro: non si vede sul dominio vero
      ...(indicizzabile ? [{ source: "/stile/:resto*", destination: "/", permanent: false }] : []),
      // Vecchi indirizzi delle composizioni: prodotto.html?p=<identificativo>. I parametri delle campagne restano attaccati.
      ...Object.entries(indirizzi as Record<string, string>).map(([id, slug]) => ({
        source: "/prodotto.html", has: [{ type: "query" as const, key: "p", value: id }], destination: `/composizioni/${slug}`, permanent: true,
      })),
      { source: "/prodotto.html", destination: "/composizioni", permanent: true },
      ...CATEGORIE.map((c) => ({
        source: "/collezione.html", has: [{ type: "query" as const, key: "cat", value: c }], destination: `/collezioni/${c}`, permanent: true,
      })),
      { source: "/collezione.html", destination: "/composizioni", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/checkout.html", destination: "/pagamento", permanent: true },
      { source: "/account.html", destination: "/account", permanent: true },
      { source: "/traccia-ordine.html", destination: "/traccia-ordine", permanent: true },
      { source: "/ordine-completato.html", destination: "/ordine-completato", permanent: true },
      { source: "/pagamento-annullato.html", destination: "/pagamento-annullato", permanent: true },
      { source: "/privacy.html", destination: "/privacy", permanent: true },
      { source: "/termini.html", destination: "/termini", permanent: true },
      { source: "/cookie-policy.html", destination: "/cookie", permanent: true },
    ];
  },
  async rewrites() {
    return [
      { source: "/stile", destination: "/stile/index.html" },
      { source: "/stile/hero", destination: "/stile/hero.html" },
      // pannello della bottega: resta quello di oggi, allo stesso indirizzo
      { source: "/admin.html", destination: "/gestione/admin.html" },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self)" },
          ...(indicizzabile ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
        ],
      },
      { source: "/api/(.*)", headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex" }] },
      {
        source: "/(pagamento|account|ordine-completato|pagamento-annullato|traccia-ordine|admin.html|gestione/.*|stile.*)",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }, { key: "Referrer-Policy", value: "no-referrer" }],
      },
      { source: "/(caratteri|ritagli)/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/foto/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
    ];
  },
};

export default nextConfig;
