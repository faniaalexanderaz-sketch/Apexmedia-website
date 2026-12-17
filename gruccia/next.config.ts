import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 70, 80],
    deviceSizes: [640, 828, 1280, 1920, 2400],
    imageSizes: [96, 256, 384],
  },
};

export default nextConfig;
