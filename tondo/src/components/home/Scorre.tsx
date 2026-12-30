"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type ReactNode } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Un ritaglio che si sposta di poco mentre la pagina scorre (solo transform, legato allo scroll).
 * Senza script o con "riduci movimento" resta fermo al suo posto.
 */
export function Scorre({ children, className = "", y = 0, gira = 0 }: { children: ReactNode; className?: string; y?: number; gira?: number }) {
  const radice = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          radice.current,
          { y: y, rotation: -gira },
          { y: -y, rotation: gira, ease: "none", scrollTrigger: { trigger: radice.current, start: "top bottom", end: "bottom top", scrub: 0.4 } },
        );
      });
    },
    { scope: radice },
  );
  return (
    <div ref={radice} className={className} style={{ willChange: "transform" }}>
      {children}
    </div>
  );
}
