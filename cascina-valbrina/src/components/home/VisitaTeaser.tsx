"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { ESPERIENZE } from "@data/esperienze";
import { euro } from "@/lib/soldi";

const ore = (m: number) => (m < 120 ? `${m} min` : `${m / 60} ore`);

/** Le tre esperienze come una carta dei vini: righe, non card. La foto cambia con la riga scelta. */
export function VisitaTeaser() {
  const [i, setI] = useState(0);
  return (
    <section id="visita" aria-labelledby="visita-titolo" className="sezione bg-vigna text-carta">
      <div className="contenitore grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="occhiello text-oro">Visita la cantina</p>
          <h2 id="visita-titolo" className="titolo t-xl mt-5">
            Vieni ad <span className="corsivo text-tufo">assaggiare.</span>
          </h2>
          <p className="lead mt-6 max-w-[30rem] text-carta/85">
            Gruppi di 12 persone al massimo, con Lucia o con suo padre Pietro. Dal martedì alla domenica, in italiano o in inglese.
          </p>
          <div className="foto relative mt-10 aspect-[16/10] overflow-hidden rounded-[4px] lg:aspect-[4/5]">
            {ESPERIENZE.map((e, k) => (
              <Image key={e.slug} src={e.foto} alt="" fill sizes="35vw" quality={60} className={`object-cover transition-opacity duration-700 ${k === i ? "opacity-100" : "opacity-0"}`} />
            ))}
          </div>
        </div>
        <div className="lg:col-span-6 lg:col-start-7 lg:pt-24">
          <ul className="border-t border-carta/40">
            {ESPERIENZE.map((e, k) => (
              <li key={e.slug} className="border-b border-carta/40" onMouseEnter={() => setI(k)} onFocus={() => setI(k)}>
                <Link href={`/visita?esperienza=${e.slug}`} className="group grid gap-3 py-7 no-underline md:grid-cols-[1fr_auto] md:gap-8">
                  <div>
                    <h3 className="titolo t-m transition-colors group-hover:text-oro">{e.nome}</h3>
                    <p className="num mt-2 text-[0.9375rem] text-carta/70">
                      {ore(e.durata)} · turni alle {e.turni.join(", ")}
                    </p>
                    <ul className="mt-3 space-y-1 text-[0.9375rem]">
                      {e.cosa.map((c) => (
                        <li key={c} className="flex gap-2">
                          <span aria-hidden className="text-tufo">—</span>
                          {c}
                        </li>
                      ))}
                    </ul>
                    {e.slug === "pranzo" && <p className="matita mt-3 text-tufo">solo da maggio a ottobre</p>}
                  </div>
                  <div className="flex items-center gap-4 md:flex-col md:items-end md:justify-between">
                    <p className="num font-[family-name:var(--f-titolo)] text-[1.75rem] leading-none">
                      {euro(e.prezzo, false)}
                      <span className="block text-right font-[family-name:var(--f-testo)] text-[0.75rem] text-carta/70">a persona</span>
                    </p>
                    <span className="inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium text-oro">
                      Scegli la data <ArrowRight size={16} weight="light" aria-hidden className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-[0.9375rem]">
            Un compleanno, una cena aziendale, un matrimonio sotto il noce?{" "}
            <Link href="/visita#eventi" className="link font-medium text-carta">
              Chiedici un evento privato
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
