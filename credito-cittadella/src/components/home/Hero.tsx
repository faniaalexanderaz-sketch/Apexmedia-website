"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap";
import { movimentoRidotto } from "@/lib/preferenze";
import { dopoIntro } from "../guscio/Intro";
import { Pianta } from "../segno/Pianta";
import Image from "next/image";

export function Hero() {
  const radice = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = radice.current;
    if (!el) return;
    if (movimentoRidotto()) {
      el.querySelector<HTMLElement>("[data-tenda]")?.style.setProperty("display", "none");
      return;
    }
    let ctx: gsap.Context | null = null;
    const titolo = el.querySelector<HTMLElement>("h1")!;
    // nascosto subito, animato dopo l'intro
    gsap.set(el.querySelectorAll("[data-entra]"), { opacity: 0, y: 18 });
    gsap.set(el.querySelector("[data-tenda]"), { scaleY: 1 });
    gsap.set(titolo, { opacity: 0 });

    const via = dopoIntro(() => {
      ctx = gsap.context(() => {
        const split = SplitText.create(titolo, { type: "lines", mask: "lines", linesClass: "riga" });
        gsap.set(titolo, { opacity: 1 });
        const tl = gsap.timeline();
        tl.from(split.lines, { yPercent: 105, duration: 0.95, ease: "power4.out", stagger: 0.09 })
          .to("[data-entra]", { opacity: 1, y: 0, duration: 0.7, stagger: 0.08 }, 0.35)
          .to("[data-tenda]", { scaleY: 0, duration: 1.15, ease: "power3.inOut" }, 0.1)
          .from("[data-stella] [data-traccia]", { strokeDashoffset: (_i: number, t: SVGPathElement) => t.getTotalLength(), strokeDasharray: (_i: number, t: SVGPathElement) => t.getTotalLength(), duration: 1.6, ease: "power2.inOut", stagger: 0.1 }, 0.2);
        // parallasse lentissimo della "foto"
        gsap.to("[data-parallasse]", {
          yPercent: 6,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
      }, el);
      ScrollTrigger.refresh();
    });
    return () => {
      via();
      ctx?.revert();
    };
  }, []);

  return (
    <section ref={radice} aria-labelledby="titolo-hero" className="relative overflow-hidden bg-sole">
      <div data-stella className="pointer-events-none absolute top-[-6rem] left-[-14rem] hidden h-[44rem] w-[44rem] text-ottone opacity-40 lg:block">
        <Pianta className="h-full w-full" spessore={0.8} />
      </div>
      <div className="contenitore griglia relative items-end gap-y-12 pt-12 pb-20 md:pt-20 lg:pb-28">
        <div className="col-span-12 lg:col-span-7 lg:pb-10">
          <p data-entra className="occhiello">Palazzo Merlani · Via dei Mercanti di Lana 12</p>
          <h1 id="titolo-hero" className="display mt-6 max-w-[15ch] text-notte">
            La tua filiale nel centro di Alessandria. <em className="font-normal text-ottone-testo italic">Prenota</em> e salta la coda.
          </h1>
          <p data-entra className="introduzione mt-8">
            Scegli il giorno e l&apos;ora per parlare con un consulente, oppure prendi il numero per lo sportello dal telefono e arriva quando tocca a te.
          </p>
          <div data-entra className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href="/prenota" className="btn btn-primario">
              Prenota un appuntamento
            </Link>
            <Link href="/ticket" className="link text-[1.0625rem]">
              Prendi il numero per lo sportello
            </Link>
          </div>
        </div>
        <figure className="col-span-12 sm:col-span-8 sm:col-start-3 lg:col-span-5 lg:col-start-8">
          <div className="relative aspect-[4/5]">
            <div className="absolute inset-x-0 top-[30%] bottom-0 overflow-hidden rounded-t-[999px] bg-rosso">
              <div data-parallasse className="absolute -top-[20%] left-1/2 w-[130%] -translate-x-1/2 text-ottone-chiaro opacity-50">
                <Pianta className="h-full w-full" spessore={1.2} />
              </div>
            </div>
            <Image
              src="/img/coppia.webp"
              alt="Una coppia sorridente mostra le chiavi della prima casa"
              width={885}
              height={945}
              priority
              sizes="(min-width: 1024px) 40vw, (min-width: 640px) 66vw, 92vw"
              className="absolute bottom-0 left-1/2 w-[96%] max-w-none -translate-x-1/2"
            />
            <Link
              href="/conti/under-35"
              className="absolute top-[24%] -left-2 grid h-28 w-28 rotate-[-10deg] place-content-center rounded-full bg-ottone-chiaro text-center text-notte shadow-[0_18px_30px_-16px_rgba(18,38,63,0.6)] transition-transform duration-300 hover:rotate-0 sm:-left-6 sm:h-32 sm:w-32"
            >
              <span className="font-serif text-[2.4rem] leading-none sm:text-[2.8rem]">0 €</span>
              <span className="mt-1 text-[0.8rem] leading-tight font-semibold">Conto
                <br />
                Under 35</span>
            </Link>
            <Link
              href="/mutuo?giovane=1"
              className="absolute right-0 bottom-[8%] max-w-[13rem] rounded-[6px] bg-carta p-4 text-notte shadow-[0_24px_40px_-20px_rgba(18,38,63,0.55)] transition-transform duration-300 hover:-translate-y-1 sm:-right-4"
            >
              <span className="block text-[0.8rem] font-semibold tracking-[0.1em] text-ottone-testo uppercase">Mutuo Primo Passo</span>
              <span className="mt-1 block font-serif text-[1.9rem] leading-none">−0,30%</span>
              <span className="mt-1 block text-[0.9rem] text-muto">sul tasso, sotto i 36 anni</span>
            </Link>
            <div data-tenda aria-hidden="true" className="absolute inset-0 origin-bottom bg-sole" />
          </div>
          <figcaption data-entra className="mt-3 text-[0.9375rem] text-muto">
            Foto dimostrativa: persone e banca sono inventate.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
