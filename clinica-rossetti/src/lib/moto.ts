"use client";

import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { Draggable } from "gsap/Draggable";
import { Flip } from "gsap/Flip";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { Observer } from "gsap/Observer";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import type Lenis from "lenis";

let registrato = false;

/** Un solo linguaggio di movimento: tende verticali e pose morbide. */
export function registra() {
  if (registrato || typeof window === "undefined") return;
  registrato = true;
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip, Observer, Draggable, InertiaPlugin, CustomEase);
  CustomEase.create("tenda", "0.7,0,0.18,1");
  CustomEase.create("posa", "0.16,0.84,0.24,1");
  gsap.defaults({ ease: "posa", duration: 0.7 });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export const motoRidotto = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let lenis: Lenis | null = null;
export const impostaLenis = (l: Lenis | null) => {
  lenis = l;
};
export const prendiLenis = () => lenis;

/** Scorre alla posizione data: con Lenis se attivo, altrimenti subito. */
export function scorriA(y: number, immediato = false) {
  if (lenis) lenis.scrollTo(y, { immediate: immediato, duration: 0.9, force: true });
  else window.scrollTo({ top: y, behavior: "auto" });
}

export { gsap, ScrollTrigger, SplitText, Flip, Observer, Draggable };
