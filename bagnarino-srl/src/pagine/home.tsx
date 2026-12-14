import type { Metadata } from "next";
import { contenuti } from "@/lib/contenuti";
import { IMMAGINE_CONDIVISIONE } from "@/lib/immagineSocial";
import { faqPage } from "@/lib/datiStrutturati";
import { Hero } from "@/components/home/Hero";
import { Servizi } from "@/components/home/Servizi";
import { Calcolatrici } from "@/components/home/Calcolatrici";
import { ComeFunziona } from "@/components/home/ComeFunziona";
import { Faq } from "@/components/home/Faq";
import { BandaNegozio } from "@/components/home/BandaNegozio";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { AlcuniModelli } from "@/features/prodotti/AlcuniModelli";
import { PromemoriaCompatto } from "@/features/promemoria/Promemoria";

/* Pagina principale. `anteprima` è il token delle bozze (solo dall'app di gestione). */

export async function metadatiHome(anteprima?: string): Promise<Metadata> {
  const c = await contenuti(anteprima);
  return {
    title: { absolute: c.t("home.google.titolo") },
    description: c.t("home.google.descrizione"),
    openGraph: { title: c.t("home.google.condivisione-titolo"), description: c.t("home.google.condivisione"), url: "/", images: IMMAGINE_CONDIVISIONE },
    alternates: { canonical: "/" },
  };
}

export async function PaginaHome({ anteprima }: { anteprima?: string }) {
  const c = await contenuti(anteprima);
  const domande = c.elenco("faq");
  return (
    <>
      <Hero c={c} />
      <Servizi c={c} />
      <Calcolatrici c={c} />
      {c.isPlus && <AlcuniModelli c={c} />}
      <ComeFunziona c={c} />
      <CtaBand pagina="/" c={c} />
      <Faq sopra={c.t("home.faq.sopra")} titolo={c.t("home.faq.titolo")} voci={domande} />
      {c.isPlus && <PromemoriaCompatto c={c} />}
      <BandaNegozio c={c} />
      {domande.length > 0 && <JsonLd dati={faqPage(domande)} />}
    </>
  );
}
