import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // App gestionale demo: nessuna pagina va indicizzata.
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
