"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { paginaCambiata, registraVelo } from "./transizione";
import { Monogramma } from "../brand/Logo";

/**
 * Cambio pagina in due sipari: una colata d'oro e, subito dietro, un velluto nero con il monogramma
 * in lamina d'oro che si avvicina in prospettiva. All'uscita i sipari salgono e la pagina nuova
 * emerge leggermente inclinata. Circa 0,8 s in tutto.
 */
export function PageVeil() {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const primo = useRef(true);

  useEffect(() => {
    const el = ref.current!;
    const oro = el.querySelector("[data-oro]");
    const nero = el.querySelector("[data-nero]");
    const mono = el.querySelector("[data-mono]");
    const filo = el.querySelector("[data-filo]");
    registraVelo({
      copri: () =>
        new Promise((ok) => {
          gsap.set(el, { visibility: "visible" });
          gsap.set([oro, nero], { yPercent: 110 });
          gsap.set(mono, { opacity: 0, scale: 0.7, rotationX: 55, transformPerspective: 900 });
          gsap.set(filo, { scaleX: 0 });
          gsap
            .timeline({ onComplete: () => ok() })
            .to(oro, { yPercent: 0, duration: 0.34, ease: "power3.inOut" })
            .to(nero, { yPercent: 0, duration: 0.34, ease: "power3.inOut" }, 0.07)
            .to(mono, { opacity: 1, scale: 1, rotationX: 0, duration: 0.3, ease: "power3.out" }, 0.22)
            .to(filo, { scaleX: 1, duration: 0.3, ease: "power2.out" }, 0.24);
        }),
      svela: () =>
        new Promise((ok) => {
          const main = document.getElementById("contenuto");
          gsap
            .timeline({ onComplete: () => (gsap.set(el, { visibility: "hidden" }), ok()) })
            .to(mono, { opacity: 0, scale: 1.15, duration: 0.2, ease: "power2.in" })
            .to(nero, { yPercent: -110, duration: 0.38, ease: "power3.inOut" }, 0.08)
            .to(oro, { yPercent: -110, duration: 0.38, ease: "power3.inOut" }, 0.15)
            .fromTo(
              main,
              { rotationX: 6, y: 40, transformPerspective: 1400, transformOrigin: "50% 0%" },
              { rotationX: 0, y: 0, duration: 0.7, ease: "expo.out", clearProps: "transform" },
              0.12,
            );
        }),
    });
    return () => registraVelo(null);
  }, []);

  useEffect(() => {
    if (primo.current) {
      primo.current = false;
      return;
    }
    // una frame per lasciare montare la nuova pagina
    requestAnimationFrame(() => paginaCambiata());
  }, [pathname]);

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] overflow-hidden" style={{ visibility: "hidden" }}>
      <div data-oro className="absolute inset-0" style={{ background: "linear-gradient(170deg,#7a5e22 0%,#c9a24b 35%,#f1dfae 55%,#c9a24b 72%,#8a6d2c 100%)" }} />
      <div data-nero className="absolute inset-0 grid place-items-center bg-noir">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_40%_at_50%_50%,rgba(201,162,75,0.16),transparent_70%)]" />
        <div className="relative flex flex-col items-center gap-5">
          <div data-mono>
            <Monogramma className="h-20 w-auto text-perla drop-shadow-[0_6px_30px_rgba(201,162,75,0.45)] md:h-24" titolo="" />
          </div>
          <span data-filo className="block h-px w-40 origin-center" style={{ background: "linear-gradient(90deg,transparent,#e8d3a0,transparent)" }} />
        </div>
      </div>
    </div>
  );
}
