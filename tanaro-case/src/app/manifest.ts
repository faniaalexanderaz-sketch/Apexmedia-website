import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Immobiliare Bellingeri · Gestionale",
    short_name: "Bellingeri",
    description: "Il gestionale di Immobiliare Bellingeri: contatti, immobili, visite e trattative. (Demo Apex Media)",
    start_url: "/oggi",
    scope: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#2346E8",
    lang: "it",
    icons: [
      { src: "/icone/icona-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icone/icona-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icone/icona-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
