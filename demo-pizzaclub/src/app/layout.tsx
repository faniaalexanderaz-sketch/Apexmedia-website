import type { Metadata, Viewport } from "next";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-800.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "PizzaClub, demo clienti", template: "%s · PizzaClub demo" },
  description: "Dimostrazione preparata da Apex Media.",
  robots: { index: false, follow: false, nocache: true },
  icons: { icon: "/icona-192.png", apple: "/icona-apple.png" },
  appleWebApp: { capable: true, title: "PizzaClub demo", statusBarStyle: "black" },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#000000" };

export default function Radice({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  );
}
