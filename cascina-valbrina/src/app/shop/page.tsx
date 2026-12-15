import type { Metadata } from "next";
import Link from "next/link";
import { VINI } from "@data/vini";
import { PARCELLE } from "@data/parcelle";
import { Bottiglia } from "@/components/Bottiglia";
import { AggiungiVino } from "@/components/shop/AggiungiVino";
import { ComponiCassa } from "@/components/shop/ComponiCassa";
import { euro } from "@/lib/soldi";

export const metadata: Metadata = {
  title: "Shop: i sei vini e la cassa da 6",
  description: "Grignolino, Barbera d'Asti, Barbera Superiore, Dolcetto, Cortese e metodo classico. Cassa da 6 a scelta con il 10% di sconto, spedizione gratis da 90 €.",
};

export default function Shop() {
  return (
    <>
      <section className="contenitore pt-[calc(var(--header)+4rem)] pb-12">
        <p className="occhiello text-rosso">Shop</p>
        <h1 className="titolo t-xl mt-5 max-w-[16ch]">
          Dalla cantina <span className="corsivo">a casa tua.</span>
        </h1>
        <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-[0.9375rem] text-inchiostro-2">
          <li>Spedizione 12 €, gratis da 90 €</li>
          <li>Consegna in 2–3 giorni in Italia</li>
          <li>Ritiro in cantina gratis</li>
          <li>Cassa da 6 a scelta: −10%</li>
        </ul>
      </section>

      <section aria-label="I vini" className="contenitore">
        <ul className="border-t border-inchiostro">
          {VINI.map((v) => {
            const vigne = v.parcelle.map((id) => PARCELLE.find((p) => p.id === id)!.nome).join(" e ");
            return (
              <li key={v.slug} className="ruota grid gap-6 border-b border-[var(--linea-forte)] py-10 md:grid-cols-[8rem_1fr_auto] md:items-center md:gap-10">
                <Link href={`/vini/${v.slug}`} id={`bott-${v.slug}`} className="flex justify-center md:block" aria-label={`Scheda di ${v.breve}`}>
                  <Bottiglia vino={v} id="shop" className="h-56 w-auto md:h-64" />
                </Link>
                <div>
                  <h2 className="titolo t-l">
                    <Link href={`/vini/${v.slug}`} className="no-underline hover:text-rosso">
                      {v.breve} <span className="annata text-rosso">{v.annata}</span>
                    </Link>
                  </h2>
                  <p className="mt-1 text-[0.9375rem] text-inchiostro-2">
                    {v.nome} {v.denominazione} · {v.vitigno} · {v.gradazione}
                  </p>
                  <p className="mt-3 max-w-[38rem]">{v.riga}</p>
                  <p className="matita mt-2">dalla vigna {vigne}</p>
                </div>
                <div className="md:text-right">
                  <p className="num font-[family-name:var(--f-titolo)] text-[2rem] leading-none">{euro(v.prezzo)}</p>
                  <p className="mt-1 mb-4 text-[0.8125rem] text-inchiostro-2">bottiglia da 0,75 l</p>
                  <AggiungiVino slug={v.slug} origine={`bott-${v.slug}`} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="cassa" aria-labelledby="cassa-titolo" className="sezione">
        <div className="contenitore">
          <p className="occhiello text-rosso">Componi la tua cassa da 6</p>
          <h2 id="cassa-titolo" className="titolo t-xl mt-5 max-w-[16ch]">
            Sei posti, <span className="corsivo">10% in meno.</span>
          </h2>
          <p className="lead mt-5 max-w-[36rem]">Tocca le bottiglie (o trascinale) per riempire la cassa. Lo sconto parte quando sono sei.</p>
          <div className="mt-14">
            <ComponiCassa />
          </div>
        </div>
      </section>
    </>
  );
}
