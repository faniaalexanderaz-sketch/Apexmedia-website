"use client";
import { useEffect, useRef } from "react";
import { SALA } from "@data/sala";

const VOCI = [
  { id: "cartellone", nome: "Film", nota: "Le locandine delle prossime due settimane" },
  { id: "programma", nome: "Programma", nota: "Giorno per giorno, con gli orari" },
  { id: "rassegne", nome: "Rassegne", nota: "Città di notte, registe italiane, il muto" },
  { id: "cineforum", nome: "Cineforum", nota: "Il mercoledì alle 21, e la tessera socio" },
  { id: "biglietti", nome: "Prezzi", nota: "Biglietti e tessera 10 ingressi" },
  { id: "sala", nome: "La sala", nota: "Com'è, dove sta, come si arriva" },
];

/** Il menu è il programma di sala: un foglio di carta che sale dal basso. */
export default function Menu({ aperto, chiudi, biglietti }: { aperto: boolean; chiudi: () => void; biglietti: () => void }) {
  const primo = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (aperto) primo.current?.focus({ preventScroll: true });
  }, [aperto]);

  return (
    <div className={`menu${aperto ? " aperto" : ""}`} inert={!aperto} role="dialog" aria-modal="true" aria-label="Programma di sala">
      <div className="velo" onClick={chiudi} />
      <div className="foglio">
        <p className="foglio-titolo">{SALA.nome}</p>
        <nav aria-label="Sezioni">
          <ul>
            {VOCI.map((v, i) => (
              <li key={v.id}>
                <a ref={i === 0 ? primo : undefined} className="voce" href={`#${v.id}`} onClick={chiudi}>
                  <span className="v-nome">{v.nome}</span>
                  <span className="v-nota">{v.nota}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="azioni">
          <button className="bottone scuro" onClick={biglietti}>
            Scegli il posto
          </button>
          <button className="link" onClick={chiudi}>
            Chiudi
          </button>
        </div>
        <p className="foglio-piede">
          {SALA.indirizzo}, {SALA.citta}. Attività non reale, demo di{" "}
          <a href="https://infoapex.eu" target="_blank" rel="noopener">
            Apex Media
          </a>
          .
        </p>
      </div>
    </div>
  );
}
