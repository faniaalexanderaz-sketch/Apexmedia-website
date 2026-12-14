"use client";

import { useEffect } from "react";
import { caricaGsap, quandoLibero } from "@/lib/gsap";

/**
 * Animazioni comuni a tutta la pagina:
 * - titoli [data-titolo="scroll"]: lettere che salgono con peso, una dopo l'altra
 * - ingredienti [data-cade]: cadono dall'alto e si posano quando la loro sezione arriva
 * Con "riduci movimento" attivo non parte niente e tutto resta fermo al suo posto.
 */
export function Movimento() {
  useEffect(() => {
    let annulla = () => {};
    let finito = false;
    quandoLibero(() => {
      caricaGsap().then(({ gsap, ScrollTrigger }) => {
        if (finito) return;
        const mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          gsap.utils.toArray<HTMLElement>('[data-titolo="scroll"]').forEach((t) => {
            // un titolo già passato (pagina ricaricata a metà) non si nasconde più
            if (t.getBoundingClientRect().bottom < 0) return;
            gsap.from(t.querySelectorAll(".l"), {
              yPercent: 115,
              rotate: () => gsap.utils.random(-14, 14),
              opacity: 0,
              duration: 0.7,
              ease: "back.out(2.4)",
              stagger: { each: 0.028 },
              scrollTrigger: { trigger: t, start: "top 88%", once: true },
            });
          });

          gsap.utils.toArray<HTMLElement>("[data-cade]").forEach((el) => {
            const zona = el.closest("section") ?? el;
            if (zona.getBoundingClientRect().bottom < 0) return;
            gsap.from(el, {
              y: () => -(window.innerHeight * 0.6 + gsap.utils.random(0, 200)),
              rotate: () => gsap.utils.random(-220, 220),
              opacity: 0,
              duration: 1.25,
              delay: Number(el.dataset.cade || 0),
              ease: "bounce.out",
              scrollTrigger: { trigger: zona, start: "top 70%", once: true },
            });
          });
        });
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
        annulla = () => mm.revert();
      });
    });
    return () => {
      finito = true;
      annulla();
    };
  }, []);
  return null;
}
