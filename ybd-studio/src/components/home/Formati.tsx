"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Laptop, Telefono } from "./Dispositivi";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FORMATI = [
  { r: "9:16", dove: "Reels, TikTok, Shorts, Storie", w: 18, h: 32 },
  { r: "4:5", dove: "Feed di Instagram e Facebook", w: 24, h: 30 },
  { r: "1:1", dove: "Feed e annunci quadrati", w: 28, h: 28 },
  { r: "16:9", dove: "YouTube, sito, presentazioni", w: 38, h: 21 },
];

/** Il laptop chiuso si apre mentre scorri, il telefono gli scivola accanto, i formati si accendono. */
export default function Formati() {
  const radice = useRef<HTMLDivElement>(null);
  const coperchio = useRef<HTMLDivElement>(null);
  const tel = useRef<HTMLDivElement>(null);
  const set = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: radice.current, start: "top 85%", end: "center 45%", scrub: 0.7 },
        });
        tl.fromTo(set.current, { rotateX: 28, scale: 0.86, y: 60 }, { rotateX: 0, scale: 1, y: 0, ease: "power2.out" }, 0)
          .fromTo(coperchio.current, { rotateX: -86 }, { rotateX: 0, ease: "power2.inOut" }, 0)
          .fromTo(tel.current, { x: 140, rotateY: -40, opacity: 0 }, { x: 0, rotateY: -12, opacity: 1, ease: "power3.out" }, 0.35)
          .fromTo("[data-formato]", { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, ease: "power2.out" }, 0.4);
      });
    },
    { scope: radice },
  );

  return (
    <div ref={radice} className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="palco relative">
        <div className="alone left-1/2 top-1/2 h-[300px] w-[80%] -translate-x-1/2 -translate-y-1/2 bg-lilla/20" aria-hidden />
        <div ref={set} className="tre-d relative">
          <Laptop slug="tessera-fedelta" titolo="Video di esempio in formato orizzontale" coperchio={coperchio} />
          <div className="tre-d absolute bottom-[-4%] right-[-2%] w-[24%]">
            <Telefono ref={tel} slug="troppa-scelta" titolo="Lo stesso video in verticale" />
          </div>
        </div>
      </div>
      <div>
        <ul className="grid grid-cols-2 gap-3">
          {FORMATI.map((f) => (
            <li key={f.r} data-formato className="rounded-[22px] bg-ink-2 p-5 ring-1 ring-panna/10">
              <div className="flex h-[40px] items-end">
                <span className="block rounded-[4px] border-2 border-lime" style={{ width: f.w, height: f.h }} aria-hidden />
              </div>
              <p className="titolo mt-4 text-[30px]">{f.r}</p>
              <p className="mt-1 text-[14px] text-fumo">{f.dove}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
