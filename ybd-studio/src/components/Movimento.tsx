"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/**
 * Il movimento dei testi del sito.
 *
 * data-scatto            → entra a scatto (rapido, piccolo rimbalzo). ="hero" entra subito.
 * data-entra="..."       → un'entrata diversa per ogni frase, quando arriva sullo schermo:
 *   sinistra | destra    da un lato, con un filo di rotazione
 *   sfuma                appare piano, dal basso
 *   blur                 da sfocata a nitida, con un leggero zoom
 *   lettere              lettera per lettera, da sotto una maschera
 *   parole               parola per parola, ribaltandosi in 3D
 *   righe                riga per riga, da sotto una maschera
 *   macchina             come una macchina da scrivere
 *   parole-blur          parola per parola, ognuna dal blur
 *   accendi              le parole si accendono mentre scorri (legato allo scroll)
 *   scala                cresce da piccola
 * data-ritardo="0.2"     ritardo in secondi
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
          gsap.to(hero, { opacity: 1, y: 0, duration: 0.55, ease: "back.out(2.2)", stagger: 0.07, delay: 0.15 });
        }
        ScrollTrigger.batch('[data-scatto]:not([data-scatto="hero"])', {
          start: "top 88%",
          once: true,
          onEnter: (el) =>
            gsap.to(el, { opacity: 1, y: 0, duration: 0.45, ease: "back.out(2)", stagger: 0.06, overwrite: true }),
        });

        const divisi: SplitText[] = [];
        gsap.utils.toArray<HTMLElement>("[data-entra]").forEach((el) => {
          const tipo = el.dataset.entra;
          const delay = Number(el.dataset.ritardo ?? 0);
          const st = { trigger: el, start: "top 86%", once: true };
          gsap.set(el, { autoAlpha: 1 });
          const dividi = (type: string, mask?: "lines" | "words" | "chars") => {
            const s = new SplitText(el, { type, mask, linesClass: "riga-divisa" });
            divisi.push(s);
            return s;
          };

          switch (tipo) {
            case "sinistra":
            case "destra": {
              const d = tipo === "sinistra" ? -1 : 1;
              gsap.from(el, { x: 110 * d, rotate: 2 * d, autoAlpha: 0, duration: 1.1, delay, ease: "expo.out", scrollTrigger: st });
              break;
            }
            case "sfuma":
              gsap.from(el, { y: 30, autoAlpha: 0, duration: 1.6, delay, ease: "power2.out", scrollTrigger: st });
              break;
            case "blur":
              gsap.from(el, { filter: "blur(22px)", scale: 1.06, autoAlpha: 0, duration: 1.3, delay, ease: "power3.out", scrollTrigger: st, clearProps: "filter" });
              break;
            case "scala":
              gsap.from(el, { scale: 0.82, autoAlpha: 0, duration: 1.1, delay, ease: "back.out(1.6)", scrollTrigger: st });
              break;
            case "lettere": {
              const s = dividi("lines,chars", "lines");
              gsap.from(s.chars, { yPercent: 115, rotate: 8, duration: 0.9, delay, ease: "expo.out", stagger: 0.018, scrollTrigger: st });
              break;
            }
            case "righe": {
              const s = dividi("lines", "lines");
              gsap.from(s.lines, { yPercent: 105, duration: 1.1, delay, ease: "expo.out", stagger: 0.12, scrollTrigger: st });
              break;
            }
            case "parole": {
              const s = dividi("words");
              gsap.set(el, { perspective: 600 });
              gsap.from(s.words, {
                rotateX: -90,
                y: 24,
                autoAlpha: 0,
                transformOrigin: "50% 100%",
                duration: 0.9,
                delay,
                ease: "back.out(1.8)",
                stagger: 0.05,
                scrollTrigger: st,
              });
              break;
            }
            case "parole-blur": {
              const s = dividi("words");
              gsap.from(s.words, { filter: "blur(12px)", y: 12, autoAlpha: 0, duration: 0.8, delay, ease: "power2.out", stagger: 0.06, scrollTrigger: st });
              break;
            }
            case "macchina": {
              const s = dividi("chars");
              gsap.from(s.chars, { autoAlpha: 0, duration: 0.01, delay, stagger: 0.028, ease: "none", scrollTrigger: st });
              break;
            }
            case "accendi": {
              const s = dividi("words");
              gsap.fromTo(
                s.words,
                { opacity: 0.14 },
                { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: 0.5 } },
              );
              break;
            }
            default:
              gsap.from(el, { y: 24, autoAlpha: 0, duration: 0.8, delay, ease: "power3.out", scrollTrigger: st });
          }
        });
        return () => divisi.forEach((s) => s.revert());
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-scatto]", { opacity: 1, y: 0 });
        gsap.set("[data-entra]", { autoAlpha: 1 });
      });
    },
    { scope: radice },
  );

  return <div ref={radice}>{children}</div>;
}
