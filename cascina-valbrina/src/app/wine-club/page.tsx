import type { Metadata } from "next";
import Image from "next/image";
import { FORMULE, VANTAGGI } from "@data/club";
import { Iscrizione } from "@/components/club/Iscrizione";
import { euro } from "@/lib/soldi";

export const metadata: Metadata = {
  title: "Wine club: 3 o 6 bottiglie a trimestre",
  description: "Quattro spedizioni l'anno con le annate nuove prima dello shop, spedizione compresa, 10% sullo shop e una degustazione per due. Ti fermi quando vuoi.",
};

export default function WineClub() {
  return (
    <>
      <section className="contenitore grid gap-12 pt-[calc(var(--header)+4rem)] pb-16 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="occhiello text-rosso">Wine club</p>
          <h1 className="titolo t-xl mt-5 max-w-[14ch]">
            Quattro volte l&apos;anno, <span className="corsivo">la cantina viene da te.</span>
          </h1>
          <p className="lead mt-6 max-w-[36rem]">
            A marzo, giugno, settembre e dicembre Lucia prepara una cassa con quello che è appena uscito dalla cantina e un biglietto scritto a mano su ogni vino.
          </p>
        </div>
        <figure className="lg:col-span-5">
          <div className="foto relative aspect-[4/3]">
            <Image src="/foto/barricaia.jpg" alt="Botti di rovere in fila nella cantina in pietra" fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover" />
          </div>
        </figure>
      </section>

      <section className="contenitore pb-16" aria-labelledby="club-vantaggi">
        <h2 id="club-vantaggi" className="occhiello text-inchiostro-2">
          Cosa ricevi
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-6 border-t border-inchiostro pt-6 md:grid-cols-2 lg:grid-cols-3">
          {VANTAGGI.map((v) => (
            <div key={v.titolo}>
              <dt className="font-[family-name:var(--f-titolo)] text-[1.25rem] font-medium">{v.titolo}</dt>
              <dd className="mt-1 text-inchiostro-2">{v.testo}</dd>
            </div>
          ))}
        </dl>
        <p className="matita mt-8">
          {FORMULE.map((f) => `${f.nome}: ${euro(f.prezzo)} a trimestre`).join(" · ")}, spedizione compresa.
        </p>
      </section>

      <section id="iscriviti" className="scroll-mt-[var(--header)] border-t border-[var(--linea-forte)] bg-carta-2/60">
        <div className="contenitore py-16 md:py-24">
          <Iscrizione />
        </div>
      </section>
    </>
  );
}
