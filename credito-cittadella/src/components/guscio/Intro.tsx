"use client";

import { useEffect, useRef } from "react";
import { Flip, gsap } from "@/lib/gsap";
import { esagono, monogramma, rivellini, stella } from "@/lib/pianta";

const [C1, C2] = monogramma(9);

/**
 * Prima visita della home: la pianta si disegna con linee d'ottone, si chiude nel monogramma
 * e il monogramma vola nell'header (Flip). Massimo 1,8 s, saltabile, mai più dopo la prima volta.
 */
export function Intro() {
  const velo = useRef<HTMLDivElement>(null);
  const mono = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = document.documentElement;
    if (!h.classList.contains("con-intro") || !velo.current || !mono.current) {
      (window as unknown as { ccIntroFinita?: boolean }).ccIntroFinita = true;
      return;
    }
    const fine = () => {
      h.classList.remove("con-intro");
      try {
        localStorage.setItem("cc-intro", "1");
      } catch {}
      (window as unknown as { ccIntroFinita?: boolean }).ccIntroFinita = true;
      window.dispatchEvent(new Event("cc-intro-fine"));
    };

    const tracce = velo.current.querySelectorAll<SVGPathElement>("[data-traccia]");
    tracce.forEach((p) => {
      const l = p.getTotalLength();
      gsap.set(p, { strokeDasharray: l, strokeDashoffset: l });
    });
    const archi = mono.current.querySelectorAll<SVGPathElement>("[data-arco]");
    archi.forEach((p) => {
      const l = p.getTotalLength();
      gsap.set(p, { strokeDasharray: l, strokeDashoffset: l });
    });
    const logoHeader = document.querySelector<HTMLElement>("header [data-flip-id='logo-cc']");

    const tl = gsap.timeline({ onComplete: fine });
    tl.to(tracce, { strokeDashoffset: 0, duration: 0.85, ease: "power2.inOut", stagger: 0.07 })
      .to(archi, { strokeDashoffset: 0, duration: 0.45, ease: "power2.out", stagger: 0.06 }, 0.55)
      .to(".intro-stella", { scale: 0.18, opacity: 0, duration: 0.45, ease: "power3.in" }, 0.95)
      .add(() => {
        if (logoHeader && mono.current) Flip.fit(mono.current, logoHeader, { duration: 0.45, ease: "power3.inOut", absolute: true });
      }, 1.25)
      .to(velo.current, { opacity: 0, duration: 0.4, ease: "power1.out" }, 1.4);

    const salta = () => tl.progress(1);
    const tasto = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") salta();
    };
    window.addEventListener("keydown", tasto);
    velo.current.addEventListener("click", salta);
    const v = velo.current;
    return () => {
      window.removeEventListener("keydown", tasto);
      v.removeEventListener("click", salta);
      tl.kill();
    };
  }, []);

  return (
    <div
      ref={velo}
      className="intro-velo fixed inset-x-0 bottom-0 z-[68] place-items-center bg-avorio"
      style={{ top: "var(--h-banner)" }}
      aria-hidden="true"
    >
      <div className="relative grid h-[min(64vmin,520px)] w-[min(64vmin,520px)] place-items-center">
        <svg viewBox="-102 -102 204 204" className="intro-stella absolute inset-0 h-full w-full text-ottone" fill="none" stroke="currentColor" strokeWidth="0.8">
          <path d={stella(100)} data-traccia />
          <path d={stella(88)} data-traccia opacity="0.6" />
          <path d={rivellini(100)} data-traccia opacity="0.8" />
          <path d={esagono(34)} data-traccia opacity="0.7" />
        </svg>
        <div ref={mono} className="relative h-[22%] w-[22%] text-notte">
          <svg viewBox="-32 -32 64 64" className="h-full w-full" fill="none">
            <path d={stella(30)} stroke="currentColor" strokeWidth="1.6" data-arco />
            <path d={esagono(13.5)} stroke="var(--c-ottone)" strokeWidth="1" data-arco />
            <path d={C1} stroke="currentColor" strokeWidth="2.4" data-arco />
            <path d={C2} stroke="var(--c-ottone)" strokeWidth="2.4" data-arco />
          </svg>
        </div>
      </div>
      <span className="absolute bottom-8 text-[0.9rem] text-muto">Tocca o premi Invio per saltare</span>
    </div>
  );
}

/** Esegue `fn` appena l'intro è finita (o subito, se non c'è). */
export function dopoIntro(fn: () => void) {
  if (typeof window === "undefined") return () => {};
  const w = window as unknown as { ccIntroFinita?: boolean };
  if (w.ccIntroFinita || !document.documentElement.classList.contains("con-intro")) {
    fn();
    return () => {};
  }
  window.addEventListener("cc-intro-fine", fn, { once: true });
  return () => window.removeEventListener("cc-intro-fine", fn);
}
