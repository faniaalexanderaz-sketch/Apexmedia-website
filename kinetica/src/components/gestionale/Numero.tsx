"use client";

import { animate, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

/** Numero che scorre al nuovo valore quando cambia (es. arriva un iscritto). */
export function Numero({ valore, formato }: { valore: number; formato: (v: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prima = useRef(valore);
  const ridotto = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (ridotto || prima.current === valore) {
      el.textContent = formato(valore);
      prima.current = valore;
      return;
    }
    const c = animate(prima.current, valore, { duration: 0.6, ease: [0.2, 0.8, 0.1, 1], onUpdate: (v) => (el.textContent = formato(v)) });
    prima.current = valore;
    return () => c.stop();
  }, [valore, formato, ridotto]);
  return (
    <span ref={ref} className="num">
      {formato(valore)}
    </span>
  );
}
