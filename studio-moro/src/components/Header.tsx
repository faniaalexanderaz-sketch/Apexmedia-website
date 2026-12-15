"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { STUDIO } from "@data/studio";
import { Monogramma } from "./Marchio";
import { BottonePrenota, ProssimoPill } from "./Prossimo";
import { Chiudi, Freccia, Menu, Telefono } from "./Icone";
import { useStato } from "./Stato";

const VOCI = [
  { href: "/#trattamenti", t: "Trattamenti" },
  { href: "/#prezzi", t: "Prezzi" },
  { href: "/#team", t: "Team" },
  { href: "/#studio", t: "Lo studio" },
  { href: "/#contatti", t: "Contatti" },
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
    <header className={`testata${staccata || menu ? " testata--staccata" : ""}`}>
      <a className="salta" href="#contenuto">
        Vai al contenuto
      </a>
      <div className="gabbia">
        <Link className="marchio" href="/" aria-label="Moro & Associati, studio dentistico ad Alessandria: torna all'inizio">
          <Monogramma />
          <span className="marchio-testo">
            <b>Moro &amp; Associati</b>
            <span>Studio dentistico · Alessandria</span>
          </span>
        </Link>
        <nav className="nav" aria-label="Sezioni">
          {VOCI.map((v) => (
            <a key={v.href} href={v.href}>
              {v.t}
            </a>
          ))}
        </nav>
        <div className="testata-azioni">
          <ProssimoPill />
          <BottonePrenota className="btn btn--piccolo" />
          <a className="icona-btn solo-mobile" href={`tel:${STUDIO.telefonoLink}`} aria-label={`Chiama lo studio, ${STUDIO.telefono}`}>
            <Telefono size={22} />
          </a>
          <button className="icona-btn solo-mobile" aria-expanded={menu} aria-controls="menu-mobile" aria-label={menu ? "Chiudi il menu" : "Apri il menu"} onClick={() => setMenu((m) => !m)}>
            {menu ? <Chiudi size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {menu && (
        <nav className="menu" id="menu-mobile" aria-label="Menu">
          {VOCI.map((v) => (
            <a key={v.href} className="voce" href={v.href} onClick={() => setMenu(false)}>
              {v.t} <Freccia size={22} />
            </a>
          ))}
          <Link className="voce" href="/#preventivo" onClick={() => setMenu(false)}>
            Preventivo e rate <Freccia size={22} />
          </Link>
          <Link className="voce" href="/#paura" onClick={() => setMenu(false)}>
            Paura del dentista? <Freccia size={22} />
          </Link>
          <div style={{ marginTop: "1.5rem", display: "grid", gap: "0.75rem" }}>
            <button
              className="btn btn--grande"
              onClick={() => {
                setMenu(false);
                apriCassetto({ motivo: "prima" });
              }}
            >
              Prenota la prima visita
            </button>
            <a className="btn btn--contorno" href={`tel:${STUDIO.urgenzeLink}`}>
              <Telefono size={20} /> Urgenze: {STUDIO.urgenze}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
