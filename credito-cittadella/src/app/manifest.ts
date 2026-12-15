import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Credito Cittadella · area clienti demo",
    short_name: "Cittadella",
    description: "Area clienti dimostrativa di una banca inventata. Saldi e movimenti di fantasia.",
    start_url: "/area-clienti",
    scope: "/",
    display: "standalone",
    background_color: "#F7F3EA",
    theme_color: "#12263F",
    lang: "it",
    icons: [
      { src: "/icone/icona-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icone/icona-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icone/icona-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
