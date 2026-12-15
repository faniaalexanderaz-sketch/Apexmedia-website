"use client";

import { useEffect, useState } from "react";
import { LOCALE } from "@data/locale";
import { useDisponibilita, useStato } from "./Stato";
import { hhmm } from "@/lib/tempo";

/** Barra "Prenota" fissa in basso sul telefono + badge della demo. */
export function Fissi() {
  const { prenota } = useStato();
  const { posto } = useDisponibilita();
  const [mostra, setMostra] = useState(false);
  const [nascondi, setNascondi] = useState(false);
  const [aperto, setAperto] = useState(false);

  useEffect(() => {
    const scorri = () => setMostra(window.scrollY > window.innerHeight * 0.5);
    scorri();
    window.addEventListener("scroll", scorri, { passive: true });
    const sezione = document.getElementById("prenota");
    const io = new IntersectionObserver(([e]) => setNascondi(e.isIntersecting), { rootMargin: "0px 0px -30% 0px" });
    if (sezione) io.observe(sezione);
    return () => {
      window.removeEventListener("scroll", scorri);
      io.disconnect();
    };
  }, []);

  const visibile = mostra && !nascondi;

  return (
    <>
      <div className={visibile ? "barra barra-su" : "barra"} aria-hidden={!visibile}>
        <p className="barra-testo">
          <span className="meta">Primo posto</span>
          <span>{posto ? `${posto.quando} ${hhmm(posto.inizio)}` : "—"}</span>
        </p>
        <button type="button" className="bottone" tabIndex={visibile ? 0 : -1} onClick={() => prenota()}>
          Prenota
        </button>
      </div>

      <div className={visibile ? "apex apex-alto" : "apex"}>
        {aperto && (
          <div className="apex-pannello" id="apex-pannello">
            <p className="apex-titolo">Vuoi un sito così per il tuo salone?</p>
            <p>Prenotazioni online incluse, agenda per ogni collaboratore, disegnato su misura.</p>
            <a href={LOCALE.apex} className="link-azione">
              Parliamone su infoapex.eu <span aria-hidden="true">↗</span>
            </a>
          </div>
        )}
        <button type="button" className="apex-bottone" aria-expanded={aperto} aria-controls="apex-pannello" onClick={() => setAperto((v) => !v)}>
          <span className="pallino pallino-on" aria-hidden="true" /> Demo · Apex Media
        </button>
      </div>
    </>
  );
}
