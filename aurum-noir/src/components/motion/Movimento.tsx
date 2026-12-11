"use client";
// Scroll nativo (più rapido e reattivo di uno smooth scroll) + ScrollTrigger + effetti globali:
// - [data-atmo="#hex"]: lo sfondo cambia colore mentre la sezione è in vista
// - [data-rivela] ("su" | "perla" | "filetto"): ingresso allo scroll
// - [data-split]: titoli rivelati riga per riga con SplitText (maschera)
// Con prefers-reduced-motion: solo dissolvenze.
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { gsap, ScrollTrigger, SplitText, riduciMovimento } from "@/lib/gsap";

/** Blocca lo scroll della pagina (menu, carrello aperti). */
export function scrollFermo(fermo: boolean) {
  document.documentElement.style.overflow = fermo ? "hidden" : "";
}
export function scrollA(y: number | HTMLElement) {
  if (typeof y === "number")
    window.scrollTo({ top: y, behavior: "smooth" });
  else y.scrollIntoView({ behavior: "smooth" });
}

const NOIR = "#0A0A0B";

export function Movimento() {
  const pathname = usePathname();

  useEffect(() => {
    const ridotto = riduciMovimento();
    const atmo = document.getElementById("atmosfera");
    let ctx: gsap.Context | undefined;
    // le animazioni di scorrimento si preparano quando il browser è libero: prima si disegna la pagina
    let avvia = 0;
    const inattivo =
      window.requestIdleCallback ??
      ((f: () => void) => window.setTimeout(f, 250));
    const annullaInattivo = window.cancelIdleCallback ?? window.clearTimeout;
    const attesaIdle = inattivo(
      () => {
        avvia = requestAnimationFrame(() => {
          ctx = gsap.context(() => {
            // --- atmosfera per categoria ---
            if (atmo) {
              atmo.style.backgroundColor = NOIR;
              gsap.utils.toArray<HTMLElement>("[data-atmo]").forEach((sez) => {
                const colore = sez.dataset.atmo!;
                ScrollTrigger.create({
                  trigger: sez,
                  start: "top 55%",
                  end: "bottom 55%",
                  onToggle: (s) => {
                    if (s.isActive) atmo.style.backgroundColor = colore;
                    else if (!document.querySelector("[data-atmo-attivo]"))
                      atmo.style.backgroundColor = NOIR;
                  },
                });
              });
            }

            // --- ingressi ---
            gsap.utils.toArray<HTMLElement>("[data-rivela]").forEach((el) => {
              const tipo = el.dataset.rivela || "su";
              const ritardo = Number(el.dataset.ritardo || 0);
              if (ridotto) {
                gsap.to(el, {
                  opacity: 1,
                  duration: 0.5,
                  scrollTrigger: { trigger: el, start: "top 92%", once: true },
                });
                return;
              }
              const st = { trigger: el, start: "top 88%", once: true };
              if (tipo === "perla") {
                gsap.fromTo(
                  el,
                  { opacity: 1, clipPath: "circle(4% at 50% 55%)" },
                  {
                    clipPath: "circle(75% at 50% 50%)",
                    duration: 1.5,
                    ease: "expo.inOut",
                    delay: ritardo,
                    scrollTrigger: st,
                  },
                );
              } else if (tipo === "filetto") {
                gsap.fromTo(
                  el,
                  { opacity: 1, scaleX: 0, transformOrigin: "left center" },
                  {
                    scaleX: 1,
                    duration: 1.4,
                    ease: "expo.out",
                    delay: ritardo,
                    scrollTrigger: st,
                  },
                );
              } else if (tipo === "3d") {
                // la carta si alza dal tavolo: ruota in avanti in prospettiva
                gsap.fromTo(
                  el,
                  { opacity: 0, y: 110, rotationX: -38, transformPerspective: 1200, transformOrigin: "50% 0%" },
                  {
                    opacity: 1,
                    y: 0,
                    rotationX: 0,
                    duration: 1.5,
                    ease: "expo.out",
                    delay: ritardo,
                    scrollTrigger: st,
                    clearProps: "transform",
                  },
                );
              } else {
                gsap.fromTo(
                  el,
                  { opacity: 0, y: 36 },
                  {
                    opacity: 1,
                    y: 0,
                    duration: 1.1,
                    ease: "expo.out",
                    delay: ritardo,
                    scrollTrigger: st,
                  },
                );
              }
            });

            // --- titoli: ogni lettera si ribalta in 3D dal basso ---
            if (!ridotto) {
              gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
                SplitText.create(el, {
                  type: "words,chars",
                  charsClass: "car",
                  autoSplit: true,
                  onSplit: (self) => {
                    gsap.set(self.words, { perspective: 800 });
                    return gsap.from(self.chars, {
                      opacity: 0,
                      yPercent: 40,
                      rotationX: -95,
                      transformOrigin: "50% 100% -20px",
                      duration: 1.25,
                      stagger: 0.022,
                      ease: "expo.out",
                      scrollTrigger: {
                        trigger: el,
                        start: "top 88%",
                        once: true,
                      },
                    });
                  },
                });
              });

              // --- profondità: le foto ruotano piano mentre attraversano lo schermo ---
              gsap.utils.toArray<HTMLElement>("[data-profondita]").forEach((el) => {
                const forza = Number(el.dataset.profondita || 1);
                gsap.fromTo(
                  el,
                  { rotationY: -9 * forza, rotationX: 7 * forza, transformPerspective: 1400 },
                  {
                    rotationY: 9 * forza,
                    rotationX: -7 * forza,
                    ease: "none",
                    scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
                  },
                );
              });

              // --- hero: la foto si allontana in prospettiva scorrendo ---
              const hero = document.querySelector<HTMLElement>("[data-hero-foto]");
              if (hero) {
                gsap.to(hero, {
                  rotationX: 14,
                  scale: 0.86,
                  yPercent: 12,
                  opacity: 0.35,
                  transformPerspective: 1200,
                  transformOrigin: "50% 100%",
                  ease: "none",
                  scrollTrigger: { trigger: hero.closest("section"), start: "top top", end: "bottom top", scrub: 0.5 },
                });
              }
            }
          });
          ScrollTrigger.refresh();
        });
      },
      { timeout: 700 } as IdleRequestOptions,
    );
    // i font cambiano le altezze: ricalcola quando sono pronti
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    // le sezioni con content-visibility prendono la loro altezza vera solo quando vengono disegnate
    let attesa: ReturnType<typeof setTimeout> | undefined;
    const ricalcola = () => {
      clearTimeout(attesa);
      attesa = setTimeout(() => ScrollTrigger.refresh(), 150);
    };
    document.addEventListener(
      "contentvisibilityautostatechange",
      ricalcola,
      true,
    );
    return () => {
      clearTimeout(attesa);
      document.removeEventListener(
        "contentvisibilityautostatechange",
        ricalcola,
        true,
      );
      annullaInattivo(attesaIdle);
      cancelAnimationFrame(avvia);
      ctx?.revert();
    };
  }, [pathname]);

  return null;
}
