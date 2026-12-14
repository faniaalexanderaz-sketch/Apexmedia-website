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
  title: { absolute: "Assistenza registratori di cassa Olivetti ad Alessandria | Bagnarino s.r.l." },
  description:
    "Cassa ferma? Lasciaci il numero: ti richiamiamo noi. Vendita e assistenza di registratori telematici e calcolatrici Olivetti ad Alessandria.",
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
