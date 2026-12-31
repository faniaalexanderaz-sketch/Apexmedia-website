import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PizzaClub, demo clienti", short_name: "PizzaClub demo", description: "Dimostrazione preparata da Apex Media", start_url: "/oggi", scope: "/", display: "standalone",
    background_color: "#000000", theme_color: "#000000", lang: "it",
    icons: [{ src: "/icona-192.png", sizes: "192x192", type: "image/png" }, { src: "/icona-512.png", sizes: "512x512", type: "image/png" }, { src: "/icona-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
  };
}
