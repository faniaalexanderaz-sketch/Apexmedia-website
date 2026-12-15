"use client";

import { useEffect, useState } from "react";
import { useDisponibilita, useStato } from "./Stato";

const VOCI = [
  { href: "#listino", nome: "Listino" },
  { href: "#barbieri", nome: "Barbieri" },
  { href: "#lavori", nome: "Lavori" },
  { href: "#dove", nome: "Dove" },
];

/** Testata sottile: si nasconde scendendo, torna appena risali. */
export function Testata() {
  const { apri } = useStato();
  const { stato } = useDisponibilita();
  const [via, setVia] = useState(false);

  useEffect(() => {
    let ultimo = window.scrollY;
    const scorri = () => {
      const y = window.scrollY;
      if (y > ultimo + 4 && y > 200) setVia(true);
      else if (y < ultimo - 4 || y < 200) setVia(false);
      ultimo = y;
    };
    window.addEventListener("scroll", scorri, { passive: true });
    return () => window.removeEventListener("scroll", scorri);
  }, []);

  const [corto, resto] = stato ? stato.testo.split(" · ") : ["", ""];
  return (
    <header className={`testata${via ? " via" : ""}`}>
      <a href="#inizio" className="marchio" aria-label="Barberia Trentasei, torna su">
        <span className="marchio-nome">Trentasei</span>
        <span className="marchio-sotto">Barberia · AL</span>
      </a>
      <nav aria-label="Sezioni" className="testata-nav">
        {VOCI.map((v) => (
          <a key={v.href} href={v.href}>
            {v.nome}
          </a>
        ))}
      </nav>
      <p className="stato" aria-live="polite">
        {stato ? (
          <>
            <span className={`puntino${stato.aperto ? " vivo" : ""}`} aria-hidden="true" />
            <span>{corto}</span>
            {resto && <span className="stato-resto"> · {resto}</span>}
          </>
        ) : (
          <span className="stato-attesa">Via San Lorenzo 36</span>
        )}
      </p>
      <button type="button" className="tasto tasto-rosso tasto-testata" onClick={() => apri()}>
        Prenota
      </button>
    </header>
  );
}
