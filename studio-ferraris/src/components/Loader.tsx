"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

/** Solo alla prima visita: "Ferraris & Bianchi" si compone in maiuscoletto (meno di 1,5 s). */
export function Loader() {
  const radice = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const w = window as unknown as { __fbPronto?: boolean };
    const fine = () => {
      w.__fbPronto = true;
      window.dispatchEvent(new Event("fb:pronto"));
    };
    if (!html.classList.contains("prima-visita") || !html.classList.contains("anima") || !radice.current) {
      fine();
      return;
    }
    try {
      localStorage.setItem("fb-visto", "1");
    } catch {}
    const el = radice.current;
    const nome = el.querySelector(".loader__nome")!;
    const split = SplitText.create(nome, { type: "chars" });
    const tl = gsap.timeline({
      onComplete: () => {
        html.classList.remove("prima-visita");
        split.revert();
      },
    });
    tl.from(split.chars, { yPercent: 60, opacity: 0, duration: 0.4, ease: "power2.out", stagger: 0.022 })
      .to(".loader__filetto", { scaleX: 1, duration: 0.35, ease: "power2.inOut" }, "-=0.15")
      .add(fine)
      .to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.45, ease: "power3.inOut" }, "<");
    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div className="loader" ref={radice} aria-hidden="true">
      <div>
        <p className="loader__nome">Ferraris &amp; Bianchi</p>
        <div className="loader__filetto" />
      </div>
    </div>
  );
}
