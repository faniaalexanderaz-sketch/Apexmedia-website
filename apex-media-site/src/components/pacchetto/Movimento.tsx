"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Ingressi allo scroll della landing: ogni elemento con data-entra arriva quando entra nello schermo.
 * Solo transform e opacity (regole in pacchetto.css).
 *
 * Regola di sicurezza: il contenuto è SEMPRE visibile, a meno che questo codice non abbia messo `data-attesa`
 * proprio su quell'elemento, che in quel momento sta sotto lo schermo. Niente classe globale che nasconde tutto:
 * se la pagina viene rigenerata (su iPhone Safari succede quando trasforma un numero di telefono in link),
 * gli elementi nuovi nascono senza `data-attesa` e quindi si vedono.
 * Il controllo è una lettura delle posizioni a ogni scroll, più un giro ogni mezzo secondo come rete di sicurezza:
 * non dipende da IntersectionObserver.
 */
export function Movimento() {
  const percorso = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const attesa = new Set<HTMLElement>();
    let raf = 0;
    let giro = 0;

    const ferma = () => {
      window.removeEventListener("scroll", chiedi);
      window.removeEventListener("resize", chiedi);
      window.clearInterval(giro);
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const controlla = () => {
      raf = 0;
      const soglia = window.innerHeight * 0.94;
      for (const el of attesa) {
        // Arrivato a schermo, rimasto più su, oppure tolto dalla pagina: non deve più aspettare
        if (!el.isConnected || el.getBoundingClientRect().top < soglia) {
          el.removeAttribute("data-attesa");
          attesa.delete(el);
        }
      }
      if (!attesa.size) ferma();
    };
    function chiedi() {
      if (!raf) raf = requestAnimationFrame(controlla);
    }

    // Aspetta solo quello che adesso sta sotto lo schermo: il resto resta dov'è, niente sparizioni davanti agli occhi
    const alto = window.innerHeight;
    for (const el of document.querySelectorAll<HTMLElement>(".p27 [data-entra]")) {
      if (el.getBoundingClientRect().top >= alto) {
        el.setAttribute("data-attesa", "");
        attesa.add(el);
      }
    }
    if (!attesa.size) return;

    window.addEventListener("scroll", chiedi, { passive: true });
    window.addEventListener("resize", chiedi);
    giro = window.setInterval(controlla, 500);

    return () => {
      ferma();
      for (const el of attesa) el.removeAttribute("data-attesa");
      attesa.clear();
    };
  }, [percorso]);

  return null;
}
