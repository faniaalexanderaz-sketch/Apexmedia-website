"use client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import { Flip } from "gsap/Flip";
import type Lenis from "lenis";

let registrato = false;
export function registra() {
  if (registrato || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, CustomEase, Flip);
  // molla: parte decisa, si posa piano (come una lancetta che si ferma)
  CustomEase.create("tp.molla", "M0,0 C0.16,0.62 0.22,0.96 0.42,1 0.6,1.02 0.8,1 1,1");
  // scatto: lo scappamento, fermo-veloce-fermo
  CustomEase.create("tp.scatto", "M0,0 C0.62,0 0.22,1 1,1");
  // carica: lento, accelera, si assesta
  CustomEase.create("tp.carica", "M0,0 C0.4,0 0.3,0.7 0.62,0.9 0.78,0.98 0.9,1 1,1");
  registrato = true;
}

export const stato: { lenis: Lenis | null; ridotto: boolean } = { lenis: null, ridotto: false };
