"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { paginaCambiata, registraVelo } from "./transizione";
import { Monogramma } from "../brand/Logo";

/** Velo liquido dorato che scende, copre e svela la nuova pagina (≈900 ms, expo.inOut). */
export function PageVeil() {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const primo = useRef(true);

  useEffect(() => {
    const el = ref.current!;
    const mono = el.querySelector("[data-mono]");
    registraVelo({
      copri: () =>
        new Promise((ok) => {
          gsap.set(el, { yPercent: -110, visibility: "visible" });
          gsap.set(mono, { opacity: 0, scale: 0.92 });
          gsap
            .timeline({ onComplete: () => ok() })
            .to(el, { yPercent: 0, duration: 0.48, ease: "expo.inOut" })
            .to(mono, { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out" }, "-=0.12");
        }),
      svela: () =>
        new Promise((ok) => {
          gsap
            .timeline({ onComplete: () => (gsap.set(el, { visibility: "hidden" }), ok()) })
            .to(mono, { opacity: 0, duration: 0.15 })
            .to(el, { yPercent: 112, duration: 0.48, ease: "expo.inOut" }, "<");
        }),
    });
    return () => registraVelo(null);
  }, []);

  useEffect(() => {
    if (primo.current) {
      primo.current = false;
      return;
    }
    document.documentElement.classList.remove("intro-on");
    // una frame per lasciare montare la nuova pagina
    requestAnimationFrame(() => paginaCambiata());
  }, [pathname]);

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-x-0 -top-[10vh] z-[90] h-[120vh]" style={{ visibility: "hidden" }}>
      <div className="absolute inset-x-0 top-0 bottom-[110px]" style={{ background: "linear-gradient(180deg,#7a5e22 0%,#c9a24b 45%,#e8d3a0 75%,#c9a24b 100%)" }} />
      <svg className="absolute inset-x-0 bottom-0 h-[112px] w-full" viewBox="0 0 1440 112" preserveAspectRatio="none">
        <defs>
          <linearGradient id="velo-colata" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c9a24b" />
            <stop offset="1" stopColor="#8a6d2c" />
          </linearGradient>
        </defs>
        <path
          fill="url(#velo-colata)"
          d="M0 0h1440v38c-40 0-52 30-74 30s-30-22-64-22-38 52-70 52-36-48-78-48-50 20-92 20-48-34-96-34-40 60-80 60-44-58-92-58-52 24-96 24-44-40-90-40-42 70-78 70-40-66-84-66-56 30-100 30S96 22 64 22 20 40 0 40z"
        />
      </svg>
      <div data-mono className="absolute inset-0 grid place-items-center pb-[110px]">
        <Monogramma className="h-16 w-auto opacity-90 [filter:brightness(0.08)]" titolo="" />
      </div>
    </div>
  );
}
