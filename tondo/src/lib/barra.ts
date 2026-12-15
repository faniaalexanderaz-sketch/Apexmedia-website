"use client";

import { useEffect } from "react";

/** Le pagine con una barra fissa in basso la dichiarano: badge e avvisi salgono sopra. */
export function useBarraBasso(px: number, attiva = true) {
  useEffect(() => {
    const el = document.documentElement;
    if (!attiva) return;
    const mq = window.matchMedia("(max-width: 1023px)");
    const f = () => el.style.setProperty("--barra-basso", mq.matches ? `${px}px` : "0px");
    f();
    mq.addEventListener("change", f);
    return () => {
      mq.removeEventListener("change", f);
      el.style.setProperty("--barra-basso", "0px");
    };
  }, [px, attiva]);
}
