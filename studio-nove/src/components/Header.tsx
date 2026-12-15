"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { statoSalone } from "@/lib/agenda";
import { useStato } from "./Stato";

const VOCI = [
  { href: "/#servizi", t: "Servizi" },
  { href: "/#colore", t: "Colore" },
  { href: "/#team", t: "Team" },
  { href: "/#lavori", t: "Lavori" },
];

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`logo ${className}`}>
      Studio <em>N°9</em>
    </span>
  );
}

export function BadgeLive() {
  const { ora, prenotazioni, pronto } = useStato();
  const stato = pronto && ora ? statoSalone(ora, prenotazioni) : null;
  return (
    <p className="live" aria-live="polite">
      <span className={`live-punto${stato?.aperto ? " live-punto--aperto" : ""}`} aria-hidden="true" />
      <span>{stato ? stato.testo : "Controllo l'agenda…"}</span>
    </p>
  );
}

export function Header() {
  const { apriCassetto } = useStato();
  const [menu, setMenu] = useState(false);
  const [sotto, setSotto] = useState(false);

  useEffect(() => {
    const f = () => setSotto(window.scrollY > 24);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [menu]);

  return (
    <header className={`testata${sotto ? " testata--sotto" : ""}${menu ? " testata--menu" : ""}`}>
      <a className="salta" href="#contenuto">
        Vai al contenuto
      </a>
      <div className="testata-riga">
        <Link href="/" className="testata-logo" aria-label="Studio N°9, torna all'inizio">
          <Logo />
        </Link>
        <nav aria-label="Principale" className="testata-nav" id="menu-principale">
          <ul>
            {VOCI.map((v) => (
              <li key={v.href}>
                <a href={v.href} onClick={() => setMenu(false)}>
                  {v.t}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="testata-live">
          <BadgeLive />
        </div>
        <button className="bottone bottone--rame testata-cta" onClick={() => apriCassetto()}>
          Prenota
        </button>
        <button className="testata-menu" aria-expanded={menu} aria-controls="menu-principale" onClick={() => setMenu((m) => !m)}>
          {menu ? "Chiudi" : "Menu"}
        </button>
      </div>
    </header>
  );
}
