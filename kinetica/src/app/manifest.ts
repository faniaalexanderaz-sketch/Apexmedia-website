import type { MetadataRoute } from "next";

// L'area clienti si installa come web app: parte da /area, a tutto schermo.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kinetica · Area clienti",
    short_name: "Kinetica",
    description: "Prenota i corsi, vedi l'abbonamento e il QR per entrare. (Demo Apex Media)",
    start_url: "/area",
    scope: "/area",
    display: "standalone",
    background_color: "#F7F7F2",
    theme_color: "#2340D9",
    lang: "it",
    icons: [
      { src: "/icone/icona-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icone/icona-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icone/icona-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
