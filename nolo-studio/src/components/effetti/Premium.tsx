"use client";

import { useEffect, useRef } from "react";

/**
 * Dettagli premium, tutti dopo il primo disegno:
 * - scorrimento morbido (Lenis) collegato a ScrollTrigger; spento con "riduci movimento"
 * - cursore rosso personalizzato che diventa "Prenota" sopra i pulsanti (solo mouse)
 * - pulsanti magnetici [data-magnete] (solo mouse)
 * - leggera vibrazione sui pulsanti principali (telefono, dove c'è)
 */
export default function Premium() {
  const cursore = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const pulizie: (() => void)[] = [];

    // Vibrazione sui pulsanti rossi
    const vibra = (e: Event) => {
      const t = (e.target as HTMLElement | null)?.closest?.(".btn-rosso");
      if (t) {
        try {
          navigator.vibrate?.(14);
        } catch {}
      }
    };
    document.addEventListener("click", vibra, { capture: true, passive: true });
    pulizie.push(() => document.removeEventListener("click", vibra, { capture: true }));

    let fermo = false;
    // Lenis parte al primo gesto di scorrimento (rotellina o tastiera; sul telefono lo scorrimento resta quello nativo): chi non scorre non lo scarica
    const avviaLenis = () => {
      ["wheel", "keydown"].forEach((ev) => window.removeEventListener(ev, avviaLenis));
      if (ridotto) return;
      (async () => {
        const [{ default: Lenis }, { default: gsap }, { ScrollTrigger }] = await Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]);
        if (fermo) return;
        gsap.registerPlugin(ScrollTrigger);
        const lenis = new Lenis({ duration: 1.1, smoothWheel: true, anchors: { offset: -80 } });
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (t: number) => lenis.raf(t * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        // Il modulo e il menu bloccano la pagina: anche Lenis si ferma
        const guarda = new MutationObserver(() => {
          if (document.documentElement.style.overflow === "hidden") lenis.stop();
          else lenis.start();
        });
        guarda.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
        pulizie.push(() => {
          guarda.disconnect();
          gsap.ticker.remove(tick);
          lenis.destroy();
        });
      })();
    };
    ["wheel", "keydown"].forEach((ev) => window.addEventListener(ev, avviaLenis, { passive: true, once: true }));
    pulizie.push(() => ["wheel", "keydown"].forEach((ev) => window.removeEventListener(ev, avviaLenis)));

    if (mouse && !ridotto) {
      const c = cursore.current!;
      const etichetta = c.querySelector("span")!;
      let x = -100,
        y = -100,
        cx = -100,
        cy = -100,
        rAF = 0;
      let magnete: HTMLElement | null = null;
      const giro = () => {
        cx += (x - cx) * 0.22;
        cy += (y - cy) * 0.22;
        c.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
        rAF = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(giro) : 0;
      };
      const muovi = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        x = e.clientX;
        y = e.clientY;
        c.style.opacity = "1";
        if (!rAF) rAF = requestAnimationFrame(giro);
        const sotto = (e.target as HTMLElement).closest?.<HTMLElement>("a, button, [data-cursore], input, summary, label");
        const testo = sotto?.dataset.cursore;
        c.classList.toggle("sopra", !!sotto);
        c.classList.toggle("con-testo", !!testo);
        if (testo) etichetta.textContent = testo;
        // Magnete
        const m = (e.target as HTMLElement).closest?.<HTMLElement>("[data-magnete]") ?? null;
        if (magnete && magnete !== m) magnete.style.translate = "";
        magnete = m;
        if (m) {
          const r = m.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
          const dy = (e.clientY - (r.top + r.height / 2)) * 0.3;
          m.style.translate = `${dx}px ${dy}px`;
        }
      };
      const esci = () => {
        c.style.opacity = "0";
        if (magnete) magnete.style.translate = "";
      };
      window.addEventListener("pointermove", muovi, { passive: true });
      document.addEventListener("pointerleave", esci);
      document.documentElement.classList.add("cursore-nolo");
      pulizie.push(() => {
        window.removeEventListener("pointermove", muovi);
        document.removeEventListener("pointerleave", esci);
        document.documentElement.classList.remove("cursore-nolo");
        cancelAnimationFrame(rAF);
      });
    }

    return () => {
      fermo = true;
      pulizie.forEach((f) => f());
    };
  }, []);

  return (
    <div ref={cursore} className="cursore" aria-hidden="true">
      <span />
    </div>
  );
}
