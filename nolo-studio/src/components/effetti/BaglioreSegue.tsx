"use client";

import { useEffect, useRef } from "react";

/**
 * Bagliore rosso che segue il mouse (computer), il dito o l'inclinazione del telefono (dove c'è).
 * Solo transform, aggiornato una volta per fotogramma. Con "riduci movimento" resta fermo.
 */
export default function BaglioreSegue({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const zona = el?.parentElement;
    if (!el || !zona || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 0.5,
      y = 0.35,
      rAF = 0;
    const disegna = () => {
      rAF = 0;
      const r = zona.getBoundingClientRect();
      el.style.transform = `translate3d(${x * r.width - 260}px, ${y * r.height - 260}px, 0)`;
      el.style.opacity = "1";
    };
    const metti = (nx: number, ny: number) => {
      x = Math.min(1, Math.max(0, nx));
      y = Math.min(1, Math.max(0, ny));
      if (!rAF) rAF = requestAnimationFrame(disegna);
    };
    const muovi = (e: PointerEvent) => {
      const r = zona.getBoundingClientRect();
      metti((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    };
    const inclina = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      metti(0.5 + e.gamma / 60, 0.2 + (e.beta - 40) / 120);
    };
    zona.addEventListener("pointermove", muovi, { passive: true });
    zona.addEventListener("pointerdown", muovi, { passive: true });
    window.addEventListener("deviceorientation", inclina, { passive: true });
    disegna();
    return () => {
      zona.removeEventListener("pointermove", muovi);
      zona.removeEventListener("pointerdown", muovi);
      window.removeEventListener("deviceorientation", inclina);
      cancelAnimationFrame(rAF);
    };
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute left-0 top-0 z-0 h-[520px] w-[520px] rounded-full opacity-0 transition-opacity duration-700 [background:radial-gradient(closest-side,rgb(226_59_51/0.32),rgb(184_42_36/0.12)_55%,transparent)] ${className}`}
    />
  );
}
