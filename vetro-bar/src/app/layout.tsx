import type { Metadata, Viewport } from "next";
import { Albert_Sans, Krona_One } from "next/font/google";
import { SCRIPT_MODO } from "@/lib/modo";
import "./globals.css";

const krona = Krona_One({ subsets: ["latin"], weight: "400", variable: "--f-krona", display: "swap" });
const albert = Albert_Sans({ subsets: ["latin"], variable: "--f-albert", display: "swap" });

const URL_SITO =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://vetro-bar-plum.vercel.app");

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITO),
  title: "Vetro · Bar & Club ad Alessandria",
  description:
    "Bar caffetteria in Via Vochieri 58: colazione dalle 7, pranzo veloce, aperitivo dalle 18. Venerdì e sabato dalle 23:30 DJ set: in lista entri a 10 € con un drink.",
  openGraph: {
    title: "Vetro · Bar caffetteria in Via Vochieri. Venerdì e sabato si balla.",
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
  themeColor: "#EEF1EA",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="it"
      data-modo="giorno"
      suppressHydrationWarning
      className={`${krona.variable} ${albert.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_MODO }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
