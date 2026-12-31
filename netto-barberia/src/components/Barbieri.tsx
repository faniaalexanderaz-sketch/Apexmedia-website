"use client";

import { BARBIERI } from "@data/barbieri";
import { hhmm } from "@/lib/tempo";
import type { IdBarbiere } from "@/lib/agenda";
import { Oggetto } from "./Oggetto";
import { TastoPrenota, useDisponibilita } from "./Stato";

function Prossimo({ id }: { id: IdBarbiere }) {
  const { posto } = useDisponibilita(id);
  return <p className="piccolo">{posto ? `Libero ${posto.quando} alle ${hhmm(posto.inizio)}` : "Da martedì a sabato"}</p>;
}

export function Barbieri() {
  return (
    <section id="barbieri" className="sezione barbieri" aria-labelledby="barbieri-titolo">
      <Oggetto nome="macchinetta" gira={12} sizes="(max-width: 899px) 26vw, 15vw" />
      <div className="dentro">
        <header className="barbieri-testa">
          <h2 id="barbieri-titolo" className="titolo">
            Luca o Matteo
          </h2>
        </header>
        <ul className="barbieri-lista" role="list">
          {BARBIERI.map((b) => (
            <li key={b.id} className="barbiere">
              <div>
                <h3 className="barbiere-nome">{b.nome}</h3>
                <p className="piccolo">
                  {b.mano}, qui dal {b.dal}
                </p>
              </div>
              <p className="barbiere-testo">{b.testo}</p>
              <div className="barbiere-azione">
                <Prossimo id={b.id} />
                <TastoPrenota className="link-azione" barbiere={b.id}>
                  Prenota con {b.nome} <span aria-hidden="true">→</span>
                </TastoPrenota>
              </div>
            </li>
          ))}
        </ul>
        <p className="didascalia">
          <b>Macchinetta</b>
          La usa Matteo per le sfumature.
        </p>
      </div>
    </section>
  );
}
