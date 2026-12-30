"use client";

import { STUDIO } from "@data/studio";
import { Marchio } from "./Marchio";
import { useStato } from "./Stato";

export function Piede() {
  const { riduci, setRiduci } = useStato();
  return (
    <footer className="piede">
      <div className="gabbia">
        <div className="piede-griglia">
          <div>
            <Marchio riga={false} />
            <p>
              {STUDIO.via}, {STUDIO.cap} {STUDIO.citta}
              <br />
              {STUDIO.telefono} · urgenze {STUDIO.urgenze}
            </p>
          </div>
          <div>
            <p className="piede-titolo">Direttore sanitario</p>
            <p>{STUDIO.direttore}</p>
            <p>{STUDIO.albo}</p>
            <p>{STUDIO.piva}</p>
          </div>
          <div className="piede-link">
            <a href="#prezzi">Prezzi e rate</a>
            <a href="#trattamenti">Trattamenti</a>
            <a href="#domande">Domande</a>
            <button className="interruttore" role="switch" aria-checked={riduci} onClick={() => setRiduci(!riduci)}>
              <span className="binario" aria-hidden />
              Riduci animazioni
            </button>
          </div>
        </div>
        <p className="demo-nota">
          Demo realizzata da Apex Media. Studio non reale: nomi, numeri, prezzi e iscrizione all&apos;albo sono inventati, le prenotazioni non vengono inviate. Le foto sono dimostrative. Le
          informazioni non sostituiscono una visita.
        </p>
      </div>
    </footer>
  );
}
