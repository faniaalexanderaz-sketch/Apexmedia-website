import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  serverExternalPackages: ["@electric-sql/pglite"],
  // Il font dell’immagine Open Graph viene letto da disco a runtime: va incluso nel bundle serverless
  outputFileTracingIncludes: { "/opengraph-image": ["./src/app/fonts/*"], "/api/studio/fatture/[id]/pdf": ["./src/lib/studio/ricevuta/*"] },
  partialPrefetching: true,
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
