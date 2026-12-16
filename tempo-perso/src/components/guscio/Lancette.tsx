"use client";
import { useEffect, useRef } from "react";

/** Quadrante SVG con l'ora reale del visitatore. Le lancette si aggiornano a ogni fotogramma. */
export function Lancette({
  dimensione = 54,
  tacche = 12,
  forzaOra,
  className,
}: {
  dimensione?: number;
  tacche?: number;
  forzaOra?: number | null; // se impostata, la lancetta delle ore punta lì (menu)
  className?: string;
}) {
  const ore = useRef<SVGGElement>(null);
  const min = useRef<SVGGElement>(null);
  const sec = useRef<SVGGElement>(null);
  const forza = useRef<number | null | undefined>(forzaOra);
  useEffect(() => {
    forza.current = forzaOra;
  }, [forzaOra]);
  const angoloOre = useRef<number | null>(null);

  useEffect(() => {
    let raf = 0;
    const ridotto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const giro = () => {
      const d = new Date();
      const s = d.getSeconds() + (ridotto ? 0 : d.getMilliseconds() / 1000);
      const m = d.getMinutes() + s / 60;
      const h = (d.getHours() % 12) + m / 60;
      const bersaglio = forza.current != null ? (forza.current % 12) * 30 : h * 30;
      // la lancetta delle ore si sposta con una molla (verso il link nel menu)
      const a = angoloOre.current ?? bersaglio;
      let diff = bersaglio - a;
      diff = ((diff + 540) % 360) - 180;
      angoloOre.current = Math.abs(diff) < 0.05 ? bersaglio : a + diff * 0.12;
      ore.current?.setAttribute("transform", `rotate(${angoloOre.current} 50 50)`);
      min.current?.setAttribute("transform", `rotate(${forza.current != null ? angoloOre.current : m * 6} 50 50)`);
      sec.current?.setAttribute("transform", `rotate(${s * 6} 50 50)`);
      raf = requestAnimationFrame(giro);
    };
    raf = requestAnimationFrame(giro);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <svg viewBox="0 0 100 100" width={dimensione} height={dimensione} className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="49" fill="#121314" />
      <circle cx="50" cy="50" r="47.5" fill="none" stroke="#B9A27A" strokeWidth="1" />
      {Array.from({ length: tacche * 5 }, (_, i) => {
        const grande = i % 5 === 0;
        if (tacche < 12 && !grande) return null;
        return (
          <line
            key={i}
            x1="50"
            y1={grande ? 5.5 : 5.5}
            x2="50"
            y2={grande ? 12 : 8}
            stroke={grande ? "#F1ECE2" : "#8D9096"}
            strokeWidth={grande ? 1.6 : 0.6}
            transform={`rotate(${i * 6} 50 50)`}
          />
        );
      })}
      <g ref={ore}>
        <path d="M50 54 L48.4 50 L50 25 L51.6 50 Z" fill="#F1ECE2" />
      </g>
      <g ref={min}>
        <path d="M50 55 L48.9 50 L50 10 L51.1 50 Z" fill="#F1ECE2" />
      </g>
      <g ref={sec}>
        <line x1="50" y1="60" x2="50" y2="8" stroke="#B9A27A" strokeWidth="0.7" />
      </g>
      <circle cx="50" cy="50" r="2.2" fill="#B9A27A" />
    </svg>
  );
}
