"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Telefono } from "./Dispositivi";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const PASSI = [
  {
    tempo: "0-2 s",
    titolo: "Il gancio",
    testo:
      "Chi scorre decide in un attimo. La prima frase è una domanda, un numero o una promessa: mai il logo, mai «ciao a tutti».",
    nota: "Prima frase",
    punta: { top: "22%" },
    slug: "menu-ristorante",
  },
  {
    tempo: "Sempre",
    titolo: "Si capisce anche senza audio",
    testo:
      "Molti guardano col volume a zero. Ogni frase che conta è scritta sul video, grande, nel punto in cui l'occhio la cerca.",
    nota: "Testo a schermo",
    punta: { top: "48%" },
    slug: "parrucchiere-prezzi",
  },
  {
    tempo: "Ogni 1-2 s",
    titolo: "Un ritmo che tiene fino alla fine",
    testo:
      "Un cambio di scena, un numero che sale, un oggetto che entra. Il video non resta mai fermo, così l'occhio non scappa.",
    nota: "Cambio di scena",
    punta: { top: "62%" },
    slug: "incasso-bar",
  },
  {
    tempo: "Ultimi 3 s",
    titolo: "Una sola cosa da fare",
    testo:
      "Alla fine una richiesta chiara: prenota, scrivici, compra. Una, non tre. È lì che il video diventa un cliente.",
    nota: "Azione finale",
    punta: { top: "80%" },
    slug: "black-friday",
  },
];

export default function Anatomia() {
  const radice = useRef<HTMLElement>(null);
  const tel = useRef<HTMLDivElement>(null);
  const [passo, setPasso] = useState(0);
  const passoRif = useRef(0);

  useGSAP(
    () => {
      const testi = gsap.utils.toArray<HTMLElement>("[data-passo]");
      const note = gsap.utils.toArray<HTMLElement>("[data-nota]");
      const barre = gsap.utils.toArray<HTMLElement>("[data-avanzo]");
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // ogni passo entra in un modo diverso: da destra, dal blur, dal basso ruotando, crescendo
        const entrate: gsap.TweenVars[] = [
          {},
          { x: 80, y: 0 },
          { filter: "blur(18px)", y: 0, scale: 1.05 },
          { y: 60, rotateX: -50, transformOrigin: "50% 100%" },
        ];
        testi.slice(1).forEach((t, k) => gsap.set(t, { autoAlpha: 0, ...entrate[k + 1] }));
        gsap.set(note, { autoAlpha: 0, x: -20 });
        const tl = gsap.timeline({
          defaults: { ease: "power3.inOut" },
          scrollTrigger: {
            trigger: radice.current,
            start: "top top",
            end: `+=${PASSI.length * 100}%`,
            pin: true,
            scrub: 0.6,
            onUpdate: (st) => {
              const i = Math.min(PASSI.length - 1, Math.floor(st.progress * PASSI.length * 0.999));
              if (i !== passoRif.current) {
                passoRif.current = i;
                setPasso(i);
              }
            },
          },
        });
        tl.fromTo(tel.current, { rotateY: -18, rotateX: 6 }, { rotateY: 14, rotateX: -4, duration: PASSI.length, ease: "none" }, 0);
        PASSI.forEach((_, i) => {
          tl.to(barre[i], { scaleX: 1, duration: 1, ease: "none" }, i);
          tl.to(note[i], { autoAlpha: 1, x: 0, duration: 0.25 }, i + 0.1);
          if (i > 0) {
            tl.to(testi[i - 1], { autoAlpha: 0, x: i % 2 ? -60 : 0, y: i % 2 ? 0 : -40, filter: "blur(6px)", duration: 0.3 }, i);
            tl.to(testi[i], { autoAlpha: 1, x: 0, y: 0, scale: 1, rotateX: 0, filter: "blur(0px)", duration: 0.4 }, i + 0.08);
            tl.to(note[i - 1], { autoAlpha: 0, duration: 0.2 }, i);
          }
        });
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(note[0], { autoAlpha: 1 });
      });
    },
    { scope: radice },
  );

  return (
    <section ref={radice} className="relative h-[100svh] overflow-hidden bg-ink" aria-labelledby="anatomia-titolo">
      <div className="alone left-[55%] top-[30%] h-[460px] w-[460px] bg-lime/10" aria-hidden />
      <div className="wrap grid h-full grid-rows-[auto_1fr] gap-6 pb-8 pt-24 md:grid-cols-[1fr_minmax(0,420px)] md:grid-rows-1 md:items-center md:gap-16 md:py-0">
        <div className="order-2 md:order-1">
          <p className="occhiello text-lime">Anatomia di un video che vende</p>
          <h2 id="anatomia-titolo" className="sr-only">
            Anatomia di un video che vende
          </h2>
          {/* avanzamento */}
          <div className="mt-5 flex gap-2" aria-hidden>
            {PASSI.map((p) => (
              <div key={p.titolo} className="h-[3px] flex-1 overflow-hidden rounded-full bg-panna/12">
                <div data-avanzo className="h-full origin-left scale-x-0 bg-lime" />
              </div>
            ))}
          </div>
          <div className="relative mt-8 min-h-[250px] md:mt-12 md:min-h-[330px]">
            {PASSI.map((p, i) => (
              <div key={p.titolo} data-passo className="absolute inset-x-0 top-0" aria-hidden={passo !== i}>
                <p className="text-[15px] font-semibold text-fumo">
                  <span className="mr-3 text-lime">{String(i + 1).padStart(2, "0")}</span>
                  {p.tempo}
                </p>
                <p className="titolo mt-4 text-[clamp(36px,5vw,72px)]">{p.titolo}</p>
                <p className="mt-5 max-w-[46ch] text-[17px] text-fumo md:text-[20px]">{p.testo}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="palco order-1 flex items-center justify-center md:order-2">
          <div className="relative w-[44%] min-w-[150px] max-w-[340px] md:w-full">
            <Telefono ref={tel} slug={PASSI[passo].slug} titolo={PASSI[passo].titolo} fisso />
            {/* etichette che indicano il punto del video */}
            {PASSI.map((p) => (
              <div
                key={p.nota}
                data-nota
                className="pointer-events-none absolute left-[-4%] hidden -translate-x-full items-center gap-2 lg:flex"
                style={{ top: p.punta.top }}
                aria-hidden
              >
                <span className="whitespace-nowrap rounded-full border border-lime/50 bg-ink/80 px-3 py-1 text-[13px] font-semibold text-lime backdrop-blur">
                  {p.nota}
                </span>
                <span className="h-px w-12 bg-lime" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
