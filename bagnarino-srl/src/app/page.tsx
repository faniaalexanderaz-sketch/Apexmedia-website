import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { Servizi } from "@/components/home/Servizi";
import { Calcolatrici } from "@/components/home/Calcolatrici";
import { ComeFunziona } from "@/components/home/ComeFunziona";
import { Faq } from "@/components/home/Faq";
import { BandaNegozio } from "@/components/home/BandaNegozio";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { faqPage } from "@/lib/datiStrutturati";
import { isPlus } from "@/config/site";
import { AlcuniModelli } from "@/features/prodotti/AlcuniModelli";
import { PromemoriaCompatto } from "@/features/promemoria/Promemoria";

export const metadata: Metadata = {
  title: { absolute: "Registratori di cassa ad Alessandria: assistenza Olivetti | Bagnarino s.r.l." },
  description:
    "Assistenza, vendita e riparazione di registratori di cassa telematici Olivetti ad Alessandria, in corso Lamarmora 46 dal 1983. Chiama o ti richiamiamo noi.",
  openGraph: {
    title: "Registratori di cassa ad Alessandria: assistenza Olivetti | Bagnarino s.r.l.",
    description: "Cassa ferma? Ti risponde il negozio, non un call center. Corso Lamarmora 46, Alessandria.",
    url: "/",
  },
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <Hero />
      <Servizi />
      <Calcolatrici />
      {isPlus && <AlcuniModelli />}
      <ComeFunziona />
      <CtaBand pagina="/" />
      <Faq />
      {isPlus && <PromemoriaCompatto />}
      <BandaNegozio />
      <JsonLd dati={faqPage()} />
    </>
  );
}
