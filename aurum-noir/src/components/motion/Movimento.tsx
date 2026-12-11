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

            // --- titoli in maschera, riga per riga ---
            if (!ridotto) {
              gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
                SplitText.create(el, {
                  type: "lines",
                  mask: "lines",
                  autoSplit: true,
                  onSplit: (self) =>
                    gsap.from(self.lines, {
                      yPercent: 105,
                      duration: 1.2,
                      stagger: 0.09,
                      ease: "expo.out",
                      scrollTrigger: {
                        trigger: el,
                        start: "top 88%",
                        once: true,
                      },
                    }),
                });
              });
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
