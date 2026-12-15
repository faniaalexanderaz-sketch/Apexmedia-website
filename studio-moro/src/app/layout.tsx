import type { Metadata, Viewport } from "next";
import { Red_Hat_Display, Red_Hat_Text } from "next/font/google";
import { StatoProvider } from "@/components/Stato";
import "./globals.css";

const display = Red_Hat_Display({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--f-display", display: "swap" });
const testo = Red_Hat_Text({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--f-text", display: "swap" });

export const metadata: Metadata = {
  title: "Studio Dentistico Moro & Associati · Alessandria",
  description: "Studio dentistico ad Alessandria. Prima visita 60 € con piano di cura scritto, prezzi indicativi online, rate fino a 36 mesi. (Demo Apex Media.)",
  robots: { index: false, follow: true },
};

export const viewport: Viewport = { themeColor: "#F4F1EC", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${display.variable} ${testo.variable}`}>
      <body>
        <StatoProvider>{children}</StatoProvider>
      </body>
    </html>
  );
}
