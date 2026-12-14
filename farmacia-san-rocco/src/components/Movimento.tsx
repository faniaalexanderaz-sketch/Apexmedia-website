"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// Da dove arriva ogni quadrato della croce quando si compone allo scroll (alto, sx, centro, dx, basso).
const PARTENZE = [
  { x: 0, y: -60 },
  { x: -60, y: 0 },
  { x: 0, y: 0, scale: 0 },
  { x: 60, y: 0 },
  { x: 0, y: 60 },
];

/**
 * Tutte le animazioni della pagina, in un posto solo. Poche e mirate:
 * titoli che salgono riga per riga, foto in leggero parallax, la croce che si compone.
 * Con "riduci movimento" attivo non parte niente: il contenuto è già visibile.
 */
export default function Movimento() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const split: SplitText[] = [];

      // Titoli di sezione: riga per riga quando entrano.
      const titoli = gsap.utils.toArray<HTMLElement>("[data-righe]");
      const avviaTitoli = () =>
        titoli.forEach((el) => {
          const s = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "riga" });
          split.push(s);
          gsap.from(s.lines, {
            yPercent: 105,
            duration: 1,
            ease: "expo.out",
            stagger: 0.08,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });

      document.fonts.ready.then(() => {
        avviaTitoli();
        ScrollTrigger.refresh();
      });

      gsap.utils.toArray<HTMLElement>("main [data-entra]").forEach((el) => {
        if (el.closest(".hero")) return;
        gsap.from(el, {
          y: 24,
          autoAlpha: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });

      // Parallax leggero: l'immagine è un po' più grande della cornice e scorre dentro.
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((img) => {
        const f = Number(img.dataset.parallax) || 0.06;
        const cornice = img.parentElement!;
        gsap.set(img, { scale: 1.2 });
        gsap.fromTo(
          img,
          { yPercent: -f * 100 },
          {
            yPercent: f * 100,
            ease: "none",
            scrollTrigger: { trigger: cornice, start: "top bottom", end: "bottom top", scrub: 0.6 },
          },
        );
      });

      // La croce che si compone mentre scorri.
      gsap.utils.toArray<SVGSVGElement>('[data-croce="scroll"]').forEach((c) => {
        const moduli = c.querySelectorAll("[data-modulo]");
        moduli.forEach((m, i) => {
          gsap.from(m, {
            ...PARTENZE[i],
            opacity: i === 2 ? 1 : 0,
            transformOrigin: "50% 50%",
            ease: "power2.out",
            scrollTrigger: { trigger: c, start: "top 95%", end: "top 55%", scrub: 0.8 },
          });
        });
      });

      return () => split.forEach((s) => s.revert());
    });
  });

  return null;
}
