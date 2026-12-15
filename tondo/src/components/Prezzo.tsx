"use client";

import { animate, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { euro } from "@/lib/soldi";

/** Prezzo che conta fino al nuovo valore. Il lettore di schermo legge solo il valore finale. */
export function Prezzo({ valore, className }: { valore: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const precedente = useRef(valore);
  const ridotto = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const da = precedente.current;
    precedente.current = valore;
    if (ridotto || da === valore) {
      el.textContent = euro(valore);
      return;
    }
    const a = animate(da, valore, {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        el.textContent = euro(Math.round(v));
      },
    });
    return () => a.stop();
  }, [valore, ridotto]);
  return (
    <span className={className}>
      <span ref={ref} aria-hidden="true">
        {euro(valore)}
      </span>
      <span className="sr-only">{euro(valore)}</span>
    </span>
  );
}
