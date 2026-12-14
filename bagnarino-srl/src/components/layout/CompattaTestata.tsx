"use client";

import { useEffect } from "react";

/** Dopo qualche pixel di scroll la testata si compatta e mostra la linea sottile in basso */
export function CompattaTestata() {
  useEffect(() => {
    const t = document.getElementById("testata");
    if (!t) return;
    let attesa = false;
    const aggiorna = () => {
      attesa = false;
      t.dataset.compatta = window.scrollY > 12 ? "true" : "false";
    };
    const alloScroll = () => {
      if (!attesa) {
        attesa = true;
        requestAnimationFrame(aggiorna);
      }
    };
    aggiorna();
    window.addEventListener("scroll", alloScroll, { passive: true });
    return () => window.removeEventListener("scroll", alloScroll);
  }, []);
  return null;
}
