"use client";
// GSAP registrato una volta sola, con gli easing della casa.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { Flip } from "gsap/Flip";
import { useEffect, useState } from "react";

let pronto = false;
export function gsapPronto() {
  if (pronto || typeof window === "undefined") return gsap;
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Flip);
  // "nebbia": parte decisa e si posa lentissima, come la condensa
  CustomEase.create("nebbia", "M0,0 C0.16,0.58 0.3,0.92 0.52,0.98 0.7,1.01 0.84,1 1,1");
  // "vapore": per le cose che se ne vanno
  CustomEase.create("vapore", "M0,0 C0.5,0 0.62,0.36 0.74,0.66 0.86,0.94 0.92,1 1,1");
  pronto = true;
  return gsap;
}

export function menoMovimento() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useMontato() {
  const [m, setM] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setM(true), []);
  return m;
}

export { gsap, ScrollTrigger, SplitText, Flip };
