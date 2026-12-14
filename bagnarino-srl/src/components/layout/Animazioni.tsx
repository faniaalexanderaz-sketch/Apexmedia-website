"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

const EASE = "power3.out";

/**
 * Animazioni con GSAP: le parole dei titoli salgono da sotto una maschera, le foto si
 * aprono dal basso con un leggero zoom, i testi e le card entrano mentre si scorre.
 * Con "riduci movimento" non parte nulla e il CSS lascia tutto visibile.
 */
export function Animazioni() {
  const pagina = usePathname();
  useEffect(() => {
    const radice = document.documentElement;
    if (!radice.classList.contains("gsap")) return;

    const ctx = gsap.context(() => {
      // 1. Titoli: parola per parola
      const titoli = gsap.utils.toArray<HTMLElement>("main h1, main [data-rivela]");
      titoli.forEach((el) => {
        const diviso = SplitText.create(el, { type: "words", mask: "words", wordsClass: "parola" });
        gsap.set(el, { opacity: 1, y: 0 });
        el.dataset.rivela = "visto";
        const sopra = el.getBoundingClientRect().top < window.innerHeight;
        gsap.from(diviso.words, {
          yPercent: 115,
          rotate: 4,
          duration: 0.95,
          ease: "power4.out",
          stagger: 0.06,
          delay: sopra ? 0.1 : 0,
          scrollTrigger: sopra ? undefined : { trigger: el, start: "top 88%", once: true },
        });
      });

      // 2. Quello che sta sotto il titolo della prima schermata (sopratitolo, testo, pulsanti)
      gsap.utils.toArray<HTMLElement>("main .entra-subito:not(h1)").forEach((el, i) => {
        gsap.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: EASE, delay: 0.35 + i * 0.12 });
      });

      // 3. Foto: si aprono dal basso, l'immagine dentro si assesta
      gsap.utils.toArray<HTMLElement>("main .foto").forEach((foto) => {
        const img = foto.querySelector("img");
        const sopra = foto.getBoundingClientRect().top < window.innerHeight;
        const tl = gsap.timeline({
          delay: sopra ? 0.25 : 0,
          scrollTrigger: sopra ? undefined : { trigger: foto, start: "top 85%", once: true },
        });
        tl.fromTo(foto, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "power4.inOut" });
        if (img) tl.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.6, ease: EASE }, 0);
      });

      // 4. Testi, liste e sopratitoli fuori dalla prima schermata
      gsap.utils
        .toArray<HTMLElement>("main section:not(:first-child) :is(.sopratitolo, .testo-grande, .misura, .didascalia)")
        .forEach((el) => {
          gsap.from(el, { opacity: 0, y: 26, duration: 0.8, ease: EASE, scrollTrigger: { trigger: el, start: "top 90%", once: true } });
        });

      // 5. Card dei prodotti e righe dei servizi: entrano una dopo l'altra
      ScrollTrigger.batch("main .prodotto, main .faq-voce, main section ol > li", {
        start: "top 92%",
        once: true,
        onEnter: (els) =>
          gsap.from(els, {
            opacity: 0,
            y: 48,
            duration: 0.85,
            ease: EASE,
            stagger: 0.09,
            transition: "none",
            clearProps: "transform,opacity,transition",
          }),
      });

      // 6. Pulsanti principali: piccolo rimbalzo quando arrivano
      gsap.utils.toArray<HTMLElement>("main section:not(:first-child) .btn").forEach((b) => {
        gsap.from(b, { opacity: 0, scale: 0.92, y: 14, duration: 0.7, ease: "back.out(1.8)", transition: "none", clearProps: "transform,opacity,transition", scrollTrigger: { trigger: b, start: "top 94%", once: true } });
      });

      // 7. Barra del telefono: le tre bolle salgono all'apertura
      gsap.fromTo(
        ".barra-mobile a",
        { y: 90, opacity: 0, transition: "none" },
        { y: 0, opacity: 1, duration: 0.8, ease: "back.out(1.6)", stagger: 0.08, delay: 0.6, clearProps: "transform,opacity,transition" },
      );
    });

    radice.classList.add("gsap-pronto");
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [pagina]);
  return null;
}
