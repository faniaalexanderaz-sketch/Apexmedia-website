import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  serverExternalPackages: ["@electric-sql/pglite"],
  // Il font dell’immagine Open Graph viene letto da disco a runtime: va incluso nel bundle serverless
  outputFileTracingIncludes: { "/opengraph-image": ["./src/app/fonts/*"], "/api/studio/fatture/[id]/pdf": ["./src/lib/studio/ricevuta/*"] },
  partialPrefetching: true,
  // Landing /pacchetto-2027: la versione dell'apertura (?v=) si decide qui, sul server.
  // Solo i tre valori previsti: "prezzo" è la pagina di base, gli altri due portano a una pagina statica dedicata.
  async rewrites() {
    return {
      beforeFiles: (["48ore", "clienti"] as const).map((v) => ({
        source: "/pacchetto-2027",
        has: [{ type: "query" as const, key: "v", value: v }],
        destination: `/pacchetto-2027/v/${v}`,
      })),
      afterFiles: [],
      fallback: [],
    };
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
