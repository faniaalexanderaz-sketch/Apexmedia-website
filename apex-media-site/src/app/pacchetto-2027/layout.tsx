import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./pacchetto.css";
import "./apertura.css";
import "./sezioni.css";
import { Attribuzione } from "@/components/pacchetto/Attribuzione";
import { Movimento } from "@/components/pacchetto/Movimento";
import { statoOfferta } from "@/lib/pacchetto/stato";
import { site } from "@/data/site";
import { PERCORSI, informazioni } from "@content/pacchetto-2027";

/* Titolo e descrizione seguono l'offerta (dopo la scadenza il prezzo sparisce anche da qui).
   Per ora la pagina non va nei motori di ricerca: ci si arriva dagli annunci. */
export async function generateMetadata(): Promise<Metadata> {
  const { attiva } = await statoOfferta();
  const i = informazioni(attiva);
  const immagine = { url: "/pacchetto-2027/anteprima.jpg", width: 1200, height: 630, alt: i.title };
  return {
    title: { absolute: i.title },
    description: i.description,
    robots: { index: false, follow: false },
    // iPhone: Safari non deve trasformare da solo numeri, date e indirizzi in link. Lo fa a pagina caricata,
    // la pagina non combacia più con quella attesa e viene rigenerata. I numeri da chiamare sono già link veri.
    formatDetection: { telephone: false, date: false, address: false, email: false },
    alternates: { canonical: PERCORSI.landing },
    openGraph: { type: "website", locale: "it_IT", siteName: site.name, title: i.title, description: i.description, url: `${site.url}${PERCORSI.landing}`, images: [immagine] },
    twitter: { card: "summary_large_image", title: i.title, description: i.description, images: [immagine] },
  };
}

export default function PacchettoLayout({ children }: { children: ReactNode }) {
  return (
    <div className="p27">
      {children}
      <Attribuzione />
      <Movimento />
    </div>
  );
}
