import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Banco · Bottega Galimberti (demo)",
    short_name: "Banco",
    description: "Cassa, fatture e conti in un solo posto. Demo con dati inventati.",
    start_url: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#FBF8F1",
    theme_color: "#FBF8F1",
    lang: "it",
    icons: [
      { src: "/icone/icona-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icone/icona-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icone/icona-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
