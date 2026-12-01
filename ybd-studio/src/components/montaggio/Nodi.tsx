"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const PASSI = [
  { n: "01", nome: "Ti abboni", tempo: "1 min", d: "Scegli il piano o parti dalla Prova a 49 €. Paghi con carta, senza contratti." },
  { n: "02", nome: "Mandi la richiesta", tempo: "2 min", d: "Obiettivo, stile, formato, testo dell'offerta, link e logo. Un modulo, fine." },
  { n: "03", nome: "Ricevi il video", tempo: "48 h", d: "Lo scarichi dalla tua area. Vuoi cambiare qualcosa? Le revisioni sono illimitate." },
];

/** Come funziona: tre nodi collegati. I cavi si disegnano con lo scroll, il segnale li attraversa. */
export default function Nodi() {
  const radice = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const cavi = gsap.utils.toArray<SVGPathElement>("[data-cavo]");
      const nodi = gsap.utils.toArray<HTMLElement>("[data-nodo]");
      const stati = gsap.utils.toArray<HTMLElement>("[data-stato-nodo]");
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        stati.forEach((s) => (s.textContent = "Fatto"));
        return;
      }
      cavi.forEach((c) => {
        const l = c.getTotalLength();
        gsap.set(c, { strokeDasharray: l, strokeDashoffset: l });
      });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: radice.current, start: "top 72%", end: "bottom 55%", scrub: 0.5 },
      });
      nodi.forEach((n, i) => {
        tl.fromTo(n, { borderColor: "rgba(246,241,231,0.12)" }, { borderColor: "#D4FF3A", duration: 0.2 }, i * 1);
        tl.call(
          () => {
            stati[i].textContent = "Fatto";
            stati[i].classList.add("text-lime");
          },
          [],
          i * 1 + 0.2,
        );
        if (cavi[i]) tl.to(cavi[i], { strokeDashoffset: 0, duration: 0.8, ease: "none" }, i * 1 + 0.2);
      });
      // il segnale che corre lungo i cavi, sempre
      gsap.utils.toArray<HTMLElement>("[data-segnale]").forEach((s, i) => {
        gsap.fromTo(s, { left: "0%" }, { left: "100%", duration: 1.4, ease: "power1.inOut", repeat: -1, delay: i * 0.5 });
      });
    },
    { scope: radice },
  );

  return (
    <div ref={radice} className="grid gap-0 lg:grid-cols-[1fr_80px_1fr_80px_1fr]">
      {PASSI.map((p, i) => (
        <div key={p.n} className="contents">
          <div data-nodo className="pannello flex flex-col border-2">
            <div className="pannello-testa">
              <span className="mono text-[13px] text-lime">{p.n}</span>
              <span className="etichetta text-panna/80">Nodo</span>
              <span data-stato-nodo className="etichetta ml-auto text-fumo">
                In coda
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <p className="font-display text-[30px] font-bold leading-none tracking-tight">{p.nome}</p>
              <p className="mt-3 text-fumo">{p.d}</p>
              <p className="mono mt-auto pt-6 text-[13px] text-panna/70">
                TEMPO <span className="text-lime">{p.tempo}</span>
              </p>
            </div>
          </div>
          {i < PASSI.length - 1 ? (
            <div className="relative flex h-14 items-center justify-center lg:h-auto" aria-hidden>
              {/* cavo orizzontale (computer) e verticale (telefono) */}
              <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="hidden h-3 w-full lg:block">
                <path d="M0 5 H100" stroke="rgba(246,241,231,0.15)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                <path data-cavo d="M0 5 H100" stroke="#D4FF3A" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
              </svg>
              <span data-segnale className="absolute top-1/2 hidden h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime shadow-[0_0_10px_#D4FF3A] lg:block" />
              <div className="h-full w-[2px] bg-gradient-to-b from-lime to-lime/20 lg:hidden" />
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}
