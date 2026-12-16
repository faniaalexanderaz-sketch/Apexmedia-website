"use client";
import { SALA } from "@data/sala";
import Foto, { Carica } from "./Foto";

export default function LaSala({ aperta, chiudi, biglietti }: { aperta: boolean; chiudi: () => void; biglietti: () => void }) {
  return (
    <aside className={`la-sala${aperta ? " aperta" : ""}`} inert={!aperta} aria-label="La sala" aria-hidden={!aperta}>
      <div className="ls-scorre" data-scorre>
        <p className="etichetta">La sala · luci accese</p>
        <h2 className="titolo-l">
          Centottanta
          <br />
          poltrone
        </h2>
        {SALA.storia.map((p) => (
          <p className="testo" key={p.slice(0, 12)}>
            {p}
          </p>
        ))}
        <Carica.Provider value={aperta}>
          <div className="ls-foto">
            <figure>
              <Foto
                nome="cabina"
                alt="Il proiezionista di spalle, in cabina, accanto al proiettore 35 mm"
                sizes="(max-width: 760px) 90vw, 30vw"
              />
              <figcaption>La cabina. Il 35 mm del 1962 parte ancora, quando la copia esiste.</figcaption>
            </figure>
            <figure>
              <Foto nome="foyer" alt="Il foyer con la cassa in legno e il pavimento in graniglia" sizes="(max-width: 760px) 90vw, 30vw" />
              <figcaption>Il foyer e la cassa, che apre 40 minuti prima.</figcaption>
            </figure>
            <figure>
              <Foto nome="bobine" alt="Bobine e pizze di pellicola sul banco di riavvolgimento" sizes="(max-width: 760px) 90vw, 30vw" />
              <figcaption>Le bobine di domenica: il muto arriva in quattro pizze.</figcaption>
            </figure>
          </div>
        </Carica.Provider>
        <dl className="scheda">
          {SALA.tecnica.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <h3 className="titolo-m">Come arrivare</h3>
        <p className="indirizzo">
          {SALA.indirizzo}
          <br />
          {SALA.cap} {SALA.citta}
        </p>
        <ul className="punti">
          {SALA.arrivare.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
        <p className="piccolo">{SALA.cassa}</p>
        <p className="piccolo">
          Scrivici: <a href={`mailto:${SALA.email}`}>{SALA.email}</a>
        </p>
        <div className="azioni">
          <button className="bottone" onClick={biglietti}>
            Scegli il posto
          </button>
          <button className="link" onClick={chiudi}>
            Torna allo schermo <kbd>Esc</kbd>
          </button>
        </div>
        <p className="disclaimer">
          Demo realizzata da{" "}
          <a href="https://infoapex.eu" target="_blank" rel="noopener">
            Apex Media
          </a>
          . Attività non reale: film, persone, orari e prezzi sono inventati.
        </p>
      </div>
    </aside>
  );
}
