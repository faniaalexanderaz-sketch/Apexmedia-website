"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { movimentoRidotto } from "@/lib/preferenze";

/**
 * Reveal sobri per tutto ciò che porta data-rivela: dissolvenza + 24px.
 * Lo stato iniziale lo mette GSAP: senza JavaScript (o con meno movimento) tutto è già visibile.
 */
export function Animazioni() {
  const path = usePathname();
  useEffect(() => {
    if (movimentoRidotto()) return;
    const ctx = gsap.context(() => {
      const el = gsap.utils.toArray<HTMLElement>("[data-rivela]");
      gsap.set(el, { opacity: 0, y: 24 });
      ScrollTrigger.batch(el, {
        start: "top 88%",
        once: true,
        onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out", stagger: 0.08, overwrite: true }),
      });
    });
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => {
      window.clearTimeout(t);
      ctx.revert();
    };
  }, [path]);
  return null;
}
