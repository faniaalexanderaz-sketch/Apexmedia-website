import type { Metadata } from "next";
import Link from "next/link";
import VideoDemo from "@/components/VideoDemo";
import BottoneCheckout from "@/components/BottoneCheckout";
import { STILI } from "@/lib/offerta";
import { esempioPerStile } from "@/lib/portfolio";

export const metadata: Metadata = {
  title: "I 12 stili dei video animati",
  description:
    "Tipografia cinetica, flat 2D, 3D morbido, prodotto in scena, logo animato, explainer e altri 6 stili: guarda le demo e scegli quello giusto per il tuo annuncio.",
  alternates: { canonical: "/stili" },
};

export default function Stili() {
  return (
    <>
      <section className="pb-10 pt-14 md:pt-20">
        <div className="wrap">
          <p data-entra="macchina" className="occhiello text-lime">
            12 stili, tutti inclusi in ogni piano
          </p>
          <h1 data-entra="lettere" data-ritardo="0.1" className="titolo mt-5 max-w-[16ch] text-[clamp(48px,7vw,100px)]">
            Scegli lo stile, al resto pensiamo noi
          </h1>
          <p data-entra="blur" data-ritardo="0.35" className="mt-6 max-w-[54ch] text-[19px] text-fumo">
            Dove vedi un video, è un nostro lavoro vero in quello stile. Nel tuo abbonamento puoi cambiare stile a ogni
            richiesta.
          </p>
          <nav data-scatto="hero" aria-label="Vai allo stile" className="mt-8 flex flex-wrap gap-2">
            {STILI.map((s) => (
              <a
                key={s.slug}
                href={`#${s.slug}`}
                className="inline-flex min-h-11 items-center rounded-full bg-ink-2 px-4 text-[15px] ring-1 ring-panna/10 transition-[background-color,color,transform] duration-150 hover:-translate-y-0.5 hover:bg-panna hover:text-ink"
              >
                {s.nome}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className="wrap flex flex-col gap-4 pb-24">
        {STILI.map((s, i) => (
          <section
            key={s.slug}
            id={s.slug}
            className="grid scroll-mt-20 items-center gap-8 rounded-[32px] bg-ink-2 p-5 ring-1 ring-panna/10 md:grid-cols-[minmax(0,300px)_1fr] md:gap-12 md:p-10"
          >
            <div data-scatto className="mx-auto w-full max-w-[300px]">
              <VideoDemo slug={s.slug} titolo={s.nome} colore={s.colore} />
            </div>
            <div data-scatto>
              <p className="occhiello text-lime">Stile {String(i + 1).padStart(2, "0")}</p>
              <h2 className="titolo mt-3 text-[clamp(36px,4.4vw,60px)]">{s.nome}</h2>
              <p className="mt-4 max-w-[48ch] text-[19px]">{s.breve}</p>
              <dl className="mt-8 grid gap-6 border-t border-panna/10 pt-6 lg:grid-cols-2">
                <div>
                  <dt className="occhiello text-fumo">Ideale per</dt>
                  <dd className="mt-2">{s.idealePer}</dd>
                </div>
                <div>
                  <dt className="occhiello text-fumo">Come si usa negli annunci</dt>
                  <dd className="mt-2">{s.esempio}</dd>
                </div>
              </dl>
              {esempioPerStile(s.slug) ? (
                <p className="mt-6 text-[15px] text-fumo">
                  Nel video: {esempioPerStile(s.slug)!.titolo}.{" "}
                  <Link href="/portfolio" className="link text-panna">
                    Guarda il portfolio
                  </Link>
                </p>
              ) : null}
              <div className="mt-8">
                <BottoneCheckout piano="prova" stile={s.slug} className="btn btn-lime">
                  Prova questo stile a 49 € <span className="freccia" aria-hidden>→</span>
                </BottoneCheckout>
              </div>
            </div>
          </section>
        ))}
      </div>

      <section className="bg-lime text-ink">
        <div className="wrap flex flex-col items-start gap-6 py-20 md:flex-row md:items-center md:justify-between">
          <h2 className="titolo max-w-[16ch] text-[clamp(40px,5.6vw,76px)]">Non sai quale stile? Lo scegliamo insieme.</h2>
          <Link href="/prezzi" className="btn btn-ink shrink-0">
            Guarda i prezzi <span className="freccia" aria-hidden>→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
