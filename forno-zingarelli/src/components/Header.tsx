"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { statoForno, type StatoForno } from "@/lib/tempo";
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
  // Finché il tasto dell'apertura è sullo schermo, la testata non lo ripete: mostra lo stato del forno.
  const [oltre, setOltre] = useState(false);

  useEffect(() => {
    const tasto = document.getElementById("azione-apertura");
    if (!tasto || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setOltre(!e.isIntersecting), { rootMargin: "-56px 0px 0px 0px" });
    io.observe(tasto);
    return () => io.disconnect();
  }, []);

  return (
    <header className={`testata${oltre ? " testata-oltre" : ""}`}>
      <a href="#inizio" className="logo" aria-label="Forno Zingarelli, torna all'inizio">
        Forno Zingarelli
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
                {stato.sotto && <span className="stato-sotto"> · {stato.sotto}</span>}
              </span>
            </>
          ) : (
            <span className="stato-testo">
              <strong>Mar–dom dalle 19:00</strong>
            </span>
          )}
        </p>
        {pezzi > 0 && (
          <button type="button" className="btn-asporto" onClick={() => apri("asporto")}>
            Asporto <span className="conta">{pezzi}</span>
          </button>
        )}
        <button type="button" className="btn btn-rosso testata-prenota" onClick={() => apri("tavolo")} tabIndex={oltre ? 0 : -1} aria-hidden={!oltre}>
          <span>Prenota<span className="solo-largo"> un tavolo</span></span>
        </button>
      </div>
    </header>
  );
}
