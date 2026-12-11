"use client";
// Smooth scroll (Lenis) + ScrollTrigger + effetti globali della pagina:
// - [data-atmo="#hex"]: lo sfondo cambia colore mentre la sezione è in vista
// - [data-rivela] ("su" | "perla" | "filetto"): ingresso allo scroll
// - [data-split]: titoli rivelati riga per riga con SplitText (maschera)
// Con prefers-reduced-motion: niente Lenis, solo dissolvenze.
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { gsap, ScrollTrigger, SplitText, riduciMovimento } from "@/lib/gsap";

let lenis: Lenis | null = null;
export function scrollFermo(fermo: boolean) {
  if (!lenis) return;
  if (fermo) lenis.stop();
  else lenis.start();
}
export function scrollA(y: number | HTMLElement) {
  if (lenis) lenis.scrollTo(y, { duration: 1.2 });
  else if (typeof y === "number")
    window.scrollTo({ top: y, behavior: "smooth" });
  else y.scrollIntoView({ behavior: "smooth" });
}

const NOIR = "#0A0A0B";

export function Movimento() {
  const pathname = usePathname();

  useEffect(() => {
    if (riduciMovimento()) return;
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis?.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // ancore interne (#sezione) con Lenis
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>(
        'a[href^="#"]',
      );
      if (!a || a.getAttribute("href") === "#") return;
      const dest = document.querySelector<HTMLElement>(a.getAttribute("href")!);
      if (!dest) return;
      e.preventDefault();
      lenis?.scrollTo(dest, { offset: -80, duration: 1.3 });
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  useEffect(() => {
    const ridotto = riduciMovimento();
    lenis?.scrollTo(0, { immediate: true, force: true });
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
