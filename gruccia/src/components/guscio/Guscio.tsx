"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useNegozio, negozio } from "@/lib/borsa";
import { Indice } from "./Indice";
import { Borsa } from "./Borsa";
import { Cursore } from "./Cursore";
import { Badge } from "./Badge";
import "./guscio.css";

export function Guscio({ children }: { children: React.ReactNode }) {
  const [indice, setIndice] = useState(false);
  const { borsa, aperta } = useNegozio();
  const path = usePathname();
  const home = path === "/";

  // chiudi l'indice quando si cambia pagina
  useEffect(() => {
    const t = setTimeout(() => setIndice(false), 0);
    return () => clearTimeout(t);
  }, [path]);

  return (
    <>
      <header className={`barra${home ? " barra-home" : ""}`}>
        <button type="button" className="barra-voce azione" aria-expanded={indice} aria-controls="indice" onClick={() => setIndice((v) => !v)}>
          {indice ? "Chiudi" : "Indice"}
        </button>
        <Link href="/" className="marchio" aria-label="GRUCCIA, torna allo specchio">
          GRUCCIA
        </Link>
        <button type="button" className="barra-voce azione" aria-expanded={aperta} aria-controls="borsa" onClick={() => negozio.apri(!aperta)}>
          Borsa ({borsa.length})
        </button>
      </header>
      {children}
      <Indice aperto={indice} chiudi={() => setIndice(false)} />
      <Borsa />
      <Cursore />
      <Badge />
    </>
  );
}
