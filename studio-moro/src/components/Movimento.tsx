"use client";

import { useEffect } from "react";
import { caricaGsap, dopoInterazione, movimentoRidotto, quandoLibero, setLenis } from "@/lib/gsap";
import { useStato } from "./Stato";

/**
 * Movimento di pagina, lento e strutturato: Lenis, titoli per righe (SplitText), foto che si
 * aprono con la curva del sorriso, ritratti in leggero parallasse, linea del percorso che si
 * disegna. Solo transform, opacity e clip-path. Con movimento ridotto non parte niente.
 */
export function Movimento() {
  const { riduci } = useStato();
  useEffect(() => {
    if (riduci || movimentoRidotto()) {
      document.documentElement.classList.add("senza-movimento");
      return () => document.documentElement.classList.remove("senza-movimento");
    }
    let pulisci = () => {};
    let vivo = true;
    const annulla = dopoInterazione(() => quandoLibero(async () => {
      const [{ gsap, ScrollTrigger, SplitText }, { default: Lenis }] = await Promise.all([caricaGsap(), import("lenis")]);
      if (!vivo) return;
      const testata = document.querySelector<HTMLElement>(".testata");
      const lenis = new Lenis({ anchors: { offset: -((testata?.offsetHeight ?? 64) + 8) }, lerp: 0.1 });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      const tic = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tic);
      gsap.ticker.lagSmoothing(0);
      if (document.documentElement.classList.contains("bloccato")) lenis.stop();

      const sotto = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.9;
      const split: InstanceType<typeof SplitText>[] = [];
      const ctx = gsap.context(() => {
        // Titoli: righe che salgono dalla loro maschera.
        gsap.utils.toArray<HTMLElement>("[data-split]").forEach((t) => {
          if (!sotto(t)) return;
          split.push(
            SplitText.create(t, {
              type: "lines",
              mask: "lines",
              linesClass: "riga-split",
              autoSplit: true,
              onSplit: (s) =>
                gsap.from(s.lines, { yPercent: 105, duration: 1.05, ease: "power3.out", stagger: 0.09, scrollTrigger: { trigger: t, start: "top 86%", once: true } }),
            }),
          );
        });

        // Foto e blocchi: si aprono dal basso con un'ellisse (la curva del sorriso).
        gsap.utils.toArray<HTMLElement>("[data-rivela]").forEach((c) => {
          if (!sotto(c)) return;
          gsap.fromTo(
            c,
            { clipPath: "ellipse(60% 0% at 50% 100%)" },
            { clipPath: "ellipse(150% 140% at 50% 100%)", duration: 1.4, ease: "power3.inOut", scrollTrigger: { trigger: c, start: "top 85%", once: true } },
          );
          const img = c.querySelector("img");
          if (img) gsap.from(img, { scale: 1.1, duration: 1.8, ease: "power3.out", scrollTrigger: { trigger: c, start: "top 85%", once: true } });
        });

        // Team: parallasse leggerissimo e didascalia che scorre dentro.
        gsap.utils.toArray<HTMLElement>("[data-parallasse]").forEach((img) => {
          gsap.fromTo(img, { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
        });
        gsap.utils.toArray<HTMLElement>("[data-didascalia]").forEach((d) => {
          if (!sotto(d)) return;
          gsap.from(d.children, { x: 28, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.06, scrollTrigger: { trigger: d, start: "top 92%", once: true } });
        });

        // Percorso: la linea si disegna con lo scroll e accende le tappe.
        const linea = document.querySelector<SVGPathElement>(".linea-viva");
        const tappe = document.querySelector(".percorso-tappe");
        if (linea && tappe) {
          gsap.fromTo(linea, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: tappe, start: "top 70%", end: "bottom 60%", scrub: true } });
          gsap.utils.toArray<HTMLElement>(".tappa").forEach((t) => {
            ScrollTrigger.create({
              trigger: t,
              start: "top 62%",
              end: "bottom 62%",
              onToggle: (s) => (s.isActive || s.progress === 1 ? t.setAttribute("data-attiva", "") : null),
              onLeaveBack: () => t.removeAttribute("data-attiva"),
            });
          });
        }
      });

      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      pulisci = () => {
        ctx.revert();
        split.forEach((s) => s.revert());
        gsap.ticker.remove(tic);
        lenis.destroy();
        setLenis(null);
      };
    }));
    return () => {
      vivo = false;
      annulla();
      pulisci();
    };
  }, [riduci]);
  return null;
}
