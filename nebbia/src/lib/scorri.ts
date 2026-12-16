"use client";
import type Lenis from "lenis";

let lenis: Lenis | null = null;
export const scorri = {
  collega(l: Lenis | null) {
    lenis = l;
  },
  a(dest: string | HTMLElement | number, immediato = false) {
    const el = typeof dest === "string" ? document.getElementById(dest) : dest;
    if (el === null) return;
    if (lenis) lenis.scrollTo(el, { offset: typeof el === "number" ? 0 : -40, immediate: immediato, duration: 1.4 });
    else if (typeof el === "number") window.scrollTo({ top: el });
    else el.scrollIntoView({ behavior: immediato ? "auto" : "smooth" });
  },
  ferma(v: boolean) {
    if (!lenis) return;
    if (v) lenis.stop();
    else lenis.start();
  },
};
