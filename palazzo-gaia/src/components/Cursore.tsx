"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

/** Cursore a forma di chiave d'albergo: il pendaglio d'ottone oscilla quando ti muovi. Solo con mouse. */
export function Cursore() {
  const radice = useRef<SVGSVGElement>(null);
  const [attivo, setAttivo] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (!matchMedia("(pointer: fine)").matches || !html.classList.contains("anima")) return;
    setAttivo(true);
    html.classList.add("cursore-chiave");
    const el = radice.current!;
    const pendaglio = el.querySelector<SVGGElement>(".pendaglio")!;
    const x = gsap.quickTo(el, "x", { duration: 0.16, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.16, ease: "power3.out" });

    let ux = 0;
    let vel = 0;
    let ang = 0;
    let vAng = 0;
    const muovi = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x(e.clientX);
      y(e.clientY);
      vel = e.clientX - ux;
      ux = e.clientX;
      el.dataset.visibile = "true";
      const t = e.target as HTMLElement;
      el.dataset.sopra = String(!!t.closest("a, button, [role='button'], label, select, summary"));
    };
    // molla smorzata per il pendaglio
    const passo = () => {
      const meta = Math.max(-38, Math.min(38, -vel * 1.6));
      vAng += (meta - ang) * 0.08;
      vAng *= 0.86;
      ang += vAng;
      vel *= 0.82;
      pendaglio.style.transform = `rotate(${ang.toFixed(2)}deg)`;
    };
    const esci = () => (el.dataset.visibile = "false");
    window.addEventListener("pointermove", muovi, { passive: true });
    document.addEventListener("pointerleave", esci);
    gsap.ticker.add(passo);
    return () => {
      window.removeEventListener("pointermove", muovi);
      document.removeEventListener("pointerleave", esci);
      gsap.ticker.remove(passo);
      html.classList.remove("cursore-chiave");
    };
  }, []);

  return (
    <svg ref={radice} className="cursore" viewBox="0 0 34 70" aria-hidden data-visibile="false" style={attivo ? undefined : { display: "none" }}>
      <g className="cursore-ago">
        {/* la chiave: la punta è in alto a sinistra, dove clicchi */}
        <path d="M2 2 L4 1 L13 10" fill="none" stroke="#23211f" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M5.5 4.5 l-2.5 3.5 M8.5 7.5 l-2.5 3" stroke="#23211f" strokeWidth="2" strokeLinecap="round" />
        <circle cx="14.5" cy="12.5" r="4.2" fill="none" stroke="#23211f" strokeWidth="2.2" />
        <g className="pendaglio" style={{ transformOrigin: "17px 15px" }}>
          <path d="M17 15 C 17.5 19, 18 21, 18 22" stroke="#7a6236" strokeWidth="1.4" fill="none" />
          <path
            d="M18 21 C 23 22, 25.5 30, 25 40 C 24.6 49, 21 55, 18 55 C 15 55, 11.4 49, 11 40 C 10.5 30, 13 22, 18 21 Z"
            fill="#a88a55"
            stroke="#5e4a26"
            strokeWidth="1"
          />
          <path d="M15 27 C 14 33, 14 41, 15.5 47" stroke="#e6d3a6" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.8" />
        </g>
      </g>
    </svg>
  );
}
