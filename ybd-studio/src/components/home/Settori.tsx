"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { PORTFOLIO, SETTORI, durataTesto, type Lavoro, type Settore } from "@/lib/portfolio";
import { STILI } from "@/lib/offerta";
import { Telefono } from "./Dispositivi";
import Lettore from "@/components/Lettore";

gsap.registerPlugin(useGSAP);

const CON_MARCHI = ["apple-trucchi", "lancio-gioco", "temu-gioco"];

const SPIEGAZIONE: Record<Settore, string> = {
  ristoranti:
    "Menu, piatti del giorno, serate, fidelizzazione. Video che fanno venire voglia di prenotare stasera, non la settimana prossima.",
  beauty:
    "Prezzi nuovi, trattamenti, agenda da riempire. Video che spiegano il valore del servizio prima ancora del prezzo.",
  negozi:
    "Sconti, lanci, prodotti in evidenza. Video pensati per gli annunci, con l'offerta chiara nei primi secondi.",
  tech: "App, prodotti, lanci. Video che fanno capire cosa fa il tuo prodotto in 30 secondi, anche a chi non lo conosce.",
  professionisti:
    "Consulenti, commercialisti, formatori. Video che spiegano un concetto difficile in un minuto e ti fanno riconoscere come quello che ne sa.",
};

/** Il portfolio per settore: tre telefoni a ventaglio in 3D che si ricompongono a ogni cambio. */
export default function Settori() {
  const radice = useRef<HTMLDivElement>(null);
  const [settore, setSettore] = useState<Settore>("ristoranti");
  const [aperto, setAperto] = useState<Lavoro | null>(null);
  // in home niente video con marchi di altri (Apple, GTA, Temu): restano nella pagina Portfolio
  const lavori = PORTFOLIO.filter((l) => l.settore === settore && !CON_MARCHI.includes(l.slug)).slice(0, 3);

  useGSAP(
    () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo("[data-cambio]", { x: -40, filter: "blur(10px)", opacity: 0 }, { x: 0, filter: "blur(0px)", opacity: 1, duration: 0.8, stagger: 0.1, ease: "expo.out", clearProps: "filter" });
      gsap.fromTo("[data-voce]", { x: 30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, stagger: 0.07, delay: 0.2, ease: "power3.out" });
      const tel = gsap.utils.toArray<HTMLElement>("[data-ventaglio]");
      const n = tel.length;
      gsap.fromTo(
        tel,
        { y: 140, rotateY: 0, rotateZ: 0, opacity: 0 },
        {
          y: (i) => (i === Math.floor(n / 2) && n === 3 ? -24 : 0),
          rotateY: (i) => (n === 1 ? 0 : (i - (n - 1) / 2) * -18),
          rotateZ: (i) => (n === 1 ? 0 : (i - (n - 1) / 2) * 4),
          opacity: 1,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.08,
        },
      );
    },
    { scope: radice, dependencies: [settore], revertOnUpdate: true },
  );

  return (
    <div ref={radice}>
      <div role="tablist" aria-label="Scegli il settore" className="flex flex-wrap gap-2">
        {SETTORI.map((s) => (
          <button
            key={s.id}
            role="tab"
            type="button"
            aria-selected={settore === s.id}
            onClick={() => setSettore(s.id)}
            className={`min-h-12 rounded-full px-5 text-[15px] font-semibold transition-[background-color,color,transform] duration-200 hover:-translate-y-0.5 ${
              settore === s.id ? "bg-panna text-ink" : "bg-ink-2 text-panna ring-1 ring-panna/12"
            }`}
          >
            {s.nome}
          </button>
        ))}
      </div>

      <div className="mt-10 grid items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
        <div>
          <p data-cambio className="titolo text-[clamp(32px,3.8vw,52px)]">{SETTORI.find((s) => s.id === settore)?.nome}</p>
          <p data-cambio className="mt-5 max-w-[44ch] text-[18px] text-fumo">{SPIEGAZIONE[settore]}</p>
          <ul className="mt-8 divide-y divide-panna/10 border-y border-panna/10">
            {lavori.map((l) => (
              <li key={l.slug} data-voce>
                <button
                  type="button"
                  onClick={() => setAperto(l)}
                  className="group flex min-h-16 w-full items-center gap-4 py-3 text-left"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-lime text-ink transition-transform duration-200 group-hover:scale-110">
                    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" aria-hidden>
                      <path d="M6 4l10 6-10 6z" fill="currentColor" />
                    </svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{l.titolo}</span>
                    <span className="block text-[14px] text-fumo">
                      {STILI.find((s) => s.slug === l.stile)?.nome} · {durataTesto(l.durata)} · con audio
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="palco relative flex h-[440px] items-end justify-center gap-[3%] md:h-[600px]">
          <div className="alone bottom-0 left-1/2 h-[200px] w-[80%] -translate-x-1/2 bg-lilla/20" aria-hidden />
          {lavori.map((l) => (
            <button
              key={`${settore}-${l.slug}`}
              type="button"
              data-ventaglio
              onClick={() => setAperto(l)}
              className="tre-d w-[31%] max-w-[230px] transition-[filter] duration-200 hover:brightness-110"
              aria-label={`Guarda con audio: ${l.titolo}`}
            >
              <Telefono slug={l.slug} titolo={l.titolo} />
            </button>
          ))}
        </div>
      </div>
      <Lettore lavoro={aperto} onChiudi={() => setAperto(null)} />
    </div>
  );
}
