"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Chiama `calcola` a ogni fotogramma di scroll, ma solo mentre l'elemento è vicino allo schermo. */
function seguiScroll(el: HTMLElement, calcola: () => void) {
  let raf = 0;
  let attivo = false;
  const passo = () => {
    raf = 0;
    calcola();
  };
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(passo);
  };
  const io = new IntersectionObserver(
    ([v]) => {
      if (v.isIntersecting === attivo) return;
      attivo = v.isIntersecting;
      if (attivo) {
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        calcola();
      } else {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      }
    },
    { rootMargin: "20% 0px" },
  );
  io.observe(el);
  return () => {
    io.disconnect();
    cancelAnimationFrame(raf);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
  };
}

/**
 * 4.3: il binario lungo dentro cui la finestra resta ferma (position: sticky, in CSS).
 * Qui si decide solo quale passo mostrare, in base a quanto si è scesi (quanti sono lo dice la pagina).
 * Sul telefono, senza JavaScript o con il movimento ridotto il CSS mette le finestre una sotto l'altra.
 */
export function Binario({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fisso = window.matchMedia("(min-width: 1024px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)");
    return seguiScroll(el, () => {
      if (!fisso.matches) return el.removeAttribute("data-passo");
      const palco = el.querySelector<HTMLElement>(".p27-palco");
      const r = el.getBoundingClientRect();
      const corsa = r.height - (palco?.offsetHeight ?? window.innerHeight);
      const alto = window.innerHeight - (palco?.offsetHeight ?? window.innerHeight);
      const fatto = corsa > 0 ? Math.min(0.999, Math.max(0, (alto - r.top) / corsa)) : 0;
      const passi = el.querySelectorAll(".p27-passo").length || 1;
      const passo = String(Math.floor(fatto * passi));
      if (el.dataset.passo !== passo) el.dataset.passo = passo;
    });
  }, []);
  return (
    <div ref={ref} className="p27-binario">
      {children}
    </div>
  );
}

/**
 * 4.7: la linea dei tre mesi si disegna mentre scorri (orizzontale sul computer, verticale sul telefono)
 * e ogni tappa si accende quando la linea la raggiunge. Senza JavaScript la linea è già intera.
 */
export function Linea({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const largo = window.matchMedia("(min-width: 900px)");
    const tappe = Array.from(el.querySelectorAll<HTMLElement>(".p27-tappa"));
    return seguiScroll(el, () => {
      const r = el.getBoundingClientRect();
      const h = window.innerHeight;
      // Orizzontale: si disegna mentre la sezione sale da 85% a 35% dello schermo. Verticale: segue la lettura.
      const fatto = largo.matches
        ? (h * 0.85 - r.top) / (h * 0.5)
        : (h * 0.7 - r.top) / Math.max(1, r.height);
      const avanti = Math.min(1, Math.max(0, fatto));
      el.style.setProperty("--avanti", avanti.toFixed(3));
      tappe.forEach((t, i) => {
        const dove = largo.matches ? i / tappe.length : (t.offsetTop + 10) / Math.max(1, el.offsetHeight);
        t.toggleAttribute("data-fatta", avanti > dove + 0.01 || avanti === 1);
      });
    });
  }, []);
  return (
    <ol ref={ref} role="list" className={className}>
      {children}
    </ol>
  );
}
