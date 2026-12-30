"use client";

import { barbiere } from "@data/barbieri";
import { LOCALE } from "@data/locale";
import { servizio } from "@data/servizi";
import { hhmm } from "@/lib/tempo";
import { Oggetto } from "./Oggetto";
import { TastoPrenota, useDisponibilita } from "./Stato";

const IN_VISTA = ["taglio", "taglio-barba", "barba"];

export function Apertura() {
  const { posto } = useDisponibilita();
  return (
    <section id="inizio" className="apertura" aria-labelledby="apertura-titolo">
      <Oggetto nome="forbici" gira={14} sizes="(max-width: 899px) 60vw, 29rem" priorita />
      <div className="dentro apertura-testo">
        <h1 id="apertura-titolo" className="apertura-titolo">
          Barbiere su appuntamento.
        </h1>
        <div className="apertura-sotto">
          <p className="apertura-riga">
            {LOCALE.via}, {LOCALE.citta}. <span>Arrivi all&apos;ora scelta, ti siedi, si comincia.</span>
          </p>
          <dl className="apertura-prezzi">
            {IN_VISTA.map((id) => {
              const s = servizio(id)!;
              return (
                <div key={id}>
                  <dt>{s.nome}</dt>
                  <dd>{s.prezzo} €</dd>
                </div>
              );
            })}
          </dl>
          <div className="apertura-azione">
            <TastoPrenota className="bottone">
              Prenota
              <span className="freccia" aria-hidden="true">
                →
              </span>
            </TastoPrenota>
            <p className="piccolo apertura-posto">
              {posto ? (
                <>
                  Primo posto:{" "}
                  <strong>
                    {posto.quando} alle {hhmm(posto.inizio)}
                  </strong>
                  , con {posto.barbieri.map((b) => barbiere(b)?.nome).join(" o ")}
                </>
              ) : (
                "Da martedì a sabato, con Luca o Matteo"
              )}
            </p>
          </div>
        </div>
      </div>
      <p className="didascalia">
        <b>Forbici</b>
        Luca taglia quasi solo con queste.
      </p>
    </section>
  );
}
