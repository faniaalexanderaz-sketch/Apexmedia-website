"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { movimentoRidotto } from "@/lib/preferenze";

/** Un importo che scorre morbido verso il nuovo valore (aria-live sul contenitore, non qui). */
export function Contatore({ valore, formato, className = "" }: { valore: number; formato: (v: number) => string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const attuale = useRef(valore);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (movimentoRidotto()) {
      attuale.current = valore;
      el.textContent = formato(valore);
      return;
    }
    const o = { v: attuale.current };
    const tw = gsap.to(o, {
      v: valore,
      duration: 0.6,
      ease: "power2.out",
      onUpdate: () => {
        attuale.current = o.v;
        el.textContent = formato(o.v);
      },
    });
    return () => {
      tw.kill();
    };
  }, [valore, formato]);
  return (
    <span ref={ref} className={`cifre ${className}`} suppressHydrationWarning>
      {formato(valore)}
    </span>
  );
}
