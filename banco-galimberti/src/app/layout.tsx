import type { Metadata, Viewport } from "next";
import { figtree, splineMono } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Banco · Bottega Galimberti", template: "%s · Banco" },
  description: "Cassa, fatture elettroniche e conti di una gastronomia. Demo Apex Media con dati inventati: nessun documento ha valore fiscale.",
  applicationName: "Banco",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "Banco", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${figtree.variable} ${splineMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
