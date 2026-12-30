"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useStato } from "./Stato";

// Il cassetto si scarica solo quando serve: la pagina parte più leggera.
const Cassetto = dynamic(() => import("./prenota/Cassetto"), {
  ssr: false,
  loading: () => (
    <div className="cassetto-carica" role="status">
      Apro l&apos;agenda…
    </div>
  ),
});

export function CassettoPigro() {
  const { cassetto } = useStato();
  const [serve, setServe] = useState(false);
  if (cassetto.aperto && !serve) setServe(true);
  return serve && cassetto.aperto ? <Cassetto key={cassetto.versione} /> : null;
}

/** Badge "Demo · Apex Media" in basso a sinistra, sopra la barra su telefono. */
export function BadgeApex() {
  const [aperto, setAperto] = useState(false);
  const pannello = useRef<HTMLDivElement>(null);
  const bottone = useRef<HTMLButtonElement>(null);
  const { cassetto } = useStato();

  useEffect(() => {
    if (!aperto) return;
    const fuori = (e: PointerEvent) => {
      if (!pannello.current?.contains(e.target as Node) && !bottone.current?.contains(e.target as Node)) setAperto(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAperto(false);
        bottone.current?.focus();
      }
    };
    document.addEventListener("pointerdown", fuori);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fuori);
      document.removeEventListener("keydown", esc);
    };
  }, [aperto]);

  if (cassetto.aperto) return null;
  return (
    <div className="apex">
      {aperto && (
        <div className="apex-pannello" ref={pannello} id="apex-pannello" role="dialog" aria-label="Demo di Apex Media">
          <p>Prenotazioni online, preventivi chiari, più prime visite. Lo facciamo per il tuo studio.</p>
          <a className="btn btn--chiaro btn--piccolo" href="https://infoapex.eu" target="_blank" rel="noopener">
            Vai su infoapex.eu
          </a>
        </div>
      )}
      <button ref={bottone} className="apex-badge" aria-expanded={aperto} aria-controls="apex-pannello" onClick={() => setAperto((a) => !a)}>
        Demo · Apex Media
      </button>
    </div>
  );
}
