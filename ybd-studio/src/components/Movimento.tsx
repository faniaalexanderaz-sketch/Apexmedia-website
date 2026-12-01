"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Il "guizzo" del sito: gli elementi con data-scatto entrano a scatto (rapidi, con un piccolo
 * rimbalzo) una sola volta. data-scatto="hero" entra subito al caricamento.
 * Con "riduci movimento" attivo resta tutto fermo e visibile.
 */
export default function Movimento({ children }: { children: React.ReactNode }) {
  const radice = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const hero = gsap.utils.toArray<HTMLElement>('[data-scatto="hero"]');
        if (hero.length) {
          gsap.to(hero, {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: "back.out(2.2)",
            stagger: 0.07,
            delay: 0.15,
          });
        }
        ScrollTrigger.batch('[data-scatto]:not([data-scatto="hero"])', {
          start: "top 88%",
          once: true,
          onEnter: (el) =>
            gsap.to(el, { opacity: 1, y: 0, duration: 0.45, ease: "back.out(2)", stagger: 0.06, overwrite: true }),
        });
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-scatto]", { opacity: 1, y: 0 });
      });
    },
    { scope: radice },
  );

  return <div ref={radice}>{children}</div>;
}
