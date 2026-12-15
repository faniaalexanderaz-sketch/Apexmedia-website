import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tanaro Case · CRM",
    short_name: "Tanaro CRM",
    description: "Il CRM di Tanaro Case: contatti, immobili, visite e trattative. (Demo Apex Media)",
    start_url: "/oggi",
    scope: "/",
    display: "standalone",
    background_color: "#EDE9E1",
    theme_color: "#14524F",
    lang: "it",
    icons: [
      { src: "/icone/icona-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icone/icona-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icone/icona-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
