"use client";

import { useEffect } from "react";

/**
 * Tutto il movimento del sito, in un posto solo (GSAP):
 * [data-intro]            apertura: lettere di NOLO che salgono, alone che si accende
 * [data-intro-foto]       foto dell'hero che entra con un leggero zoom indietro
 * [data-lettere]          titolo dell'hero lettera per lettera, poi la parte rossa si accende (.acceso)
 * [data-righe]            titolo con .riga > span: entra riga per riga dal basso, con maschera
 * [data-sale]             blocco che sale e appare
 * [data-conta="27"]       numero che conta fino al valore (data-prima / data-dopo attorno)
 * Con "riduci movimento" non si muove niente: tutto è già visibile.
 */
export default function Movimento() {
  useEffect(() => {
    let annulla = () => {};
    let fermo = false;
    // GSAP si carica subito dopo il primo disegno: la pagina compare prima, il movimento arriva un attimo dopo
    const parti = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (fermo) return;
      gsap.registerPlugin(ScrollTrigger);
      annulla = anima(gsap, ScrollTrigger);
    };
    const id = requestAnimationFrame(() => setTimeout(parti, 0));
    return () => {
      fermo = true;
      cancelAnimationFrame(id);
      annulla();
    };
  }, []);

  return null;
}

type G = typeof import("gsap").default;
type ST = typeof import("gsap/ScrollTrigger").ScrollTrigger;

function anima(gsap: G, ScrollTrigger: ST) {
  {
    const tutti = (s: string) => gsap.utils.toArray<HTMLElement>(s);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: reduce)", () => {
      tutti("[data-righe],[data-sale],[data-lettere]").forEach((el) => el.classList.add("dentro"));
    });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Apertura
      const intro = document.querySelector<HTMLElement>("[data-intro]");
      if (intro) {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.fromTo(
          intro.querySelectorAll("[data-lettera]"),
          { yPercent: 115, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.09 },
          0.05,
        );
        tl.fromTo("[data-intro-alone]", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 1.6, ease: "power2.out" }, 0.25);
        tl.fromTo("[data-intro-etichetta]", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.12 }, 0.4);
      }
      tutti("[data-intro-foto]").forEach((f) =>
        gsap.fromTo(f, { scale: 1.12 }, { scale: 1, duration: 2.2, ease: "power3.out" }),
      );

      // Titolo dell'hero lettera per lettera, poi la parola rossa si accende
      tutti("[data-lettere]").forEach((el) => {
        const lettere = el.querySelectorAll(".l");
        gsap.fromTo(
          lettere,
          { opacity: 0, y: "0.5em", rotateX: -70 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 0.7,
            ease: "back.out(2)",
            stagger: 0.028,
            delay: Number(el.dataset.ritardo ?? 0),
            onStart: () => el.classList.add("dentro"),
            onComplete: () => el.classList.add("acceso"),
          },
        );
      });

      // Titoli riga per riga
      tutti("[data-righe]").forEach((el) => {
        const righe = el.querySelectorAll(".riga > span");
        ScrollTrigger.create({
          trigger: el,
          start: "top 88%",
          once: true,
          onEnter: () =>
            gsap.fromTo(
              righe,
              { y: 0, yPercent: 110 },
              {
                y: 0,
                yPercent: 0,
                duration: 1,
                ease: "expo.out",
                stagger: 0.09,
                delay: Number(el.dataset.ritardo ?? 0),
                onStart: () => el.classList.add("dentro"),
              },
            ),
        });
      });

      // Blocchi che salgono (a gruppi, così le schede entrano una dopo l'altra)
      ScrollTrigger.batch("[data-sale]", {
        start: "top 90%",
        once: true,
        onEnter: (els) =>
          gsap.fromTo(
            els,
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: "power3.out",
              stagger: 0.08,
              onStart: () => els.forEach((e) => e.classList.add("dentro")),
              clearProps: "transform",
            },
          ),
      });
    });

    // Numeri che contano (anche con riduci movimento il numero finale è già scritto nell'HTML)
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      tutti("[data-conta]").forEach((el) => {
        const fine = Number(el.dataset.conta);
        const o = { v: 0 };
        ScrollTrigger.create({
          trigger: el,
          start: "top 92%",
          once: true,
          onEnter: () =>
            gsap.fromTo(o, { v: 0 }, {
              v: fine,
              duration: 1.1,
              ease: "power2.out",
              onUpdate: () => {
                el.textContent = String(Math.round(o.v));
              },
            }),
        });
      });
    });

    return () => mm.revert();
  }
}
