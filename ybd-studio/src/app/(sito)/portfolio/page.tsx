import type { Metadata } from "next";
import Link from "next/link";
import Portfolio from "@/components/Portfolio";
import BottoneCheckout from "@/components/BottoneCheckout";

export const metadata: Metadata = {
  title: "Portfolio: video animati per tipo di attività",
  description:
    "Guarda i video animati di YBD Studio divisi per tipo di attività: ristoranti e bar, parrucchieri e beauty, negozi ed e-commerce, tech e lanci.",
  alternates: { canonical: "/portfolio" },
};

export default function PaginaPortfolio() {
  return (
    <>
      <section className="pb-24 pt-14 md:pt-20">
        <div className="wrap">
          <p data-entra="macchina" className="occhiello text-lime">
            Portfolio
          </p>
          <h1 data-entra="lettere" data-ritardo="0.1" className="titolo mt-5 max-w-[16ch] text-[clamp(48px,7vw,100px)]">
            Video veri, divisi per tipo di attività
          </h1>
          <p data-entra="blur" data-ritardo="0.35" className="mt-6 max-w-[54ch] text-[19px] text-fumo">
            Scegli il tuo settore e guarda come lo raccontiamo. Tocca un video per vederlo intero, con l&apos;audio.
          </p>
          <div data-scatto="hero" className="mt-10">
            <Portfolio />
          </div>
        </div>
      </section>

      <section className="bg-lime text-ink">
        <div className="wrap flex flex-col items-start gap-6 py-20 md:flex-row md:items-center md:justify-between">
          <h2 className="titolo max-w-[16ch] text-[clamp(40px,5.6vw,76px)]">Il prossimo può essere il tuo.</h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <BottoneCheckout piano="prova" className="btn btn-ink">
              Prova il primo video a 49 € <span className="freccia" aria-hidden>→</span>
            </BottoneCheckout>
            <Link href="/prezzi" className="btn btn-linea">
              Guarda i prezzi
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
