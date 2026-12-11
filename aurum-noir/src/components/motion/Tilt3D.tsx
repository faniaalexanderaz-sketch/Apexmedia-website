"use client";
// Inclinazione 3D che segue il puntatore, con un riflesso dorato che scorre sulla superficie.
// Solo con mouse (niente su touch) e mai con movimento ridotto. Muove solo transform: nessun reflow.
import { useEffect, useRef } from "react";
import { gsap, puntatoreFine, riduciMovimento } from "@/lib/gsap";

export function Tilt3D({
  children,
  className = "",
  gradi = 9,
  riflesso = true,
  globale = false,
}: {
  children: React.ReactNode;
  className?: string;
  /** inclinazione massima in gradi */
  gradi?: number;
  riflesso?: boolean;
  /** segue il puntatore su tutta la finestra (per l'hero) */
  globale?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const luce = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || riduciMovimento() || !puntatoreFine()) return;
    gsap.set(el, { transformPerspective: 1100, transformStyle: "preserve-3d" });
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.7, ease: "power3.out" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.7, ease: "power3.out" });
    const sc = gsap.quickTo(el, "scale", { duration: 0.7, ease: "power3.out" });
    const muovi = (e: PointerEvent) => {
      const r = globale ? new DOMRect(0, 0, innerWidth, innerHeight) : el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      ry((x - 0.5) * 2 * gradi);
      rx(-(y - 0.5) * 2 * gradi);
      if (!globale) sc(1.025);
      if (luce.current) {
        luce.current.style.setProperty("--x", `${x * 100}%`);
        luce.current.style.setProperty("--y", `${y * 100}%`);
        luce.current.style.opacity = "1";
      }
    };
    const esci = () => {
      rx(0);
      ry(0);
      sc(1);
      if (luce.current) luce.current.style.opacity = "0";
    };
    const bersaglio: HTMLElement | Window = globale ? window : el;
    bersaglio.addEventListener("pointermove", muovi as EventListener, { passive: true });
    if (!globale) el.addEventListener("pointerleave", esci);
    return () => {
      bersaglio.removeEventListener("pointermove", muovi as EventListener);
      el.removeEventListener("pointerleave", esci);
    };
  }, [gradi, globale]);

  return (
    <div ref={box} className={`${/\b(absolute|fixed)\b/.test(className) ? "" : "relative"} will-change-transform ${className}`}>
      {children}
      {riflesso ? (
        <span
          ref={luce}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] rounded-[inherit] opacity-0 mix-blend-overlay transition-opacity duration-500"
          style={{ background: "radial-gradient(circle at var(--x,50%) var(--y,50%), rgba(255,236,190,0.55), rgba(201,162,75,0.12) 32%, transparent 60%)" }}
        />
      ) : null}
    </div>
  );
}
