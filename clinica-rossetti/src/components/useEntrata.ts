"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger, SplitText, gsap, motoRidotto, quandoLibero, registra } from "@/lib/moto";

/**
 * Entrata delle viste, una volta sola:
 * [data-entra="righe"] titolo che sale riga per riga da dietro una maschera,
 * [data-entra="tenda"] immagine scoperta dall'alto verso il basso,
 * [data-entra="una"] elementi che compaiono uno alla volta.
 */
export function useEntrata<T extends HTMLElement>() {
  const radice = useRef<T>(null);
  useEffect(() => {
    const el = radice.current;
    if (!el || motoRidotto()) return;
    let ctx: gsap.Context | null = null;
    const annulla = quandoLibero(() => {
      registra();
      ctx = gsap.context(() => {
        el.querySelectorAll<HTMLElement>('[data-entra="righe"]').forEach((t) => {
          SplitText.create(t, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit: (s) => gsap.from(s.lines, { yPercent: 105, duration: 0.8, stagger: 0.09, ease: "posa", scrollTrigger: { trigger: t, start: "top 82%", once: true } }),
          });
        });
        el.querySelectorAll<HTMLElement>('[data-entra="tenda"]').forEach((t) => {
          gsap.fromTo(t, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1, ease: "tenda", clearProps: "clipPath", scrollTrigger: { trigger: t, start: "top 78%", once: true } });
        });
        el.querySelectorAll<HTMLElement>('[data-entra="una"]').forEach((t) => {
          ScrollTrigger.create({ trigger: t, start: "top 85%", once: true, onEnter: () => gsap.from(t.children, { opacity: 0, x: 18, duration: 0.5, stagger: 0.07, clearProps: "opacity,transform" }) });
        });
      }, el);
    }, 1200);
    return () => {
      annulla();
      ctx?.revert();
    };
  }, []);
  return radice;
}
