"use client";

import { useModo, useOra } from "@/lib/modo";
import { serataDiOggi } from "@/lib/serate";
import { statoLocale } from "@/lib/tempo";
import { Interruttore } from "./Interruttore";
import { Logo } from "./Logo";

const NAV = [
  { href: "#menu", testo: "Menu" },
  { href: "#serate", testo: "Serate" },
  { href: "#prenota", testo: "Prenota" },
  { href: "#dove", testo: "Dove siamo" },
];

function StatoLive() {
  const o = useOra();
  const modo = useModo();
  if (!o) return <p className="stato stato-vuoto" aria-hidden="true">&nbsp;</p>;
  const s = statoLocale(o, serataDiOggi(o));
  return (
    <p className={`stato${s.aperto ? " aperto" : ""}${s.notte ? " di-notte" : ""}`} data-modo-attivo={modo}>
      <span className="stato-punto" aria-hidden="true" />
      {s.testo}
    </p>
  );
}

export function Header() {
  return (
    <header className="testata">
      <div className="testata-riga">
        <a href="#top" className="testata-logo">
          <Logo />
        </a>
        <nav className="nav" aria-label="Sezioni">
          {NAV.map((n) => (
            <a key={n.href} href={n.href}>{n.testo}</a>
          ))}
        </nav>
        <StatoLive />
        <Interruttore />
      </div>
    </header>
  );
}
