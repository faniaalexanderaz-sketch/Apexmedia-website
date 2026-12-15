import type { Metadata, Viewport } from "next";
import { familjen, newsreader } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Tanaro Case · CRM", template: "%s · Tanaro Case" },
  description: "Demo Apex Media: il CRM su misura di un'agenzia immobiliare di Alessandria.",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  applicationName: "Tanaro CRM",
  appleWebApp: { capable: true, title: "Tanaro CRM", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#14524F",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${familjen.variable} ${newsreader.variable}`}>
      <body>{children}</body>
    </html>
  );
}
