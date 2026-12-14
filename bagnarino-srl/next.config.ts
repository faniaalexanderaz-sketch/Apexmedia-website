import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75],
  },
  /**
   * Anteprima delle bozze: una pagina aperta con `?anteprima=TOKEN` (lo fa l'app di
   * gestione) viene servita da src/app/anteprima/[token]/…, che legge le bozze. L'indirizzo
   * nel browser resta quello normale, così ancore e link funzionano come sul sito vero.
   */
  async rewrites() {
    const conToken = [{ type: "query" as const, key: "anteprima", value: "(?<token>[^/]+)" }];
    return {
      beforeFiles: [
        { source: "/", has: conToken, destination: "/anteprima/:token" },
        { source: "/:percorso((?!api/|anteprima/|_next/).*)", has: conToken, destination: "/anteprima/:token/:percorso" },
      ],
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
