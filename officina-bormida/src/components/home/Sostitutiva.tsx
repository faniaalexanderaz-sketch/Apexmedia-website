import Link from "next/link";
import { SOSTITUTIVA } from "@/data/officina";

/** Blocco rosso con l'utilitaria che esce dal bordo: sopra il rosso il tasto pieno è nero. */
export default function Sostitutiva() {
  return (
    <section id="sostitutiva" className="fascia pt-28 lg:pt-36" aria-labelledby="titolo-sostitutiva">
      <div className="dentro">
        <div className="sostitutiva relative rounded-[var(--r-m)] bg-minio px-5 pb-8 md:px-10 md:pb-12 lg:px-14">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/ritagli/auto.webp"
            alt="Utilitaria bianca a cinque porte, una delle due auto sostitutive"
            width={1400}
            height={756}
            loading="lazy"
            decoding="async"
            className="auto ritaglio-ombra"
          />
          <div className="relative max-w-[560px]">
            <h2 id="titolo-sostitutiva" className="t-espanso text-[clamp(46px,7vw,96px)]">
              {SOSTITUTIVA.titolo}
            </h2>
            <p className="mt-4 text-[18px] font-medium">{SOSTITUTIVA.testo}</p>
            <Link href="/prenota" className="btn btn-nero mt-6 w-full sm:w-auto">
              Prenota il lavoro con l&apos;auto
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
