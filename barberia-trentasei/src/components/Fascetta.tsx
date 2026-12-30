"use client";

import { useEffect, useState } from "react";
import { useStato } from "./Stato";

/** Fascetta in alto: compare solo quando il manifesto (che ha già il suo tasto) è uscito dallo schermo. */
export function Fascetta() {
  const { apri } = useStato();
  const [su, setSu] = useState(false);
  useEffect(() => {
    const m = document.getElementById("inizio");
    const f = document.getElementById("finale");
    if (!m || !f) return;
    const visti = new Set<Element>([m]);
    const io = new IntersectionObserver((voci) => {
      voci.forEach((v) => (v.isIntersecting ? visti.add(v.target) : visti.delete(v.target)));
      setSu(!visti.size);
    });
    io.observe(m);
    io.observe(f);
    return () => io.disconnect();
  }, []);

  return (
    <div className={`fascetta${su ? " su" : ""}`} inert={!su}>
      <a href="#inizio" className="fascetta-nome" aria-label="Barberia Trentasei, torna in cima">
        Trentasei
      </a>
      <nav aria-label="Sezioni" className="fascetta-nav">
        <a href="#prezzi">Prezzi</a>
        <a href="#barbieri">Barbieri</a>
        <a href="#lavori">Lavori</a>
        <a href="#dove">Orari</a>
      </nav>
      <button type="button" className="tasto tasto-rosso" onClick={() => apri()}>
        Prenota
      </button>
    </div>
  );
}
