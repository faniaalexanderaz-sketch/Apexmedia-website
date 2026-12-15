"use client";

// Movimento del sito: righe dei titoli, linee cinetiche disegnate dallo scroll, parallasse leggera.
// Tutto con transform/opacity; con "riduci movimento" non parte niente e si vede tutto fermo.

import { useEffect } from "react";
import { caricaGsap, movimentoRidotto, quandoLibero } from "@/lib/gsap";

export function Movimento() {
  useEffect(() => {
    // Le foto più in basso si scaricano appena la pagina è pronta, non quando ci arrivi:
    // sul telefono con rete lenta non compaiono più in ritardo.
    const scaricaFoto = () =>
      document.querySelectorAll<HTMLImageElement>('main img[loading="lazy"]').forEach((img) => {
        img.loading = "eager";
      });
    if (document.readyState === "complete") quandoLibero(scaricaFoto);
    else window.addEventListener("load", () => quandoLibero(scaricaFoto), { once: true });
    if (movimentoRidotto()) {
      document.documentElement.classList.add("fermo");
      return;
    }
    let pulisci = () => {};
    quandoLibero(() => {
      caricaGsap().then(({ gsap, ScrollTrigger }) => {
        const ctx = gsap.context(() => {
          gsap.utils.toArray<HTMLElement>("[data-righe]").forEach((el) => {
            gsap.fromTo(
              el.querySelectorAll(".riga-dentro"),
              { yPercent: 105 },
              { yPercent: 0, duration: 0.55, ease: "expo.out", stagger: 0.05, scrollTrigger: { trigger: el, start: "top bottom+=40", once: true } },
            );
          });
          gsap.utils.toArray<SVGSVGElement>("[data-linee]").forEach((svg) => {
            gsap.fromTo(
              svg.querySelectorAll("[data-linea]"),
              { strokeDashoffset: 1 },
              { strokeDashoffset: 0, ease: "none", stagger: 0.12, scrollTrigger: { trigger: svg, start: "top 95%", end: "bottom 35%", scrub: 0.6 } },
            );
          });
          gsap.utils.toArray<HTMLElement>("[data-scia]").forEach((el) => {
            gsap.to(el, { yPercent: Number(el.dataset.scia) || -12, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
          });
          gsap.utils.toArray<HTMLElement>("[data-entra]").forEach((el) => {
            gsap.from(el, { y: 18, opacity: 0, duration: 0.45, ease: "power3.out", scrollTrigger: { trigger: el, start: "top bottom+=80", once: true } });
          });
        });
        ScrollTrigger.refresh();
        // La pagina cambia altezza dopo il caricamento (foto, calendario con i posti, metodo
        // bloccato): ogni volta si ricalcolano i punti di partenza, così niente arriva in ritardo.
        let attesa = 0;
        const ro = new ResizeObserver(() => {
          clearTimeout(attesa);
          attesa = window.setTimeout(() => ScrollTrigger.refresh(), 120);
        });
        ro.observe(document.body);
        pulisci = () => {
          ro.disconnect();
          clearTimeout(attesa);
          ctx.revert();
        };
      });
    });
    return () => pulisci();
  }, []);
  return null;
}
