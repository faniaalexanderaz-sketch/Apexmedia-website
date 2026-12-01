import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pagine dinamiche "classiche": area cliente, admin e pagamenti leggono cookie e database a ogni richiesta
  cacheComponents: false,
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
