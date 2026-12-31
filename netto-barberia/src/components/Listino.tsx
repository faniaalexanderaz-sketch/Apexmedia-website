"use client";

import { useState } from "react";
import { SERVIZI } from "@data/servizi";
import { Oggetto } from "./Oggetto";
import { TastoPrenota } from "./Stato";

export function Listino() {
  const [aperto, setAperto] = useState<string | null>(null);
  return (
    <section id="listino" className="sezione listino" aria-labelledby="listino-titolo">
      <Oggetto nome="rasoio" gira={16} sizes="(max-width: 899px) 74vw, 36vw" />
      <p className="didascalia">
        <b>Rasoio</b>
        Per la rasatura e per i contorni della barba.
      </p>
      <div className="dentro">
        <header className="listino-testa">
          <h2 id="listino-titolo" className="titolo">
            Listino
          </h2>
          <p className="sotto">Sette servizi, prezzi finali. Tocca una riga per sapere cosa comprende.</p>
        </header>
        <div className="listino-corpo">
          <ul className="listino-lista" role="list">
            {SERVIZI.map((s) => {
              const su = aperto === s.id;
              return (
                <li key={s.id} className={su ? "voce voce-aperta" : "voce"}>
                  <button type="button" className="voce-riga" aria-expanded={su} aria-controls={`voce-${s.id}`} onClick={() => setAperto(su ? null : s.id)}>
                    <span className="voce-nome">{s.nome}</span>
                    <span className="voce-durata">{s.durata} min</span>
                    <span className="voce-prezzo">{s.prezzo} €</span>
                  </button>
                  <div id={`voce-${s.id}`} className="voce-pannello">
                    <div className="voce-pannello-dentro">
                      <div className="voce-corpo">
                        <p>{s.testo}</p>
                        <TastoPrenota className="link-azione" servizio={s.id}>
                          Scegli l&apos;ora <span aria-hidden="true">→</span>
                        </TastoPrenota>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="piccolo listino-nota">Si paga in bottega: contanti, carta o telefono.</p>
        </div>
      </div>
    </section>
  );
}
