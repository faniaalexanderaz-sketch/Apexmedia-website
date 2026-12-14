"use client";

import { useSyncExternalStore } from "react";
import { statoForno, type StatoForno } from "@/lib/tempo";
import { Fiamma } from "./Disegni";
import { useBanco } from "./Stato";

// L'ora cambia ogni minuto: un piccolo "negozio" che si aggiorna da solo, niente setState negli effetti.
let cache: { minuto: number; stato: StatoForno } | null = null;
function leggi() {
  const minuto = Math.floor(Date.now() / 60000);
  if (!cache || cache.minuto !== minuto) cache = { minuto, stato: statoForno() };
  return cache.stato;
}
function iscriviti(avvisa: () => void) {
  const t = window.setInterval(avvisa, 30000);
  return () => window.clearInterval(t);
}

export function useStatoForno() {
  return useSyncExternalStore(iscriviti, leggi, () => null);
}

export function Header() {
  const stato = useStatoForno();
  const { apri, pezzi } = useBanco();

  return (
    <header className="testata">
      <a href="#inizio" className="logo">
        <Fiamma className="logo-fiamma" />
        <span className="logo-parole">
          <span className="logo-forno">Forno</span>
          <span className="logo-nome">Zingarelli</span>
        </span>
      </a>

      <nav aria-label="Sezioni" className="nav">
        <a href="#menu">Menu</a>
        <a href="#impasto">L&apos;impasto</a>
        <a href="#dove">Orari e indirizzo</a>
      </nav>

      <div className="testata-destra">
        <p className={`stato stato-${stato?.tipo ?? "vuoto"}`} aria-live="polite">
          {stato ? (
            <>
              <span className="stato-luce" aria-hidden="true" />
              <span className="stato-testo">
                <strong>{stato.testo}</strong>
                {stato.sotto && <span> · {stato.sotto}</span>}
              </span>
            </>
          ) : (
            <span className="stato-testo">
              <strong>Mar–dom dalle 19:00</strong>
            </span>
          )}
        </p>
        {pezzi > 0 && (
          <button type="button" className="btn-sacchetto" onClick={() => apri("asporto")}>
            Asporto <span className="conta">{pezzi}</span>
          </button>
        )}
        <button type="button" className="btn btn-rosso" onClick={() => apri("tavolo")}>
          Prenota<span className="solo-largo"> un tavolo</span>
        </button>
      </div>
    </header>
  );
}
