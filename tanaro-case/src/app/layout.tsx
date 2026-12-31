import type { Metadata, Viewport } from "next";
import { cifre, testo, titoli } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Immobiliare Bellingeri · Gestionale", template: "%s · Immobiliare Bellingeri" },
  description: "Il gestionale di Immobiliare Bellingeri, agenzia immobiliare di Alessandria: contatti, immobili, visite e trattative. Sito dimostrativo di Apex Media.",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  applicationName: "Immobiliare Bellingeri",
  appleWebApp: { capable: true, title: "Bellingeri", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${testo.variable} ${titoli.variable} ${cifre.variable}`}>
      <body>{children}</body>
    </html>
  );
}
