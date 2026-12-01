"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const LAVORI = [
  {
    chi: "Videomaker o agenzia",
    job: "job_0001 · 1 video",
    colore: "bg-corallo",
    testo: "text-corallo",
    fine: 0.22,
    righe: [
      ["Costo", "400-800 € a video"],
      ["Tempi", "2-4 settimane"],
      ["Prima", "preventivo, call, brief"],
      ["Modifiche", "a pagamento"],
    ],
    stato: "In attesa del preventivo…",
  },
  {
    chi: "YBD Studio",
    job: "job_0002 · abbonamento",
    colore: "bg-lime",
    testo: "text-lime",
    fine: 1,
    righe: [
      ["Costo", "da 290 € al mese"],
      ["Tempi", "48 ore a video"],
      ["Prima", "un modulo di 2 minuti"],
      ["Modifiche", "illimitate, incluse"],
    ],
    stato: "Consegnato. Il prossimo è già in coda.",
  },
];

/** Coda di render: le due barre si riempiono mentre scorri. Una arriva, l'altra resta indietro. */
export default function Coda() {
  const radice = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const barre = gsap.utils.toArray<HTMLElement>("[data-barra]");
      const perc = gsap.utils.toArray<HTMLElement>("[data-perc]");
      const stati = gsap.utils.toArray<HTMLElement>("[data-stato]");
      const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (ridotto) {
        barre.forEach((b) => gsap.set(b, { scaleX: Number(b.dataset.barra) }));
        perc.forEach((p) => (p.textContent = `${Math.round(Number(p.dataset.perc) * 100)}%`));
        stati.forEach((s) => gsap.set(s, { opacity: 1 }));
        return;
      }
      const tl = gsap.timeline({
        scrollTrigger: { trigger: radice.current, start: "top 70%", end: "bottom 60%", scrub: 0.5 },
      });
      barre.forEach((b, i) => {
        const fine = Number(b.dataset.barra);
        const conta = { v: 0 };
        tl.fromTo(b, { scaleX: 0 }, { scaleX: fine, ease: "none", duration: 1 }, 0);
        tl.to(
          conta,
          {
            v: fine * 100,
            ease: "none",
            duration: 1,
            onUpdate: () => {
              perc[i].textContent = `${Math.round(conta.v)}%`;
            },
          },
          0,
        );
      });
      tl.fromTo(stati, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.2, stagger: 0.05 }, 0.85);
    },
    { scope: radice },
  );

  return (
    <div ref={radice} className="pannello">
      <div className="pannello-testa">
        <span className="pallini" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className="etichetta text-panna/80">Coda di render</span>
        <span className="etichetta ml-auto text-fumo">2 job</span>
      </div>
      <div className="divide-y divide-panna/10">
        {LAVORI.map((l) => (
          <div key={l.job} className="grid gap-5 p-5 md:grid-cols-[1.1fr_1.6fr] md:p-7">
            <div>
              <p className="etichetta text-fumo">{l.job}</p>
              <p className="mt-2 font-display text-[28px] font-bold leading-none tracking-tight md:text-[34px]">{l.chi}</p>
              <dl className="mono mt-5 grid grid-cols-[96px_1fr] gap-y-1.5 text-[13px]">
                {l.righe.map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-fumo">{k.toUpperCase()}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="flex flex-col justify-center">
              <div className="flex items-end justify-between">
                <span className="etichetta text-fumo">Avanzamento</span>
                <span data-perc={l.fine} className={`mono text-[44px] font-bold leading-none tabular-nums md:text-[56px] ${l.testo}`}>
                  0%
                </span>
              </div>
              <div className="relative mt-3 h-3 overflow-hidden bg-panna/10">
                <div data-barra={l.fine} className={`absolute inset-0 origin-left scale-x-0 ${l.colore}`} />
              </div>
              <p data-stato className={`mono mt-3 text-[13px] opacity-0 ${l.testo}`}>
                {l.stato}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
