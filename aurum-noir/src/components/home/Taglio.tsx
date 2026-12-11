"use client";
// Ibérico: "taglio a coltello". Una lama diagonale attraversa lo schermo e la sezione si rivela a fette sottili.
import { useRef } from "react";
import { gsap, riduciMovimento, useGSAP } from "@/lib/gsap";

const FETTE = 9;

export function Taglio({ colore }: { colore: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const el = ref.current!;
      const fette = el.querySelectorAll("[data-fetta]");
      const lama = el.querySelector("[data-lama]");
      if (riduciMovimento()) {
        gsap.to(el, { opacity: 0, duration: 0.6, scrollTrigger: { trigger: el, start: "top 70%", once: true }, onComplete: () => gsap.set(el, { display: "none" }) });
        return;
      }
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: "top 65%", once: true }, onComplete: () => gsap.set(el, { display: "none" }) })
        .fromTo(lama, { xPercent: -130 }, { xPercent: 130, duration: 0.75, ease: "power3.inOut" })
        .to(
          fette,
          {
            xPercent: (i) => (i % 2 ? 110 : -110),
            duration: 1.1,
            ease: "expo.inOut",
            stagger: { each: 0.05, from: "center" },
          },
          0.35,
        );
    },
    { scope: ref },
  );
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      <div className="absolute top-1/2 left-1/2 h-[180%] w-[180%] -translate-x-1/2 -translate-y-1/2 -rotate-[14deg]">
        {Array.from({ length: FETTE }, (_, i) => (
          <div key={i} data-fetta className="absolute left-0 w-full" style={{ top: `${(i / FETTE) * 100}%`, height: `${100 / FETTE + 0.3}%`, background: colore }} />
        ))}
        <div data-lama className="absolute top-1/2 left-0 h-[2px] w-full" style={{ background: "linear-gradient(90deg,transparent,#fff7e6 45%,#e8d3a0 55%,transparent)", boxShadow: "0 0 24px 4px rgba(255,240,210,.45)" }} />
      </div>
    </div>
  );
}
