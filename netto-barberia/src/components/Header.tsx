"use client";

import { useDisponibilita, useStato } from "./Stato";
import { Logo } from "./Logo";
import { hhmm } from "@/lib/tempo";

const VOCI = [
  { href: "#servizi", testo: "Servizi" },
  { href: "#posto", testo: "Il posto" },
  { href: "#lavori", testo: "Lavori" },
  { href: "#orari", testo: "Orari" },
];

export function Header() {
  const { prenota } = useStato();
  const { stato, posto } = useDisponibilita();
  return (
    <header className="testata">
      <div className="testata-dentro">
        <a href="#inizio" className="testata-logo">
          <Logo />
          <span className="sr-only"> · torna all&apos;inizio</span>
        </a>
        <nav aria-label="Sezioni" className="testata-nav">
          {VOCI.map((v) => (
            <a key={v.href} href={v.href}>
              {v.testo}
            </a>
          ))}
        </nav>
        <p className="testata-stato" aria-live="polite">
          {stato ? (
            <>
              <span className={stato.aperto ? "pallino pallino-on" : "pallino"} aria-hidden="true" />
              <span>{stato.testo}</span>
              {posto && (
                <span className="testata-posto">
                  · primo posto {posto.quando === "oggi" ? "" : `${posto.quando} `}
                  {hhmm(posto.inizio)}
                </span>
              )}
            </>
          ) : (
            <span>Solo su appuntamento</span>
          )}
        </p>
        <button type="button" className="bottone bottone-piccolo" onClick={() => prenota()}>
          Prenota
        </button>
      </div>
    </header>
  );
}
