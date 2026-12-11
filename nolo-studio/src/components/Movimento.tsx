"use client";

import { useEffect } from "react";

/**
 * Tutto il movimento del sito, in un posto solo (GSAP):
 * [data-intro]            apertura: lettere di NOLO che salgono, alone che si accende
 * [data-intro-foto]       foto dell'hero che entra con un leggero zoom indietro
 * (il titolo dell'hero [data-lettere] e i blocchi [data-hero] entrano solo con CSS: non aspettano GSAP)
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
    // Parte quando il browser è libero (al massimo dopo 1,2 s): il primo disegno non aspetta GSAP
    const ric = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 300));
    const id = ric(() => parti(), { timeout: 1200 });
    return () => {
      fermo = true;
      (window.cancelIdleCallback ?? clearTimeout)(id as number);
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
      tutti("[data-righe],[data-sale]").forEach((el) => el.classList.add("dentro"));
    });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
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
