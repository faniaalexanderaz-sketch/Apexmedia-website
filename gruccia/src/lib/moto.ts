"use client";
// Un solo linguaggio di movimento: lento, morbido, mai lineare, mai rimbalzi.
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { Flip } from "gsap/Flip";
import { Observer } from "gsap/Observer";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let fatto = false;
export function registra() {
  if (fatto || typeof window === "undefined") return;
  gsap.registerPlugin(CustomEase, Flip, Observer, SplitText, ScrollTrigger);
  // "sipario": parte piano, attraversa deciso, si posa lentissimo
  CustomEase.create("sipario", "M0,0 C0.62,0 0.16,0.99 0.36,1 0.52,1.002 0.7,1 1,1");
  // "seta": per i veli e le maschere morbide
  CustomEase.create("seta", "M0,0 C0.5,0 0.12,1 1,1");
  gsap.defaults({ ease: "sipario", duration: 1.2 });
  fatto = true;
}

export const ridotto = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
export const telefono = () => typeof window !== "undefined" && matchMedia("(max-width: 760px)").matches;

export { gsap, Flip, Observer, SplitText, ScrollTrigger };
