"use client";
import { useEffect, useRef } from "react";

/** Un piccolo cerchio sottile che sopra le immagini diventa la parola "Guarda". Solo con il mouse. */
export function Cursore() {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const c = el.current!;
    const parola = c.querySelector("span")!;
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
    const lento = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const giro = () => {
      cx += (x - cx) * (lento ? 1 : 0.22);
      cy += (y - cy) * (lento ? 1 : 0.22);
      c.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.1 ? requestAnimationFrame(giro) : 0;
    };
    const leggi = (bersaglio: Element | null) => {
      const t = bersaglio?.closest?.("[data-cursore]") as HTMLElement | null;
      const testo = t?.dataset.cursore ?? "";
      c.classList.toggle("parola", !!testo);
      if (testo && parola.textContent !== testo) parola.textContent = testo;
    };
    const muovi = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      c.classList.add("vivo");
      leggi(e.target as Element);
      if (!raf) raf = requestAnimationFrame(giro);
    };
    // lo specchio cambia sotto il cursore fermo: si rilegge cosa c'è sotto dopo la tendina
    let attesa = 0;
    const ricontrolla = () => {
      clearTimeout(attesa);
      attesa = window.setTimeout(() => leggi(document.elementFromPoint(x, y)), 1300);
    };
    window.addEventListener("wheel", ricontrolla, { passive: true });
    window.addEventListener("keydown", ricontrolla);
    const esci = () => c.classList.remove("vivo");
    window.addEventListener("pointermove", muovi, { passive: true });
    document.addEventListener("pointerleave", esci);
    document.documentElement.classList.add("con-cursore");
    return () => {
      window.removeEventListener("pointermove", muovi);
      document.removeEventListener("pointerleave", esci);
      cancelAnimationFrame(raf);
      clearTimeout(attesa);
      window.removeEventListener("wheel", ricontrolla);
      window.removeEventListener("keydown", ricontrolla);
      document.documentElement.classList.remove("con-cursore");
    };
  }, []);
  return (
    <div ref={el} className="cursore" aria-hidden="true">
      <span>Guarda</span>
    </div>
  );
}
