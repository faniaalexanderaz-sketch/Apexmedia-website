"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Numero a rulli: ogni cifra scorre fino al valore (come un contachilometri).
 * Parte da 0 quando entra nello schermo, poi scorre a ogni cambio di valore.
 * Con "riduci movimento" il numero cambia e basta.
 */
export default function Rullo({ valore, className = "" }: { valore: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const o = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisto(true);
          o.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    o.observe(el);
    return () => o.disconnect();
  }, []);

  const testo = String(Math.round(valore));
  const cifre = [...testo];
  return (
    <span ref={ref} className={`rullo ${className}`} aria-label={testo} role="img">
      {cifre.map((c, i) => {
        const n = Number(c);
        return (
          <span key={cifre.length - i} className="rullo-colonna" aria-hidden="true">
            {/* la cifra vera tiene la larghezza, la colonna scorre sopra */}
            <span className="invisible">{c}</span>
            <span className="rullo-nastro" style={{ transform: `translateY(${-(visto ? n : 0) * 10}%)`, transitionDelay: `${i * 70}ms` }}>
              {"0123456789".split("").map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
