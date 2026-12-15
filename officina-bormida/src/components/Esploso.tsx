"use client";

import { useEffect, useRef } from "react";
import { caricaGsap, movimentoRidotto, quandoLibero } from "@/lib/gsap";

type Modo = "monta" | "smonta";

/**
 * Anima un disegno esploso: i pezzi (<g data-parte data-dx data-dy>) scorrono lungo l'asse
 * legati allo scroll; le quote (data-quota) si disegnano quando il disegno entra in vista.
 * Senza JS o con "riduci movimento" il disegno resta fermo, smontato, con le quote già tracciate.
 */
export default function Esploso({
  children,
  modo,
  inizio = "top 85%",
  fine = "center 35%",
  className,
}: {
  children: React.ReactNode;
  modo: Modo;
  inizio?: string;
  fine?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || movimentoRidotto()) return;
    let pulisci = () => {};
    let annullato = false;

    quandoLibero(() => {
      caricaGsap().then(({ gsap, ScrollTrigger }) => {
        if (annullato) return;
        const ctx = gsap.context(() => {
          const parti = gsap.utils.toArray<SVGGElement>("[data-parte]", el);
          const esploso = (p: SVGGElement) => ({ x: Number(p.dataset.dx ?? 0), y: Number(p.dataset.dy ?? 0) });
          const montato = { x: 0, y: 0 };

          const tl = gsap.timeline({
            scrollTrigger: { trigger: el, start: inizio, end: fine, scrub: true },
            defaults: { ease: "power4.inOut" },
          });
          parti.forEach((p, i) => {
            const [da, a] = modo === "monta" ? [esploso(p), montato] : [montato, esploso(p)];
            tl.fromTo(p, da, { ...a, duration: 1 }, i * 0.12);
          });

          // quote: tratto che si disegna, poi testo e frecce
          const quote = gsap.utils.toArray<SVGPathElement>("[data-quota]", el);
          const resto = gsap.utils.toArray<SVGElement>("[data-quota-gruppo] text, [data-quota-gruppo] path:not([data-quota])", el);
          gsap.set(quote, { strokeDasharray: 1, strokeDashoffset: 1 });
          gsap.set(resto, { opacity: 0 });
          ScrollTrigger.create({
            trigger: el,
            start: "top 75%",
            once: true,
            onEnter: () => {
              gsap.to(quote, { strokeDashoffset: 0, duration: 0.5, ease: "steps(12)", stagger: 0.08 });
              gsap.to(resto, { opacity: 1, duration: 0.01, delay: 0.5, stagger: 0.06 });
            },
          });
        }, el);
        pulisci = () => ctx.revert();
      });
    });
    return () => {
      annullato = true;
      pulisci();
    };
  }, [modo, inizio, fine]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
