"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { esagono, rivellini, stella } from "@/lib/pianta";
import { movimentoRidotto } from "@/lib/preferenze";

/** Il ticket ha la forma della pianta della Cittadella. Quando tocca a te si "accende". */
export function StellaTicket({ codice, servizio, chiamato }: { codice: string; servizio: string; chiamato: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (!ref.current || movimentoRidotto()) return;
    const tw = gsap.fromTo(ref.current, { scale: 0.86, rotate: -8, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.7, ease: "back.out(1.4)", transformOrigin: "50% 50%" });
    return () => {
      tw.revert();
    };
  }, [codice]);
  useEffect(() => {
    if (!chiamato || !ref.current || movimentoRidotto()) return;
    gsap.fromTo(ref.current, { scale: 1 }, { scale: 1.05, duration: 0.35, yoyo: true, repeat: 1, ease: "power2.out", transformOrigin: "50% 50%" });
  }, [chiamato]);

  const fondo = chiamato ? "var(--c-notte)" : "var(--c-carta)";
  const testo = chiamato ? "var(--c-avorio)" : "var(--c-notte)";
  return (
    <svg ref={ref} viewBox="-104 -104 208 208" className="w-full max-w-[20rem]" role="img" aria-label={`Ticket ${codice}, ${servizio}`}>
      <path d={stella(100)} fill={fondo} stroke="var(--c-ottone)" strokeWidth="1.4" />
      <path d={stella(90)} fill="none" stroke="var(--c-ottone)" strokeWidth="0.6" strokeDasharray="2 3" opacity="0.9" />
      <path d={rivellini(100)} fill="none" stroke="var(--c-ottone)" strokeWidth="0.5" opacity="0.5" />
      <path d={esagono(52)} fill="none" stroke="var(--c-ottone)" strokeWidth="0.5" opacity="0.6" />
      <text x="0" y="-22" textAnchor="middle" fill={chiamato ? "var(--c-ottone-chiaro)" : "var(--c-ottone-testo)"} style={{ font: "600 9px var(--f-sans)", letterSpacing: "0.14em" }}>
        {servizio.toUpperCase()}
      </text>
      <text x="0" y="14" textAnchor="middle" fill={testo} style={{ font: "500 37px var(--f-serif)", fontVariantNumeric: "tabular-nums" }}>
        {codice}
      </text>
      <text x="0" y="36" textAnchor="middle" fill={chiamato ? "var(--c-avorio)" : "var(--c-muto)"} style={{ font: "400 8.5px var(--f-sans)" }}>
        Credito Cittadella · Alessandria Centro
      </text>
    </svg>
  );
}
