"use client";

import { useEffect } from "react";

/**
 * Ingressi allo scroll della landing: ogni elemento con data-entra arriva quando entra nello schermo.
 * Solo transform e opacity (regole in pacchetto.css). Lo stato "nascosto" vale solo dopo che questo codice è partito:
 * senza JavaScript, o con il movimento ridotto, tutto è già al suo posto.
 */
export function Movimento() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const radice = document.documentElement;
    const elementi = Array.from(document.querySelectorAll<HTMLElement>(".p27 [data-entra]"));
    const io = new IntersectionObserver(
      (voci) => {
        for (const v of voci) {
          if (!v.isIntersecting) continue;
          v.target.setAttribute("data-visto", "");
          io.unobserve(v.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
    );
    // Quello che è già a schermo (o più su) resta dov'è: niente sparizioni davanti agli occhi
    const alto = window.innerHeight;
    for (const el of elementi) {
      if (el.getBoundingClientRect().top < alto) el.setAttribute("data-visto", "");
      else io.observe(el);
    }
    radice.classList.add("p27-pronto");
    return () => {
      io.disconnect();
      radice.classList.remove("p27-pronto");
    };
  }, []);
  return null;
}
