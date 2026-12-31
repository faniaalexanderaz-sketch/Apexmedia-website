"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icona } from "@/components/ui/Icona";
import { LogoSito } from "./LogoSito";

const VOCI = [
  { href: "#orari", label: "Orari" },
  { href: "#prezzi", label: "Prezzi" },
  { href: "#corsi", label: "Corsi" },
  { href: "#trainer", label: "Trainer" },
  { href: "#dove", label: "Dove siamo" },
];

export function Header() {
  const [menu, setMenu] = useState(false);
  // Il tasto della prova sta già nell'apertura: in alto compare solo quando quello non si vede più,
  // e sparisce davanti al modulo. Così in ogni schermata c'è una sola azione.
  const [azione, setAzione] = useState(false);
  useEffect(() => {
    const visti = new Set<Element>();
    const oss = new IntersectionObserver((voci) => {
      voci.forEach((v) => (v.isIntersecting ? visti.add(v.target) : visti.delete(v.target)));
      setAzione(visti.size === 0);
    });
    ["azione-apertura", "prova"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) oss.observe(el);
    });
    return () => oss.disconnect();
  }, []);

  return (
    <header className="testata">
      <div className="testata-dentro">
        <Link href="/" className="testata-logo" aria-label="Kinetica, torna all'inizio">
          <LogoSito />
        </Link>
        <nav aria-label="Sezioni" className="testata-voci">
          {VOCI.map((v) => (
            <a key={v.href} href={v.href}>
              {v.label}
            </a>
          ))}
        </nav>
        <a href="#prova" className={`tasto tasto-testata ${azione ? "" : "nascosto"}`} aria-hidden={!azione} tabIndex={azione ? undefined : -1}>
          Prova gratis
        </a>
        <Link href="/accesso" className="testata-accedi">
          Accedi
        </Link>
        <button className="testata-menu" aria-expanded={menu} aria-controls="menu-mobile" onClick={() => setMenu((m) => !m)}>
          {menu ? "Chiudi" : "Menu"}
          <Icona nome={menu ? "chiudi" : "menu"} size={20} />
        </button>
      </div>
      {menu && (
        <nav id="menu-mobile" aria-label="Menu" className="menu-telefono">
          {[...VOCI, { href: "/accesso", label: "Accedi" }].map((v) => (
            <a key={v.href} href={v.href} onClick={() => setMenu(false)}>
              {v.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
