"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useNegozio, negozio } from "@/lib/borsa";
import { Indice } from "./Indice";
import { Borsa } from "./Borsa";
import { Badge } from "./Badge";
import "./guscio.css";

export function Guscio({ children }: { children: React.ReactNode }) {
  const [indice, setIndice] = useState(false);
  const { borsa, aperta } = useNegozio();
  const path = usePathname();
  const home = path === "/";
  const [cima, setCima] = useState(true);

  // sulla home la barra resta trasparente sopra la foto, poi diventa avorio
  useEffect(() => {
    if (!home) return;
    const su = () => setCima(window.scrollY < window.innerHeight * 0.82);
    su();
    window.addEventListener("scroll", su, { passive: true });
    return () => window.removeEventListener("scroll", su);
  }, [home]);

  // chiudi l'indice quando si cambia pagina
  useEffect(() => {
    const t = setTimeout(() => setIndice(false), 0);
    return () => clearTimeout(t);
  }, [path]);

  return (
    <>
      <header className={`barra${home && cima && !indice ? " barra-sopra" : ""}`}>
        <button type="button" className="barra-voce azione" aria-expanded={indice} aria-controls="indice" onClick={() => setIndice((v) => !v)}>
          {indice ? "Chiudi" : "Menu"}
        </button>
        <Link href="/" className="marchio" aria-label="GRUCCIA, torna alla home">
          GRUCCIA
        </Link>
        <div className="barra-destra">
          <Link href="/su-appuntamento" className="barra-voce azione barra-appuntamento">
            Appuntamento
          </Link>
          <button type="button" className="barra-voce azione" aria-expanded={aperta} aria-controls="borsa" onClick={() => negozio.apri(!aperta)}>
            Borsa ({borsa.length})
          </button>
        </div>
      </header>
      {children}
      <Indice aperto={indice} chiudi={() => setIndice(false)} />
      <Borsa />
      <Badge />
    </>
  );
}
