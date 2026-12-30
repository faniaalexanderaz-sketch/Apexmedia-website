"use client";

import Link from "next/link";
import { BASI, IMPASTI, INGREDIENTI, MAX_INGREDIENTI } from "@/data/ingredienti";
import { CARTONE_APERTO } from "@/data/foto";
import { calcolaTotali, contaPezzi, nomeRiga } from "@/lib/carrello";
import { euro } from "@/lib/soldi";
import { useIdratato, useTondo } from "@/lib/store";
import { Scorre } from "./Scorre";

/**
 * Il cartone aperto: da una parte "Componi la tua", dall'altra quello che c'è già dentro.
 * La foto sale sopra il bordo della sezione del menu.
 */
export function Scatola() {
  const pronto = useIdratato((s) => s.pronto);
  const righe = useTondo((s) => s.righe);
  const apri = useTondo((s) => s.apriCassetto);
  const n = pronto ? contaPezzi(righe) : 0;
  const totale = pronto ? calcolaTotali({ righe, modalita: "asporto", zona: null, pizzaGratis: false }).totale : 0;

  return (
    <section id="componi" className="taglia-x relative bg-[var(--color-giallo)]" aria-labelledby="componi-titolo">
      <div className="contenitore grid items-end gap-x-12 pb-14 md:pb-20 lg:grid-cols-[1.05fr_1fr]">
        <div className="relative -mt-16 min-w-0 md:-mt-28 lg:-mt-40">
          <Scorre y={18} className="-ml-[9vw] w-[112vw] max-w-none sm:w-[640px] lg:-ml-24 lg:w-[calc(100%+7rem)]">
            <img
              src={CARTONE_APERTO.src}
              width={CARTONE_APERTO.w}
              height={CARTONE_APERTO.h}
              alt="Cartone d'asporto aperto con dentro una margherita"
              loading="lazy"
              decoding="async"
              className="ritaglio h-auto w-full"
            />
          </Scorre>

          {/* L'etichetta sul cartone: cosa c'è dentro adesso */}
          <div className="relative -mt-12 ml-auto w-[min(330px,88%)] -rotate-2 bg-white p-4 text-[var(--color-nero)] md:-mt-24 md:mr-6" aria-live="polite">
            <p className="flex items-baseline justify-between gap-3 border-b-2 border-[var(--color-nero)] pb-1.5">
              <span className="font-[family-name:var(--font-titolo)] text-[1.5rem] leading-none font-extrabold uppercase italic">Nel cartone</span>
              <span className="prezzo text-[1.05rem]">{n ? euro(totale) : "vuoto"}</span>
            </p>
            {n ? (
              <>
                <ul className="mt-2 text-[0.94rem] leading-snug">
                  {righe.slice(0, 3).map((r) => (
                    <li key={r.id} className="flex gap-2">
                      <span className="prezzo w-6 flex-none leading-snug">{r.qta}×</span>
                      <span className="min-w-0 truncate">{nomeRiga(r)}</span>
                    </li>
                  ))}
                  {righe.length > 3 && <li className="text-[var(--color-nero-2)]">e altre {righe.length - 3} voci</li>}
                </ul>
                <button type="button" onClick={() => apri(true)} className="link mt-1 inline-flex min-h-11 items-center">
                  Apri il cartone e vai alla cassa
                </button>
              </>
            ) : (
              <p className="mt-2 text-[0.94rem] leading-snug">Aggiungi una pizza dal menu con il tasto +, oppure componila tu.</p>
            )}
          </div>
        </div>

        <div className="min-w-0 pt-10 lg:pt-20 lg:pb-6">
          <h2 id="componi-titolo" className="titolo titolo-xl">
            Componi
            <br />
            la tua
          </h2>
          <p className="mt-5 max-w-[40ch] text-[1.08rem] leading-snug">
            {IMPASTI.length} impasti, {BASI.length} basi, {INGREDIENTI.length} ingredienti con la provenienza scritta. Ne scegli fino a {MAX_INGREDIENTI} e vedi il prezzo salire riga per
            riga.
          </p>
          <Link href="/componi" className="btn btn-nero mt-7 min-h-[58px] w-full text-[1.55rem] sm:w-auto sm:px-9">
            Componi la tua pizza
          </Link>
        </div>
      </div>
    </section>
  );
}
