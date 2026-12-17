"use client";

import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import type Lenis from "lenis";

let registrato = false;

/** Un solo linguaggio di movimento: tende verticali e pose morbide. */
export function registra() {
  if (registrato || typeof window === "undefined") return;
  registrato = true;
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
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

/** Esegue fn quando il browser è libero (al più dopo `entro` ms): il primo caricamento resta leggero. */
export function quandoLibero(fn: () => void, entro = 700): () => void {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(fn, { timeout: entro });
    return () => w.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(fn, 120);
  return () => window.clearTimeout(id);
}

/** Trascinamento con inerzia: serve solo alla medaglietta statica, si carica quando serve. */
export async function caricaTrascina() {
  const [{ Draggable }, { InertiaPlugin }] = await Promise.all([import("gsap/Draggable"), import("gsap/InertiaPlugin")]);
  gsap.registerPlugin(Draggable, InertiaPlugin);
  return Draggable;
}

export { gsap, ScrollTrigger, SplitText };
