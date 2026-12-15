"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Plus, ArrowCounterClockwise } from "@phosphor-icons/react";
import { VINI } from "@data/vini";
import { CASSA } from "@data/spedizioni";
import { Bottiglia } from "../Bottiglia";
import { CassaIllustrata } from "./CassaIllustrata";
import { contoCassa } from "@/lib/carrello";
import { euro } from "@/lib/soldi";
import { useIdratato, useNegozio } from "@/lib/store";
import { caricaGsap, movimentoRidotto } from "@/lib/gsap";
import { useAvviso, volaNelCarrello } from "@/lib/vola";

/** "Componi la tua cassa da 6": si tocca (o si trascina) una bottiglia e va nel primo posto libero. */
export function ComponiCassa() {
  const pronto = useIdratato((s) => s.pronto);
  const cassa = useNegozio((s) => s.cassa);
  const setCassa = useNegozio((s) => s.setCassa);
  const mettiCassa = useNegozio((s) => s.mettiCassa);
  const pieni = pronto ? cassa : [];
  const c = contoCassa(pieni);
  const zonaCassa = useRef<HTMLDivElement>(null);
  const volo = useRef<{ da: DOMRect; posto: number } | null>(null);
  const [sopra, setSopra] = useState(false);

  const metti = (slug: string, origine?: Element | null) => {
    if (pieni.length >= CASSA.posti) return;
    if (origine) volo.current = { da: origine.getBoundingClientRect(), posto: pieni.length };
    setCassa([...pieni, slug]);
  };

  // FLIP: il tappo nuovo parte dalla bottiglia toccata e atterra nel suo scomparto
  useLayoutEffect(() => {
    const v = volo.current;
    volo.current = null;
    if (!v || movimentoRidotto() || !zonaCassa.current) return;
    const el = zonaCassa.current.querySelector<HTMLElement>(`[data-posto="${v.posto}"]`);
    if (!el) return;
    const a = el.getBoundingClientRect();
    const dx = v.da.left + v.da.width / 2 - (a.left + a.width / 2);
    const dy = v.da.top + v.da.height * 0.12 - (a.top + a.height / 2);
    caricaGsap().then(({ gsap }) => {
      gsap.fromTo(
        el,
        { x: dx, y: dy, scale: 0.7, rotation: -25 },
        { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.75, ease: "power3.inOut" },
      );
    });
  }, [cassa]);

  const togli = (i: number) => setCassa(pieni.filter((_, k) => k !== i));

  const nelCarrello = () => {
    if (!c.completa) return;
    mettiCassa(pieni);
    useAvviso.getState().mostra(`Cassa da 6 nel carrello: risparmi ${euro(c.sconto)}`);
    volaNelCarrello(zonaCassa.current?.querySelector("svg") ?? null);
  };

  const conteggio = pieni.reduce<Record<string, number>>((m, s) => ({ ...m, [s]: (m[s] ?? 0) + 1 }), {});

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:col-span-6" aria-label="Bottiglie da mettere nella cassa">
        {VINI.map((v) => (
          <li key={v.slug} className="ruota flex flex-col items-center text-center">
            <button
              type="button"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData("text/plain", v.slug);
                e.dataTransfer.effectAllowed = "copy";
              }}
              onClick={(e) => metti(v.slug, e.currentTarget.querySelector("svg"))}
              disabled={c.mancano === 0}
              className="flex w-full cursor-grab flex-col items-center rounded-md p-2 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-50"
              aria-label={`Metti ${v.breve} ${v.annata} nella cassa, ${euro(v.prezzo)}`}
            >
              <Bottiglia vino={v} id="cassa" className="h-40 w-auto" />
              <span className="mt-3 font-[family-name:var(--f-titolo)] text-[1.1rem] leading-tight font-medium">
                {v.breve} <span className="annata text-rosso">{v.annata}</span>
              </span>
              <span className="num mt-1 text-[0.9375rem] text-inchiostro-2">{euro(v.prezzo)}</span>
              <span className="mt-2 inline-flex min-h-9 items-center gap-1 text-[0.875rem] font-medium text-rosso">
                <Plus size={14} weight="light" aria-hidden /> Metti nella cassa
                {conteggio[v.slug] ? <span className="num ml-1 rounded-full bg-rosso px-1.5 text-carta">{conteggio[v.slug]}</span> : null}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="lg:col-span-6">
        <div className="lg:sticky lg:top-[calc(var(--header)+2rem)]">
          <div
            ref={zonaCassa}
            onDragOver={(e) => {
              e.preventDefault();
              setSopra(true);
            }}
            onDragLeave={() => setSopra(false)}
            onDrop={(e) => {
              e.preventDefault();
              setSopra(false);
              const slug = e.dataTransfer.getData("text/plain");
              if (VINI.some((v) => v.slug === slug)) metti(slug);
            }}
            className={`rounded-lg p-3 transition-[background-color,outline-color] ${sopra ? "bg-carta-2 outline-2 outline-rosso outline-dashed" : ""}`}
          >
            <CassaIllustrata pieni={pieni} onTogli={togli} />
          </div>

          <div className="mt-6" aria-live="polite">
            <div className="flex items-baseline justify-between gap-4">
              <p className="titolo t-m">
                {c.completa ? (
                  <>Cassa completa.</>
                ) : pieni.length === 0 ? (
                  <>Tocca una bottiglia o trascinala qui.</>
                ) : (
                  <>
                    Ancora <span className="num">{c.mancano}</span> {c.mancano === 1 ? "bottiglia" : "bottiglie"} per lo sconto.
                  </>
                )}
              </p>
              <p className="num text-[0.9375rem] text-inchiostro-2">
                <span className="num">{pieni.length}</span>/6
              </p>
            </div>
            <div className="mt-3 grid grid-cols-6 gap-1" aria-hidden>
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i} className={`h-1 transition-colors duration-500 ${i < pieni.length ? "bg-vigna" : "bg-carta-3"}`} />
              ))}
            </div>
            <dl className="num mt-5 space-y-1 text-[0.9375rem]">
              <div className="flex justify-between">
                <dt>Bottiglie</dt>
                <dd>{euro(c.pieno)}</dd>
              </div>
              <div className={`flex justify-between ${c.completa ? "text-vigna" : "text-matita"}`}>
                <dt>Sconto cassa (10%)</dt>
                <dd>{c.completa ? euro(-c.sconto) : `${euro(-Math.round(c.pieno * 0.1))} a cassa piena`}</dd>
              </div>
              <div className="flex justify-between border-t border-[var(--linea)] pt-2 text-[1.125rem] font-semibold">
                <dt>Totale cassa</dt>
                <dd>{euro(c.totale)}</dd>
              </div>
            </dl>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button type="button" onClick={nelCarrello} aria-disabled={!c.completa} className="btn btn-rosso flex-1 sm:flex-none">
                {c.completa ? `Metti la cassa nel carrello · ${euro(c.totale)}` : "Riempi i 6 posti per aggiungerla"}
              </button>
              {pieni.length > 0 && (
                <button type="button" onClick={() => setCassa([])} className="link inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem]">
                  <ArrowCounterClockwise size={16} weight="light" aria-hidden /> Svuota
                </button>
              )}
            </div>
            <p className="mt-3 text-[0.8125rem] text-matita">Tocca un tappo nella cassa per toglierlo. Puoi mettere anche sei bottiglie uguali.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
