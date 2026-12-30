"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { STUDIO } from "@data/studio";
import { Marchio } from "./Marchio";
import { Chiudi, Menu, Telefono } from "./Icone";
import { useStato } from "./Stato";

const VOCI = [
  { href: "/#prezzi", t: "Prezzi e rate" },
  { href: "/#trattamenti", t: "Trattamenti" },
  { href: "/#persone", t: "Chi c'è" },
  { href: "/#studio", t: "Studio e orari" },
  { href: "/#domande", t: "Domande" },
];

export function Header() {
  const [staccata, setStaccata] = useState(false);
  const [menu, setMenu] = useState(false);
  const { apriCassetto } = useStato();

  useEffect(() => {
    const f = () => setStaccata(window.scrollY > 8);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [menu]);

  return (
    <header className="testata" data-staccata={staccata || menu ? "" : undefined}>
      <a className="salta" href="#contenuto">
        Vai al contenuto
      </a>
      <div className="gabbia testata-riga">
        <Link className="marchio" href="/" aria-label="Moro & Associati, studio dentistico ad Alessandria: torna all'inizio">
          <Marchio />
        </Link>
        <nav className="nav" aria-label="Sezioni">
          {VOCI.map((v) => (
            <a key={v.href} href={v.href}>
              {v.t}
            </a>
          ))}
        </nav>
        <div className="testata-azioni">
          <a className="testata-tel" href={`tel:${STUDIO.telefonoLink}`} aria-label={`Chiama lo studio, ${STUDIO.telefono}`}>
            <Telefono size={20} />
            <span>{STUDIO.telefono}</span>
          </a>
          <button className="btn btn--contorno btn--piccolo testata-prenota" onClick={() => apriCassetto({ motivo: "prima" })}>
            Prenota
          </button>
          <button className="icona-btn solo-mobile" aria-expanded={menu} aria-controls="menu-mobile" aria-label={menu ? "Chiudi il menu" : "Apri il menu"} onClick={() => setMenu((m) => !m)}>
            {menu ? <Chiudi size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
      {menu && (
        <nav className="menu" id="menu-mobile" aria-label="Menu">
          {VOCI.map((v) => (
            <a key={v.href} className="voce" href={v.href} onClick={() => setMenu(false)}>
              {v.t}
            </a>
          ))}
          <Link className="voce" href="/#paura" onClick={() => setMenu(false)}>
            Paura del dentista
          </Link>
          <div className="menu-azioni">
            <button
              className="btn btn--grande"
              onClick={() => {
                setMenu(false);
                apriCassetto({ motivo: "prima" });
              }}
            >
              Prenota la prima visita · 60 €
            </button>
            <a className="btn btn--contorno" href={`tel:${STUDIO.urgenzeLink}`}>
              <Telefono size={20} /> Urgenze {STUDIO.urgenze}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
