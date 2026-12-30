"use client";

import { FAQ } from "@data/contenuti";
import { COME_ARRIVARE, LOCALE, REGOLE } from "@data/locale";
import { ORARI_TABELLA } from "@data/orari";
import { Oggetto } from "./Oggetto";
import { useStato } from "./Stato";

export function Posto() {
  const { ora } = useStato();
  return (
    <section id="posto" className="sezione posto" aria-labelledby="posto-titolo">
      <div className="dentro">
        <header className="posto-testa">
          <h2 id="posto-titolo" className="titolo">
            {LOCALE.via}, {LOCALE.citta}
          </h2>
          <p className="posto-testo">Due poltrone e nessuna sala d&apos;attesa: quando arrivi, la tua è libera.</p>
        </header>
        <div className="posto-oggetto">
          <Oggetto nome="poltrona" sizes="(max-width: 899px) 74vw, 33rem" />
        </div>
        <div className="posto-dati">
          <table className="tabella-orari">
            <caption className="sr-only">Orari di apertura</caption>
            <tbody>
              {ORARI_TABELLA.map((r) => {
                const oggi = ora ? r.giorni.includes(ora.giorno) : false;
                return (
                  <tr key={r.etichetta} className={oggi ? "oggi" : undefined}>
                    <th scope="row">
                      {r.etichetta}
                      {oggi && <span className="etichetta-oggi">oggi</span>}
                    </th>
                    <td>{r.ore}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="piccolo posto-chiusure">Chiusi anche il 24, 25 e 26 dicembre, l&apos;1 e il 6 gennaio.</p>
          <div className="posto-due">
            <address className="indirizzo">
              {LOCALE.via}
              <br />
              {LOCALE.cap} {LOCALE.citta}
              <br />
              <a href={`tel:${LOCALE.telefonoLink}`}>{LOCALE.telefono}</a>
              <br />
              <a className="link-azione" href={LOCALE.mappa} target="_blank" rel="noopener noreferrer">
                Apri la mappa <span aria-hidden="true">↗</span>
              </a>
            </address>
            <dl className="arrivare">
              {COME_ARRIVARE.map((c) => (
                <div key={c.come}>
                  <dt>{c.come}</dt>
                  <dd>{c.testo}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="domande">
            <h3>Prima di venire</h3>
            <div className="domande-lista">
              <details className="domanda">
                <summary>
                  Come funzionano ritardi e disdette? <span className="domanda-segno" aria-hidden="true" />
                </summary>
                <ul>
                  {REGOLE.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </details>
              {FAQ.map((f) => (
                <details key={f.d} className="domanda">
                  <summary>
                    {f.d} <span className="domanda-segno" aria-hidden="true" />
                  </summary>
                  <p>{f.r}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
