import type { Metadata, Viewport } from "next";
import { Anton, Gloock, IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import { SCRIPT_MODO } from "@/lib/modo";
import "./globals.css";

const gloock = Gloock({ subsets: ["latin"], weight: "400", variable: "--f-gloock", display: "swap" });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--f-anton", display: "swap" });
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--f-instrument", display: "swap", axes: ["wdth"] });
const plex = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-plex", display: "swap", preload: false });

const URL_SITO =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://vetro-bar-plum.vercel.app");

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITO),
  title: "Vetro · Bar & Club ad Alessandria",
  description:
    "Di giorno caffè, cornetti e spritz in Via Vochieri 58. Venerdì e sabato dalle 23:30 DJ set: house, afro house, anni 2000, reggaeton. Mettiti in lista a 10 € con un drink.",
  openGraph: {
    title: "Vetro · Caffè alle 7. Spritz alle 18. Il sabato si balla.",
    description: "Bar caffetteria di giorno, club il venerdì e il sabato. (Sito dimostrativo di Apex Media.)",
    locale: "it_IT",
    type: "website",
    siteName: "Vetro Bar & Club",
  },
  twitter: { card: "summary_large_image" },
  // Attività inventata: di base il sito non si fa indicizzare. Per un cliente vero: INDICIZZA=1 su Vercel.
  robots: process.env.INDICIZZA === "1" ? { index: true, follow: true } : { index: false, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#F6EFE4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="it"
      data-modo="giorno"
      suppressHydrationWarning
      className={`${gloock.variable} ${anton.variable} ${instrument.variable} ${plex.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_MODO }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
