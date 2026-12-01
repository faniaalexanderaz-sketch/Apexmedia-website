"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { PIANI } from "@/lib/offerta";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// il costo a video più basso, calcolato dai piani veri (Pro: 490 € / 12 video)
const MINIMO = Math.min(...PIANI.map((p) => Math.round(p.mensile / (typeof p.videoMese === "number" ? p.videoMese : 1))));

/** Il prezzo a video che scende da 800 € a quello di YBD mentre scorri. */
export default function Confronto() {
  const radice = useRef<HTMLDivElement>(null);
  const numero = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        if (numero.current) numero.current.textContent = String(MINIMO);
        return;
      }
      const v = { n: 800 };
      gsap
        .timeline({ scrollTrigger: { trigger: radice.current, start: "top 75%", end: "center 40%", scrub: 0.6 } })
        .to(v, {
          n: MINIMO,
          ease: "power2.inOut",
          onUpdate: () => {
            if (numero.current) numero.current.textContent = String(Math.round(v.n));
          },
        }, 0)
        .fromTo("[data-taglia]", { scaleX: 0 }, { scaleX: 1, ease: "power2.inOut" }, 0.1)
        .fromTo("[data-ybd]", { opacity: 0, y: 30 }, { opacity: 1, y: 0 }, 0.6);
    },
    { scope: radice },
  );

  return (
    <div ref={radice} className="grid items-end gap-12 lg:grid-cols-2">
      <div>
        <p className="text-[15px] font-semibold text-grafite">Videomaker o agenzia</p>
        <p className="relative mt-3 inline-block whitespace-nowrap titolo text-[clamp(48px,7vw,112px)] text-grafite/70">
          400-800 €
          <span data-taglia className="absolute left-[-2%] top-1/2 h-[0.08em] w-[104%] origin-left bg-corallo-scuro" aria-hidden />
        </p>
        <p className="mt-2 text-[17px] text-grafite">a video, più preventivi, riunioni e settimane di attesa.</p>
      </div>
      <div data-ybd>
        <p className="text-[15px] font-semibold text-ink">Con YBD Studio</p>
        <p className="mt-3 titolo text-[clamp(72px,12vw,190px)] leading-[0.85] text-ink">
          <span ref={numero} className="tabular-nums">
            800
          </span>
          <span className="text-[0.45em]"> €</span>
        </p>
        <p className="mt-3 text-[17px] text-ink">
          a video col piano Pro: {PIANI[2].mensile} € al mese per {PIANI[2].videoMese} video, consegnati in 24 ore.
        </p>
      </div>
    </div>
  );
}
