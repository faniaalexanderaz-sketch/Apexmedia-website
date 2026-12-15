"use client";

import { Flip, gsap } from "./gsap";
import { movimentoRidotto } from "./preferenze";

/**
 * La scelta cliccata diventa l'intestazione del flusso: Flip la porta, a tutta larghezza,
 * esattamente dove la pagina successiva disegna la sua testata, poi si cambia pagina.
 */
export function vaiConFlip(el: HTMLElement, href: string, vai: (h: string) => void) {
  if (movimentoRidotto()) return vai(href);
  const stato = Flip.getState(el);
  const segnaposto = document.createElement("div");
  segnaposto.style.height = `${el.offsetHeight}px`;
  el.after(segnaposto);
  el.classList.add("in-volo");
  gsap.to(el.querySelectorAll("[data-sparisce]"), { opacity: 0, duration: 0.2 });
  Flip.from(stato, {
    duration: 0.55,
    ease: "power3.inOut",
    onComplete: () => vai(href),
  });
}

/** Testata del flusso appena arrivata: entra solo il contenuto secondario. */
export function entraTestata(el: HTMLElement | null) {
  if (!el || movimentoRidotto()) return;
  const tw = gsap.fromTo(el.querySelectorAll("[data-dopo-flip]"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, delay: 0.05 });
  return () => {
    tw.revert();
  };
}
