"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";

/**
 * Misura fin dove arriva chi legge: un evento al 50% e uno al 90% della pagina, una volta sola per visita.
 * Parte solo dopo il consenso (lo decide track()): se il consenso arriva dopo, la soglia già passata viene mandata allora.
 */
export function Profondita() {
  useEffect(() => {
    const soglie = [50, 90];
    const mandate = new Set<number>();
    let massimo = 0;
    let raf = 0;
    const prova = () => {
      for (const s of soglie) {
        if (massimo < s || mandate.has(s)) continue;
        const st = window.__apexStrumenti;
        if (!st || !(st.analytics || st.ads || st.meta)) return; // niente consenso: si riprova quando arriva
        mandate.add(s);
        track("scorrimento", { soglia: s });
      }
    };
    const misura = () => {
      raf = 0;
      const alta = document.documentElement.scrollHeight - window.innerHeight;
      if (alta <= 0) return;
      massimo = Math.max(massimo, Math.round((window.scrollY / alta) * 100));
      prova();
    };
    const chiedi = () => {
      if (!raf) raf = requestAnimationFrame(misura);
    };
    window.addEventListener("scroll", chiedi, { passive: true });
    window.addEventListener("apex-strumenti", prova);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", chiedi);
      window.removeEventListener("apex-strumenti", prova);
    };
  }, []);
  return null;
}
