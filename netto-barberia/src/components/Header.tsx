"use client";

import { useEffect, useState } from "react";
import { hhmm } from "@/lib/tempo";
import { Logo } from "./Logo";
import { TastoPrenota, useDisponibilita } from "./Stato";

const VOCI = [
  { href: "#listino", testo: "Listino" },
  { href: "#barbieri", testo: "Barbieri" },
  { href: "#posto", testo: "Orari e indirizzo" },
];

export function Header() {
  const { stato, posto } = useDisponibilita();
  const [scorsa, setScorsa] = useState(false);

  useEffect(() => {
    const leggi = () => setScorsa(window.scrollY > window.innerHeight * 0.6);
    leggi();
    window.addEventListener("scroll", leggi, { passive: true });
    return () => window.removeEventListener("scroll", leggi);
  }, []);

  return (
    <header className="testata" data-scorsa={scorsa ? "1" : undefined}>
      <div className="dentro testata-dentro">
        <a href="#inizio" className="testata-logo">
          <Logo />
          <span className="sr-only">, torna all&apos;inizio</span>
        </a>
        <nav aria-label="Sezioni" className="testata-nav">
          {VOCI.map((v) => (
            <a key={v.href} href={v.href}>
              {v.testo}
            </a>
          ))}
        </nav>
        <div className="testata-destra">
          <p className="testata-stato">
            {stato ? (
              <>
                <span className={stato.aperto ? "pallino pallino-on" : "pallino"} aria-hidden="true" />
                {stato.testo}
              </>
            ) : (
              "Mar–sab"
            )}
          </p>
          <TastoPrenota className="bottone bottone-piccolo" tabIndex={scorsa ? 0 : -1}>
            Prenota{posto ? ` · ${posto.quando} ${hhmm(posto.inizio)}` : ""}
          </TastoPrenota>
        </div>
      </div>
    </header>
  );
}
