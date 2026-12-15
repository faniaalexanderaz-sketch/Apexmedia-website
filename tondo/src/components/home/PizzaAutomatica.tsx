"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { Ricetta } from "@/data/tipi";
import { Pizza } from "../pizza/Pizza";

/** Sequenza dell'hero: tre pizze che si compongono da sole, un ingrediente alla volta. */
const GIRO: Ricetta[] = [
  { impasto: "classico", base: "pomodoro", ingredienti: ["fior-di-latte", "nduja", "cipolla", "miele"], finiture: ["basilico"] },
  { impasto: "classico", base: "zucca", ingredienti: ["fior-di-latte", "salsiccia", "salvia", "nocciole"], finiture: ["pepe"] },
  { impasto: "integrale", base: "bianca", ingredienti: ["cavolo-nero", "acciughe", "aglio"], finiture: ["limone", "olio"] },
];

export function PizzaAutomatica({ className }: { className?: string }) {
  const ridotto = useReducedMotion();
  const [giro, setGiro] = useState(0);
  const [passo, setPasso] = useState(99);
  const box = useRef<HTMLDivElement>(null);
  const visibile = useRef(true);

  useEffect(() => {
    if (ridotto) return;
    const io = new IntersectionObserver(([e]) => (visibile.current = e.isIntersecting));
    if (box.current) io.observe(box.current);
    setPasso(0);
    const t = window.setInterval(() => {
      if (!visibile.current || document.hidden) return;
      setPasso((p) => {
        const totale = GIRO[giro % GIRO.length].ingredienti.length + GIRO[giro % GIRO.length].finiture.length;
        if (p >= totale + 3) {
          setGiro((g) => g + 1);
          return 0;
        }
        return p + 1;
      });
    }, 1300);
    return () => {
      window.clearInterval(t);
      io.disconnect();
    };
  }, [ridotto, giro]);

  const r = GIRO[giro % GIRO.length];
  const n = r.ingredienti.length;
  const ricetta: Ricetta = {
    ...r,
    ingredienti: r.ingredienti.slice(0, passo),
    finiture: passo > n ? r.finiture.slice(0, passo - n) : [],
  };
  return (
    <div ref={box} className={className}>
      <Pizza ricetta={ricetta} className="h-full w-full" titolo="Una pizza che si compone da sola: impasto, base e ingredienti che cadono uno alla volta" />
    </div>
  );
}
