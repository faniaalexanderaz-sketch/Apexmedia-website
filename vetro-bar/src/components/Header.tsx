"use client";

import { useOra } from "@/lib/modo";
import { serataDiOggi } from "@/lib/serate";
import { statoLocale } from "@/lib/tempo";
import { Interruttore } from "./Interruttore";

const NAV = {
  giorno: [
    { href: "#listino", testo: "Listino" },
    { href: "#spazio", testo: "Lo spazio" },
    { href: "#prenota", testo: "Prenota" },
    { href: "#dove", testo: "Dove" },
  ],
  notte: [
    { href: "#serate", testo: "Serate" },
    { href: "#cocktail", testo: "Cocktail" },
    { href: "#tavoli", testo: "Tavoli" },
    { href: "#dove", testo: "Dove" },
  ],
};

/** "Aperto · chiude alle 21:00": lo dice l'orologio di Alessandria, non il build. */
export function StatoLive({ className = "" }: { className?: string }) {
  const o = useOra();
  if (!o) return <p className={`stato stato-vuoto ${className}`} aria-hidden="true">&nbsp;</p>;
  const s = statoLocale(o, serataDiOggi(o));
  return (
    <p className={`stato${s.aperto ? " aperto" : ""} ${className}`}>
      <span className="stato-punto" aria-hidden="true" />
      {s.testo}
    </p>
  );
}

export function Header() {
  return (
    <header className="testata">
      <a href="#top" className="marchio" aria-label="Vetro Bar & Club, torna su">
        Vetro
      </a>
      {(["giorno", "notte"] as const).map((m) => (
        <nav key={m} className={`nav ${m === "giorno" ? "g" : "n"}`} aria-label="Sezioni">
          {NAV[m].map((n) => (
            <a key={n.href} href={n.href}>{n.testo}</a>
          ))}
        </nav>
      ))}
      <StatoLive className="stato-testata" />
      <Interruttore />
    </header>
  );
}
