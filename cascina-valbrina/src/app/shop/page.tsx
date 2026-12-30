import type { Metadata } from "next";
import Link from "next/link";
import { VINI_IN_ORDINE } from "@data/vini";
import { PARCELLE } from "@data/parcelle";
import { CASSA, SPEDIZIONE } from "@data/spedizioni";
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
      <section className="contenitore pt-[calc(var(--header)+2.5rem)] lg:pt-[calc(var(--header)+4rem)]">
        <h1 className="titolo t-xxl">I sei vini</h1>
        <p className="lead mt-5 max-w-[44rem]">
          Spedizione {euro(SPEDIZIONE.costo, false)}, gratis da {euro(SPEDIZIONE.gratisDa, false)}. Consegna in 2 o 3 giorni in tutta Italia, oppure ritiro gratis in cantina.{" "}
          <a href="#cassa" className="link font-medium text-inchiostro">
            Cassa da {CASSA.posti}: {CASSA.sconto}% in meno
          </a>
          .
        </p>
      </section>

      <section aria-label="I vini" className="contenitore pt-10 lg:pt-14">
        <ul className="border-t border-inchiostro">
          {VINI_IN_ORDINE.map((v) => {
            const vigne = v.parcelle.map((id) => PARCELLE.find((p) => p.id === id)!.nome).join(" e ");
            return (
              <li key={v.slug} className="grid grid-cols-[6.5rem_1fr] gap-x-5 gap-y-5 border-b border-[var(--linea-forte)] pt-12 pb-7 md:grid-cols-[10rem_1fr_auto] md:items-center md:gap-x-10 md:pt-14 md:pb-9">
                <Link
                  href={`/vini/${v.slug}`}
                  id={`bott-${v.slug}`}
                  className="alza relative block h-44 self-start md:h-52 md:self-center"
                  style={{ background: v.tinta }}
                  aria-label={`Scheda di ${v.breve}`}
                >
                  {/* la bottiglia esce dal riquadro colorato, sopra e sotto */}
                  <span className="absolute -top-8 -bottom-4 left-1/2 block -translate-x-1/2">
                    <Bottiglia vino={v} decorativa />
                  </span>
                </Link>
                <div className="min-w-0">
                  <h2 className="titolo t-l">
                    <Link href={`/vini/${v.slug}`} className="no-underline hover:underline">
                      {v.breve}
                    </Link>
                  </h2>
                  <p className="num mt-2 text-[0.9375rem] text-inchiostro-2">
                    {v.annata} · {v.denominazione} · {v.gradazione}
                  </p>
                  <p className="mt-3 max-w-[38rem]">{v.riga}</p>
                  <p className="mt-2 text-[0.875rem] text-matita max-md:hidden">
                    {v.vitigno}, dalla vigna {vigne}.
                  </p>
                </div>
                <div className="col-span-2 md:col-span-1 md:text-right">
                  <p className="num text-[1.75rem] leading-none font-medium md:text-[2rem]">{euro(v.prezzo)}</p>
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
          <h2 id="cassa-titolo" className="titolo t-xl">
            Cassa da {CASSA.posti}, {CASSA.sconto}% in meno
          </h2>
          <p className="lead mt-5 max-w-[36rem]">Tocca le bottiglie (o trascinale) per riempire la cassa. Lo sconto parte quando sono sei.</p>
          <div className="mt-12">
            <ComponiCassa />
          </div>
        </div>
      </section>
    </>
  );
}
