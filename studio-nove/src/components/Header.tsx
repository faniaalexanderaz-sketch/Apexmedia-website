"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { statoSalone } from "@/lib/agenda";
import { useStato } from "./Stato";

const VOCI = [
  { href: "/#colore", t: "Colore" },
  { href: "/#trova", t: "Prova il colore" },
  { href: "/#listino", t: "Listino" },
  { href: "/#team", t: "Stylist" },
  { href: "/#info", t: "Dove e orari" },
];

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`logo ${className}`}>
      Studio N°9
    </span>
  );
}

export function BadgeLive() {
  const { ora, prenotazioni, pronto } = useStato();
  const stato = pronto && ora ? statoSalone(ora, prenotazioni) : null;
  return (
    <p className="live" aria-live="polite">
      <span className={`live-punto${stato?.aperto ? " live-punto--aperto" : ""}`} aria-hidden="true" />
      <span>{stato ? stato.testo : "Controllo l’agenda…"}</span>
    </p>
  );
}

/** `copertina`: sulla home la barra è trasparente sopra la copertina e il suo Prenota compare solo dopo. */
export function Header({ copertina = false }: { copertina?: boolean }) {
  const { apriCassetto } = useStato();
  const [menu, setMenu] = useState(false);
  const [sotto, setSotto] = useState(false);

  useEffect(() => {
    const f = () => setSotto(window.scrollY > (copertina ? window.innerHeight * 0.6 : 8));
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, [copertina]);

  useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [menu]);

  return (
    <header className={`testata${copertina ? " testata--copertina" : ""}${sotto ? " testata--sotto" : ""}${menu ? " testata--menu" : ""}`}>
      <a className="salta" href="#contenuto">
        Vai al contenuto
      </a>
      <div className="testata-riga">
        <Link href="/" className="testata-logo" aria-label="Studio N°9, torna all’inizio">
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
        <button className="bottone bottone--primo testata-cta" onClick={() => apriCassetto()}>
          Prenota
        </button>
        <button className="testata-menu" aria-expanded={menu} aria-controls="menu-principale" onClick={() => setMenu((m) => !m)}>
          {menu ? "Chiudi" : "Menu"}
        </button>
      </div>
    </header>
  );
}
