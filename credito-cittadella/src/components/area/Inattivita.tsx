"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useArea } from "@/lib/area/store";
import { Dialogo } from "./Dialogo";

const LIMITE = 5 * 60_000;
const AVVISO = 60_000;

/** Disconnessione dopo 5 minuti senza attività, con avviso 60 secondi prima. */
export function Inattivita() {
  const router = useRouter();
  const esci = useArea((s) => s.esci);
  const ultima = useRef(0);
  const [resta, setResta] = useState<number | null>(null);

  const attivita = useCallback(() => {
    if (resta === null) ultima.current = Date.now();
  }, [resta]);

  useEffect(() => {
    if (!ultima.current) ultima.current = Date.now();
    const ev = ["pointerdown", "keydown", "scroll", "touchstart", "wheel"];
    ev.forEach((e) => window.addEventListener(e, attivita, { passive: true }));
    const id = window.setInterval(() => {
      const fermo = Date.now() - ultima.current;
      if (fermo >= LIMITE) {
        esci("inattivita");
      } else if (fermo >= LIMITE - AVVISO) setResta(Math.ceil((LIMITE - fermo) / 1000));
      else setResta(null);
    }, 1000);
    return () => {
      ev.forEach((e) => window.removeEventListener(e, attivita));
      window.clearInterval(id);
    };
  }, [attivita, esci, router]);

  const resta2 = () => {
    ultima.current = Date.now();
    setResta(null);
  };

  return (
    <Dialogo aperto={resta !== null} chiudi={resta2} titolo="Avviso di disconnessione">
      <p className="occhiello">Sicurezza</p>
      <h2 className="titolo-2 mt-2 text-[1.8rem]">
        Per sicurezza ti disconnettiamo tra <span className="cifre">{resta ?? 60}</span> secondi
      </h2>
      <p className="mt-3 text-muto">Non vediamo attività da quasi 5 minuti. Vuoi restare collegato?</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className="btn btn-primario" onClick={resta2} autoFocus>
          Resta collegato
        </button>
        <button
          type="button"
          className="btn btn-secondario"
          onClick={() => {
            esci();
          }}
        >
          Esci adesso
        </button>
      </div>
    </Dialogo>
  );
}
