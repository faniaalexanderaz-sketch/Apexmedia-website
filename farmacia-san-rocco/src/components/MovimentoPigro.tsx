"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Movimento = dynamic(() => import("./Movimento"), { ssr: false });

/** GSAP arriva solo quando il browser ha finito il lavoro importante: la pagina diventa interattiva prima. */
export function MovimentoPigro() {
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const via = () => setPronto(true);
    // Safari non ha requestIdleCallback: lì basta un piccolo ritardo.
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(via, { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(via, 1200);
    return () => clearTimeout(t);
  }, []);
  return pronto ? <Movimento /> : null;
}
