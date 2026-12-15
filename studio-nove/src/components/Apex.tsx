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
  return serve ? <Cassetto /> : null;
}

/** Su telefono: "Prenota" fisso in basso a destra, dopo la copertina. */
export function PrenotaFisso() {
  const { apriCassetto, cassetto } = useStato();
  const [visibile, setVisibile] = useState(false);
  useEffect(() => {
    const f = () => setVisibile(window.scrollY > window.innerHeight * 0.7);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <button className={`prenota-fisso${visibile && !cassetto.aperto ? " prenota-fisso--su" : ""}`} onClick={() => apriCassetto()} tabIndex={visibile ? 0 : -1} aria-hidden={!visibile}>
      Prenota
    </button>
  );
}

/** Badge "Demo · Apex Media" in basso a sinistra. */
export function BadgeApex() {
  const [aperto, setAperto] = useState(false);
  const pannello = useRef<HTMLDivElement>(null);
  const bottone = useRef<HTMLButtonElement>(null);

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

  return (
    <div className="apex">
      {aperto && (
        <div className="apex-pannello" ref={pannello} id="apex-pannello" role="dialog" aria-label="Demo di Apex Media">
          <p>Prenotazioni con i tempi di posa, consulenze online e anteprima colore. Lo facciamo per il tuo salone.</p>
          <a className="bottone bottone--rame" href="https://infoapex.eu" target="_blank" rel="noopener">
            Parliamone su infoapex.eu
          </a>
        </div>
      )}
      <button ref={bottone} className="apex-badge" aria-expanded={aperto} aria-controls="apex-pannello" onClick={() => setAperto((a) => !a)}>
        Demo · Apex Media
      </button>
    </div>
  );
}
