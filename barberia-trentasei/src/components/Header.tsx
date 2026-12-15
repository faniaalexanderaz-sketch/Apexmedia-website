"use client";

import { Logo } from "./Grafica";
import { useDisponibilita, useStato } from "./Stato";

const VOCI = [
  { href: "#servizi", nome: "Servizi" },
  { href: "#barbieri", nome: "Barbieri" },
  { href: "#lavori", nome: "Lavori" },
  { href: "#dove", nome: "Dove siamo" },
];

export function Header() {
  const { apri } = useStato();
  const { stato } = useDisponibilita();
  return (
    <header className="testata">
      <div className="testata-riga">
        <a href="#inizio" className="testata-logo">
          <Logo />
        </a>
        <nav className="testata-nav" aria-label="Sezioni">
          <ul>
            {VOCI.map((v) => (
              <li key={v.href}>
                <a href={v.href}>{v.nome}</a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="stato-live" aria-live="polite">
          <span className={`stato-punto${stato?.aperto ? " aperto" : ""}`} aria-hidden="true" />
          <span>{stato ? stato.testo : "Controllo l'agenda…"}</span>
        </p>
        <button type="button" className="btn btn-mattone testata-cta" onClick={() => apri()}>
          Prenota
        </button>
      </div>
    </header>
  );
}
