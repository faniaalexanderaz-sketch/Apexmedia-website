import type { Metadata, Viewport } from "next";
import { Onest, Unbounded } from "next/font/google";
import { Avviso } from "@/components/Avviso";
import { BadgeApex } from "@/components/BadgeApex";
import { Cassetto } from "@/components/Cassetto";
import { Header } from "@/components/Header";
import { Provider } from "@/components/Provider";
import { DatiStrutturati } from "@/components/DatiStrutturati";
import "./globals.css";

const unbounded = Unbounded({ subsets: ["latin"], variable: "--f-unbounded", display: "swap" });
const onest = Onest({ subsets: ["latin"], variable: "--f-onest", display: "swap" });

const URL_SITO = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tondo-pizza.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITO),
  title: {
    default: "Tondo · Pizza contemporanea ad Alessandria · Asporto e consegna",
    template: "%s · Tondo",
  },
  description:
    "Impasto a 72 ore, ingredienti di stagione. Componi la tua pizza, ordina per asporto o consegna ad Alessandria e segui il cartone fino a casa. Consegna gratis sopra i 30 €.",
  applicationName: "Tondo",
  openGraph: {
    type: "website",
    locale: "it_IT",
    siteName: "Tondo",
    title: "Tondo · La tua pizza, come la vuoi tu",
    description: "Componi la pizza, ordina e segui il cartone fino a casa. Alessandria, da martedì a domenica.",
  },
  twitter: { card: "summary_large_image" },
  appleWebApp: { capable: true, title: "Tondo", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  // Attività inventata: non si fa indicizzare. Per un locale vero: INDICIZZA=1 su Vercel.
  robots: process.env.INDICIZZA === "1" ? { index: true, follow: true } : { index: false, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#F7B7A3",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${unbounded.variable} ${onest.variable}`}>
      <body>
        <Provider />
        <Header />
        <main id="contenuto">{children}</main>
        <Cassetto />
        <Avviso />
        <BadgeApex />
        <DatiStrutturati />
      </body>
    </html>
  );
}
