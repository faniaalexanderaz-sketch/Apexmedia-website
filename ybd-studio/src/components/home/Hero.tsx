"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Laptop, Telefono } from "./Dispositivi";
import Fiducia from "@/components/Fiducia";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Apertura: titolo al centro e, sotto, il "set" con un laptop e due telefoni veri (disegnati nel codice).
 * All'arrivo il laptop si apre sulla cerniera e i telefoni salgono; scorrendo il set si inclina
 * e i telefoni si allontanano; col mouse il set segue lo sguardo di pochi gradi.
 */
export default function Hero() {
  const radice = useRef<HTMLElement>(null);
  const set = useRef<HTMLDivElement>(null);
  const coperchio = useRef<HTMLDivElement>(null);
  const telS = useRef<HTMLDivElement>(null);
  const telD = useRef<HTMLDivElement>(null);
  const laptop = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // entrata
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from("[data-riga]", { yPercent: 110, duration: 1.1, stagger: 0.08 }, 0.1)
          .from("[data-su]", { y: 24, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.45)
          .from(laptop.current, { y: 120, opacity: 0, duration: 1.3 }, 0.3)
          .fromTo(coperchio.current, { rotateX: -88 }, { rotateX: 0, duration: 1.6, ease: "power3.inOut" }, 0.55)
          .from(telS.current, { y: 260, rotateZ: -14, rotateY: 30, opacity: 0, duration: 1.4 }, 0.75)
          .from(telD.current, { y: 260, rotateZ: 14, rotateY: -30, opacity: 0, duration: 1.4 }, 0.85);

        // scorrendo: il set si inclina indietro e i telefoni si aprono a ventaglio
        gsap
          .timeline({ scrollTrigger: { trigger: radice.current, start: "top top", end: "bottom top", scrub: 0.6 } })
          .to(set.current, { rotateX: 16, y: 80, scale: 0.92, ease: "none" }, 0)
          .to(telS.current, { x: "-18%", y: -60, rotateY: 22, rotateZ: -8, z: 120, ease: "none" }, 0)
          .to(telD.current, { x: "18%", y: -90, rotateY: -22, rotateZ: 8, z: 160, ease: "none" }, 0);

        // mouse: pochi gradi, morbido
        const rx = gsap.quickTo(set.current, "rotationX", { duration: 1.2, ease: "power3.out" });
        const ry = gsap.quickTo(set.current, "rotationY", { duration: 1.2, ease: "power3.out" });
        const muovi = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          ry((e.clientX / innerWidth - 0.5) * 8);
          rx(-(e.clientY / innerHeight - 0.5) * 5);
        };
        window.addEventListener("pointermove", muovi);
        return () => window.removeEventListener("pointermove", muovi);
      });
    },
    { scope: radice },
  );

  return (
    <section ref={radice} className="relative -mt-[68px] overflow-hidden pt-[68px]">
      {/* luce di fondo */}
      <div className="alone left-1/2 top-[52%] h-[520px] w-[min(1100px,140vw)] -translate-x-1/2 bg-lilla/20" aria-hidden />
      <div className="alone left-[58%] top-[64%] h-[260px] w-[420px] bg-lime/15" aria-hidden />

      <div className="wrap relative pt-14 text-center md:pt-20">
        <p data-su className="occhiello text-lime">
          Studio di produzione video · in abbonamento
        </p>
        <h1 className="titolo mx-auto mt-6 max-w-[17ch] text-[clamp(44px,7.2vw,112px)]">
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-riga className="block">
              Il reparto video
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-riga className="block">
              della tua azienda.
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-riga className="block text-lime">
              Senza doverlo assumere.
            </span>
          </span>
        </h1>
        <p data-su className="mx-auto mt-7 max-w-[56ch] text-[18px] text-fumo md:text-[21px]">
          Strategia, copione, animazione e montaggio dei video per social, pubblicità e YouTube. Un team dedicato, consegna in
          48 ore, a canone fisso da 190 € al mese.
        </p>
        <div data-su className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/prova" className="btn btn-lime !min-h-14 !px-8 !text-[17px]">
            Prova il primo video a 49 € <span className="freccia" aria-hidden>→</span>
          </Link>
          <Link href="#prezzi" className="btn btn-linea !min-h-14 !px-8 !text-[17px]">
            Guarda i prezzi
          </Link>
        </div>
        <div data-su className="mt-8 flex justify-center">
          <Fiducia className="justify-center text-panna/85" />
        </div>
      </div>

      {/* il set */}
      <div className="palco relative mx-auto mt-14 w-[min(1120px,100%-24px)] pb-24 md:mt-20 md:pb-36">
        <div ref={set} className="tre-d relative">
          <div ref={laptop} className="mx-auto w-[86%] md:w-[74%]">
            <Laptop slug="menu-ristorante" titolo="Video di esempio per un ristorante" coperchio={coperchio} />
          </div>
          <div className="tre-d absolute bottom-[-6%] left-[2%] w-[24%] md:left-[4%] md:w-[19%]">
            <Telefono ref={telS} slug="parrucchiere-prezzi" titolo="Video di esempio per un parrucchiere" fisso />
          </div>
          <div className="tre-d absolute bottom-[-10%] right-[2%] w-[26%] md:right-[5%] md:w-[20%]">
            <Telefono ref={telD} slug="black-friday" titolo="Video di esempio per un negozio online" fisso />
          </div>
        </div>
      </div>
    </section>
  );
}
