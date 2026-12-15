import type { Metadata, Viewport } from "next";
import { Red_Hat_Display, Red_Hat_Text } from "next/font/google";
import { StatoProvider } from "@/components/Stato";
import { STUDIO } from "@data/studio";
import { TRATTAMENTI } from "@data/trattamenti";
import "./globals.css";

const display = Red_Hat_Display({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--f-display", display: "swap" });
const testo = Red_Hat_Text({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--f-text", display: "swap" });

const descrizione =
  "Studio dentistico ad Alessandria, Corso Roma 41. Prima visita 60 € con piano di cura scritto, prezzi indicativi online, rate fino a 36 mesi, prenotazione in un minuto.";

export const metadata: Metadata = {
  metadataBase: new URL(STUDIO.sito),
  title: "Studio Dentistico Moro & Associati · Dentista ad Alessandria",
  description: descrizione,
  openGraph: {
    title: "Moro & Associati · Cure chiare, prezzi chiari.",
    description: `${descrizione} (Sito dimostrativo di Apex Media.)`,
    locale: "it_IT",
    type: "website",
    siteName: STUDIO.nome,
  },
  twitter: { card: "summary_large_image" },
  // Studio inventato: niente risultati di ricerca salvo NEXT_PUBLIC_INDICIZZA=1.
  robots: process.env.NEXT_PUBLIC_INDICIZZA === "1" ? { index: true, follow: true } : { index: false, follow: true },
};

const schema = {
  "@context": "https://schema.org",
  "@type": "Dentist",
  name: STUDIO.nome,
  description: "Sito dimostrativo: studio non reale.",
  url: STUDIO.sito,
  telephone: STUDIO.telefonoLink,
  priceRange: "60 € – 12.500 €",
  medicalSpecialty: "Dentistry",
  address: { "@type": "PostalAddress", streetAddress: STUDIO.via, postalCode: STUDIO.cap, addressLocality: STUDIO.citta, addressRegion: STUDIO.provincia, addressCountry: "IT" },
  geo: { "@type": "GeoCoordinates", latitude: STUDIO.lat, longitude: STUDIO.lng },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:30", closes: "19:30" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "09:00", closes: "13:00" },
  ],
  isAccessibleForFree: false,
  availableService: TRATTAMENTI.map((t) => ({ "@type": "MedicalProcedure", name: t.nome, description: t.cosa })),
};

export const viewport: Viewport = { themeColor: "#F4F1EC", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${display.variable} ${testo.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <StatoProvider>{children}</StatoProvider>
      </body>
    </html>
  );
}
