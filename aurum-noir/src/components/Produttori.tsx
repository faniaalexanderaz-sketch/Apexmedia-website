"use client";
// "I Produttori": scroll orizzontale bloccato (pinned), un pannello per origine.
// Mobile e movimento ridotto: scorrimento orizzontale nativo con aggancio.
import { useRef } from "react";
import type { ConFoto } from "@/lib/catalog/types";
import { gsap, ScrollTrigger, riduciMovimento, useGSAP } from "@/lib/gsap";
import { ProductRender } from "./product/ProductRender";

export interface Origine {
  luogo: string;
  paese: string;
  prodotto: string;
  testo: string;
  dato: string;
  visual: ConFoto;
  colore: string;
}

export function Produttori({ origini }: { origini: Origine[] }) {
  const sezione = useRef<HTMLElement>(null);
  const binario = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        if (riduciMovimento()) return;
        const b = binario.current!;
        const distanza = () => b.scrollWidth - window.innerWidth;
        const tween = gsap.to(b, {
          x: () => -distanza(),
          ease: "none",
          scrollTrigger: {
            trigger: sezione.current,
            start: "top top",
            end: () => `+=${distanza()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        // ogni pannello: il numero e il render scorrono a velocità diverse (parallasse)
        b.querySelectorAll<HTMLElement>("[data-pannello]").forEach((p) => {
          const r = p.querySelector<HTMLElement>("[data-render]");
          const foto = r?.hasAttribute("data-foto");
          gsap.fromTo(
            r,
            foto ? { xPercent: 8 } : { xPercent: 12, rotate: -4 },
            { ...(foto ? { xPercent: -8 } : { xPercent: -12, rotate: 4 }), ease: "none", scrollTrigger: { trigger: p, containerAnimation: tween, start: "left right", end: "right left", scrub: true } },
          );
        });
        return () => ScrollTrigger.refresh();
      });
    },
    { scope: sezione },
  );

  return (
    <section ref={sezione} className="relative overflow-hidden lg:h-screen" aria-labelledby="produttori-titolo">
      <div className="wrap pt-20 lg:absolute lg:inset-x-0 lg:top-[calc(var(--header-h)+32px)] lg:z-10 lg:pt-6">
        <p className="etichetta text-aurum">I Produttori</p>
        <h2 id="produttori-titolo" className="titolo mt-3 text-[clamp(2.4rem,4.5vw,4rem)]">
          Un luogo, <em>un sapere</em>.
        </h2>
      </div>
      <div ref={binario} className="scorri-x flex gap-5 overflow-x-auto px-5 pt-10 pb-16 lg:h-full lg:items-center lg:overflow-visible lg:px-[8vw] lg:pt-32 lg:pb-0" data-lenis-prevent-horizontal>
        {origini.map((o, i) => (
          <article
            key={o.luogo}
            data-pannello
            className="relative isolate flex w-[86vw] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-3xl border border-avorio/10 p-7 sm:w-[60vw] lg:h-[64vh] lg:w-[46vw] lg:p-12"
            style={{ background: `linear-gradient(160deg, ${o.colore}, #0a0a0b 85%)` }}
          >
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="etichetta text-perla">{o.paese}</p>
                <h3 className="titolo mt-3 text-[clamp(2.4rem,4vw,4.2rem)]">{o.luogo}</h3>
                <p className="mt-2 font-display text-2xl text-avorio/80 italic">{o.prodotto}</p>
              </div>
              <span className="font-display text-[clamp(3rem,6vw,6rem)] leading-none text-avorio/15">{String(i + 1).padStart(2, "0")}</span>
            </div>
            {o.visual.foto ? (
              <>
                <div data-render data-foto className="pointer-events-none absolute inset-y-0 -inset-x-[12%] -z-10">
                  <ProductRender visual={o.visual} className="h-full w-full" sizes="(min-width:1024px) 46vw, 86vw" />
                </div>
                <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(10,10,11,0.86)_0%,rgba(10,10,11,0.25)_45%,rgba(10,10,11,0.92)_100%)]" />
                <div className="min-h-[34vh] lg:min-h-0" />
              </>
            ) : (
              <div data-render className="pointer-events-none mx-auto my-4 aspect-square w-[55%] max-w-[300px] lg:absolute lg:right-[4%] lg:bottom-[6%] lg:w-[38%]">
                <ProductRender visual={o.visual} className="h-full w-full" />
              </div>
            )}
            <div className="max-w-sm lg:max-w-[55%]">
              <p className="text-[15px] leading-relaxed text-avorio/85">{o.testo}</p>
              <p className="mt-4 font-display text-xl text-perla">{o.dato}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
