import type { MetadataRoute } from "next";

// "Aggiungi alla Home": si apre sulla tessera fedeltà, a tutto schermo.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tondo · Tessera e ordini",
    short_name: "Tondo",
    description: "Ordina la pizza, segui la consegna e accumula i timbri. (Demo Apex Media)",
    start_url: "/fedelta",
    scope: "/",
    display: "standalone",
    background_color: "#FFF6E9",
    theme_color: "#E5482F",
    lang: "it",
    icons: [
      { src: "/icone/icona-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icone/icona-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icone/icona-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Componi la tua", url: "/componi" },
      { name: "I miei ordini", url: "/ordini" },
    ],
  };
}
