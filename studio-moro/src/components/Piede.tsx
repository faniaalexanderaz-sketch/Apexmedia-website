"use client";

import { STUDIO } from "@data/studio";
import { Monogramma } from "./Marchio";
import { useStato } from "./Stato";

export function Piede() {
  const { riduci, setRiduci } = useStato();
  return (
    <footer className="piede sullo-scuro">
      <div className="gabbia">
        <div className="piede-griglia">
          <div style={{ display: "grid", gap: "0.75rem", alignContent: "start" }}>
            <Monogramma />
            <p style={{ fontFamily: "var(--font-titolo)", fontSize: "1.35rem", fontWeight: 600 }}>{STUDIO.nome}</p>
            <p style={{ color: "#d9e3db" }}>
              {STUDIO.via}, {STUDIO.cap} {STUDIO.citta}
              <br />
              <span className="num">
                {STUDIO.telefono} · urgenze {STUDIO.urgenze}
              </span>
            </p>
          </div>
          <div style={{ display: "grid", gap: "0.4rem", alignContent: "start", color: "#d9e3db" }}>
            <p style={{ color: "var(--color-porcellana)", fontWeight: 600 }}>Direttore sanitario</p>
            <p>{STUDIO.direttore}</p>
            <p>{STUDIO.albo}</p>
            <p>{STUDIO.piva}</p>
          </div>
          <div style={{ display: "grid", gap: "0.5rem", alignContent: "start" }}>
            <a href="#trattamenti">Trattamenti</a>
            <a href="#prezzi">Prezzi e rate</a>
            <a href="#domande">Domande frequenti</a>
            <button className="interruttore" role="switch" aria-checked={riduci} onClick={() => setRiduci(!riduci)}>
              <span className="binario" aria-hidden />
              Riduci animazioni
            </button>
          </div>
        </div>
        <p className="demo-nota">
          Demo realizzata da Apex Media. Studio non reale: nomi, numeri, prezzi e iscrizione all&apos;albo sono inventati, le prenotazioni non vengono inviate. Le informazioni hanno scopo
          dimostrativo e non sostituiscono una visita.
        </p>
      </div>
    </footer>
  );
}
