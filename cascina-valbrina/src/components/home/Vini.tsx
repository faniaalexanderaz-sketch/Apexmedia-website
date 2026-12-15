"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Plus } from "@phosphor-icons/react";
import { VINI } from "@data/vini";
import { Bottiglia } from "../Bottiglia";
import { euro } from "@/lib/soldi";
import { aggiungiBottiglia } from "@/lib/vola";
import { useScena } from "@/hooks/useScena";
import { CassaIllustrata } from "../shop/CassaIllustrata";

export function Vini() {
  const ref = useRef<HTMLElement>(null);
  const [vista, setVista] = useState(0);
  const v = VINI[vista];

  useScena(ref, ({ gsap }) => {
    gsap.from(".scaffale-bottiglia", {
      y: 60,
      opacity: 0,
      duration: 1.1,
      ease: "power3.out",
      stagger: 0.08,
      scrollTrigger: { trigger: ".scaffale", start: "top 80%" },
    });
  });

  return (
    <section ref={ref} id="vini" aria-labelledby="vini-titolo" className="sezione">
      <div className="contenitore">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="occhiello text-rosso">Vini</p>
            <h2 id="vini-titolo" className="titolo t-xl mt-5">
              Sei vini, <span className="corsivo">da bere a tavola.</span>
            </h2>
          </div>
          <p className="lead lg:col-span-4 lg:col-start-9">
            Prezzi in cantina, spedizione in tutta Italia in 2–3 giorni, gratis da 90 €. Passa sopra una bottiglia per leggere le note di Lucia.
          </p>
        </div>

        <ul className="scaffale -mx-[var(--margine)] mt-14 flex snap-x snap-mandatory gap-2 overflow-x-auto px-[var(--margine)] pb-4 lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-6 lg:overflow-visible lg:px-0">
          {VINI.map((vino, i) => (
            <Voce key={vino.slug} i={i} attiva={vista === i} onVedi={() => setVista(i)} />
          ))}
        </ul>
        {/* la mensola */}
        <div className="filo -mt-4 hidden h-[2px] bg-inchiostro/70 lg:block" aria-hidden />

        {/* taccuino delle note: segue la bottiglia sotto il mouse o il focus */}
        <div className="mt-8 hidden gap-10 lg:grid lg:grid-cols-12" aria-live="polite">
          <div className="lg:col-span-4">
            <p className="matita">note di degustazione</p>
            <p className="titolo t-l mt-2">
              {v.breve} <span className="annata text-rosso">{v.annata}</span>
            </p>
            <p className="mt-2 text-inchiostro-2">{v.vitigno}</p>
          </div>
          <dl className="grid gap-4 lg:col-span-5 lg:grid-cols-3">
            {(["vista", "naso", "bocca"] as const).map((k) => (
              <div key={k}>
                <dt className="occhiello text-inchiostro-2">{k}</dt>
                <dd className="mt-1.5 text-[0.9375rem]">{v.note[k]}</dd>
              </div>
            ))}
          </dl>
          <div className="lg:col-span-3">
            <p className="occhiello text-inchiostro-2">a tavola con</p>
            <p className="mt-1.5 text-[0.9375rem]">{v.abbinamenti.join(", ")}.</p>
          </div>
        </div>

        {/* invito alla cassa da 6 */}
        <Link href="/shop#cassa" className="group mt-[var(--ritmo)] grid items-center gap-8 border-y border-inchiostro py-8 no-underline md:grid-cols-[auto_1fr_auto] md:gap-12">
          <CassaIllustrata pieni={[]} className="w-48 md:w-56" decorativa />
          <div>
            <p className="titolo t-l">
              Componi la tua cassa da 6 <span className="corsivo text-rosso">e paghi il 10% in meno.</span>
            </p>
            <p className="mt-2 text-inchiostro-2">Scegli le bottiglie che vuoi, anche tutte diverse. Una cassa piena di Barbera d&apos;Asti fa 81 € invece di 90.</p>
          </div>
          <span className="btn btn-rosso group-hover:bg-rosso-scuro">Riempi la cassa</span>
        </Link>
      </div>
    </section>
  );
}

function Voce({ i, attiva, onVedi }: { i: number; attiva: boolean; onVedi: () => void }) {
  const vino = VINI[i];
  const ref = useRef<HTMLDivElement>(null);
  return (
    <li className="scaffale-bottiglia w-[62vw] max-w-[16rem] flex-none snap-center sm:w-[40vw] lg:w-auto" onMouseEnter={onVedi} onFocus={onVedi}>
      <article className="ruota flex h-full flex-col">
        <Link href={`/vini/${vino.slug}`} className="block no-underline" aria-label={`${vino.nome} ${vino.annata}, scheda del vino`}>
          <div ref={ref} className="flex h-[19rem] items-end justify-center lg:h-[21rem]">
            <Bottiglia vino={vino} id="scaffale" className={`h-full w-auto transition-opacity duration-500 ${attiva ? "" : "lg:opacity-[0.88]"}`} />
          </div>
        </Link>
        <div className="mt-6 flex flex-1 flex-col">
          <h3 className="font-[family-name:var(--f-titolo)] text-[1.35rem] leading-tight font-medium">
            {vino.breve} <span className="annata text-rosso">{vino.annata}</span>
          </h3>
          <p className="mt-1 text-[0.875rem] text-inchiostro-2">{vino.denominazione}</p>
          <p className="mt-2 text-[0.875rem] lg:hidden">
            {vino.note.naso} {vino.note.bocca}
          </p>
          <div className="mt-auto flex items-center justify-between gap-2 pt-4">
            <p className="num text-[1.0625rem] font-medium">{euro(vino.prezzo)}</p>
            <button
              type="button"
              className="btn-icona border-inchiostro hover:bg-rosso hover:text-carta"
              aria-label={`Aggiungi ${vino.breve} ${vino.annata} al carrello`}
              onClick={() => aggiungiBottiglia(vino.slug, ref.current?.querySelector("svg"))}
            >
              <Plus size={18} weight="light" aria-hidden />
            </button>
          </div>
        </div>
      </article>
    </li>
  );
}
