import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { currentUser } from "@/lib/server/session";
import type { LangMode } from "@/lib/enums";

export const metadata: Metadata = {
  title: { default: "Essenza d'Oriente · 客户管理", template: "%s · Essenza d'Oriente" },
  description: "客户管理 · Gestione clienti di Essenza d'Oriente",
  applicationName: "Essenza",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "Essenza", statusBarStyle: "default" },
  formatDetection: { telephone: false, email: false, address: false },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }, { url: "/icons/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4ee" },
    { media: "(prefers-color-scheme: dark)", color: "#141917" },
  ],
};

// tema "di sistema": si decide prima del primo disegno, senza lampi
const themeScript = `(function(){try{var d=document.documentElement;if(d.dataset.theme==="system"){d.dataset.theme=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}}catch(e){}})()`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const jar = await cookies();
  const lang = (user?.langMode ?? (jar.get("essenza_lang")?.value as LangMode | undefined) ?? "dual") as LangMode;
  const theme = user?.theme ?? "light";
  return (
    <html lang={lang === "it" ? "it" : "zh-CN"} data-lang={lang} data-theme={theme} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
