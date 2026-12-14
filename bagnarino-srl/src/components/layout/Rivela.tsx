"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * I titoli entrano una volta sola, quando arrivano sullo schermo. Niente su ogni blocco.
 * Si guarda la posizione a ogni scorrimento (sono pochi elementi): così un titolo saltato
 * da un link interno o da uno scorrimento veloce non resta mai nascosto.
 */
export function Rivela() {
  const pagina = usePathname();
  useEffect(() => {
    let attesa = 0;
    let rimasti = Array.from(document.querySelectorAll<HTMLElement>("[data-rivela='']"));
    const guarda = () => {
      attesa = 0;
      const soglia = window.innerHeight * 0.92;
      rimasti = rimasti.filter((el) => {
        if (el.getBoundingClientRect().top > soglia) return true;
        el.dataset.rivela = "visto";
        return false;
      });
      if (!rimasti.length) ferma();
    };
    const chiedi = () => {
      if (!attesa) attesa = requestAnimationFrame(guarda);
    };
    const ferma = () => {
      window.removeEventListener("scroll", chiedi);
      window.removeEventListener("resize", chiedi);
    };
    window.addEventListener("scroll", chiedi, { passive: true });
    window.addEventListener("resize", chiedi);
    guarda();
    return () => {
      ferma();
      cancelAnimationFrame(attesa);
    };
  }, [pagina]);
  return null;
}
