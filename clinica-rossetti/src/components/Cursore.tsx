"use client";

import { useEffect, useRef } from "react";
import { motoRidotto } from "@/lib/moto";

const CLICCABILE = "a[href], button, label, summary, [role=radio], [role=button], input[type=radio], input[type=checkbox]";
const CAMPO = "input:not([type=radio]):not([type=checkbox]), textarea, select, dialog";

/**
 * Cursore discreto, solo con mouse: un punto che diventa un anello sugli elementi cliccabili.
 * Nei campi di testo e nel calendario resta il cursore del sistema.
 */
export function Cursore() {
  const punto = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = punto.current;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!el || !mq.matches || motoRidotto()) return;
    const radice = document.documentElement;
    radice.dataset.cursore = "attivo";

    let x = -100;
    let y = -100;
    let giro = 0;
    const disegna = () => {
      giro = 0;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    const muovi = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      el.dataset.visibile = "1";
      if (!giro) giro = requestAnimationFrame(disegna);
    };
    const sopra = (e: PointerEvent) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      const campo = t.closest(CAMPO);
      const cliccabile = t.closest<HTMLElement>(CLICCABILE);
      const spento = cliccabile?.matches(":disabled, [aria-disabled=true]");
      el.dataset.stato = campo ? "nascosto" : t.closest("canvas") ? "trascina" : spento ? "spento" : cliccabile ? "sopra" : "";
      // Il cerchio prende il colore del testo che sta sopra: si vede sia sul chiaro sia sulle pillole piene.
      el.style.color = getComputedStyle(cliccabile ?? t).color;
    };
    const giu = () => (el.dataset.premuto = "1");
    const su = () => (el.dataset.premuto = "");
    const esce = () => (el.dataset.visibile = "");

    window.addEventListener("pointermove", muovi, { passive: true });
    document.addEventListener("pointerover", sopra, { passive: true });
    window.addEventListener("pointerdown", giu, { passive: true });
    window.addEventListener("pointerup", su, { passive: true });
    document.addEventListener("pointerleave", esce);
    return () => {
      delete radice.dataset.cursore;
      cancelAnimationFrame(giro);
      window.removeEventListener("pointermove", muovi);
      document.removeEventListener("pointerover", sopra);
      window.removeEventListener("pointerdown", giu);
      window.removeEventListener("pointerup", su);
      document.removeEventListener("pointerleave", esce);
    };
  }, []);

  return (
    <div className="cursore" ref={punto} aria-hidden="true">
      <span />
    </div>
  );
}
