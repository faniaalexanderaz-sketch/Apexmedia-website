"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, Plus } from "@phosphor-icons/react";
import { VINI, type Vino } from "@data/vini";
import { Bottiglia } from "../Bottiglia";
import { euro } from "@/lib/soldi";
import { aggiungiBottiglia } from "@/lib/vola";
import { useScena } from "@/hooks/useScena";
import { CassaIllustrata } from "../shop/CassaIllustrata";

export function Vini() {
  const ref = useRef<HTMLElement>(null);

  useScena(ref, ({ gsap }) => {
    gsap.from(".carta-vino", {
      y: 70,
      opacity: 0,
      duration: 1.1,
      ease: "power3.out",
      stagger: 0.09,
      scrollTrigger: { trigger: ".carte-vini", start: "top 82%" },
    });
  });

  return (
    <section ref={ref} id="vini" aria-labelledby="vini-titolo" className="sezione bg-rosso text-carta">
      <div className="contenitore">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="occhiello text-oro">I vini</p>
            <h2 id="vini-titolo" className="titolo t-xl mt-5">
              Sei vini, <span className="corsivo text-tufo">da bere a tavola.</span>
            </h2>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="lead text-carta/85">Prezzi di cantina, da 12 €. Spedizione in tutta Italia in 2–3 giorni, gratis da 90 €.</p>
            <Link href="/shop" className="mt-5 inline-flex min-h-11 items-center gap-2 font-medium text-carta no-underline hover:text-oro">
              Tutto lo shop <ArrowRight size={18} weight="light" aria-hidden />
            </Link>
          </div>
        </div>

        <ul className="carte-vini -mx-[var(--margine)] mt-14 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--margine)] pb-6 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 lg:grid-cols-3">
          {VINI.map((vino) => (
            <Carta key={vino.slug} vino={vino} />
          ))}
        </ul>

        {/* invito alla cassa da 6 */}
        <Link
          href="/shop#cassa"
          className="group mt-16 grid items-center gap-8 rounded-[4px] bg-carta p-6 text-inchiostro no-underline md:grid-cols-[auto_1fr_auto] md:gap-12 md:p-8"
        >
          <CassaIllustrata pieni={[]} className="w-44 md:w-52" decorativa />
          <div>
            <p className="titolo t-l">
              Componi la tua cassa da 6 <span className="corsivo text-rosso">e paghi il 10% in meno.</span>
            </p>
            <p className="mt-2 text-inchiostro-2">Scegli le bottiglie che vuoi, anche tutte diverse. Sei Barbera d&apos;Asti fanno 81 € invece di 90.</p>
          </div>
          <span className="btn btn-rosso group-hover:bg-rosso-scuro">Riempi la cassa</span>
        </Link>
      </div>
    </section>
  );
}

function Carta({ vino }: { vino: Vino }) {
  const bott = useRef<HTMLDivElement>(null);
  return (
    <li className="carta-vino w-[78vw] max-w-[22rem] flex-none snap-center md:w-auto md:max-w-none">
      <article className="ruota group flex h-full flex-col overflow-hidden rounded-[4px] bg-carta text-inchiostro">
        <Link href={`/vini/${vino.slug}`} className="relative block aspect-[4/5] overflow-hidden no-underline" aria-label={`${vino.nome} ${vino.annata}, scheda del vino`}>
          <Image
            src={vino.foto}
            alt=""
            fill
            sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 78vw"
            quality={72}
            className="object-cover transition-transform duration-[1.2s] ease-[var(--facile)] group-hover:scale-[1.05]"
          />
          {/* note di degustazione: compaiono sulla foto al passaggio */}
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-inchiostro/90 via-inchiostro/55 to-transparent px-5 pt-16 pb-5 text-carta opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-within:opacity-100 max-md:hidden">
            <span className="matita block text-tufo">al naso</span>
            <span className="block text-[0.9375rem] leading-snug">{vino.note.naso}</span>
            <span className="matita mt-2 block text-tufo">in bocca</span>
            <span className="block text-[0.9375rem] leading-snug">{vino.note.bocca}</span>
          </span>
          <span className="absolute top-4 left-4 rounded-full bg-carta/95 px-3 py-1 text-[0.75rem] font-semibold tracking-[0.08em] uppercase">{vino.denominazione}</span>
        </Link>
        <div className="relative flex flex-1 gap-4 p-5 pt-4">
          <div ref={bott} className="-mt-28 h-44 w-[3.75rem] flex-none drop-shadow-[0_10px_12px_rgb(28_23_20/0.35)]" aria-hidden>
            <Bottiglia vino={vino} id="carta" className="h-full w-auto" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            <h3 className="font-[family-name:var(--f-titolo)] text-[1.4rem] leading-tight font-medium">
              {vino.breve} <span className="annata text-rosso">{vino.annata}</span>
            </h3>
            <p className="mt-1 text-[0.875rem] text-inchiostro-2">{vino.riga}</p>
            <div className="mt-auto flex items-center justify-between gap-2 pt-4">
              <p className="num font-[family-name:var(--f-titolo)] text-[1.5rem] leading-none whitespace-nowrap">{euro(vino.prezzo)}</p>
              <button
                type="button"
                className="btn btn-rosso btn-piccolo"
                aria-label={`Aggiungi ${vino.breve} ${vino.annata} al carrello`}
                onClick={() => aggiungiBottiglia(vino.slug, bott.current?.querySelector("svg"))}
              >
                <Plus size={16} weight="light" aria-hidden /> Aggiungi
              </button>
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}
