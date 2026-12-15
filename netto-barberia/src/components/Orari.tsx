"use client";

import { ORARI_TABELLA } from "@data/orari";
import { COME_ARRIVARE, LOCALE } from "@data/locale";
import { useStato } from "./Stato";

function Mappa() {
  return (
    <svg className="mappa" viewBox="0 0 520 440" role="img" aria-labelledby="mappa-t">
      <title id="mappa-t">Mappa: Netto è a metà di Corso Roma, tra Piazza della Libertà e Piazzetta della Lega</title>
      <g className="mappa-vie" fill="none" stroke="currentColor" strokeWidth="1">
        <path className="traccia" pathLength={1} d="M20 96 H500" />
        <path className="traccia" pathLength={1} d="M20 318 H500" />
        <path className="traccia" pathLength={1} d="M120 20 V420" />
        <path className="traccia" pathLength={1} d="M402 20 V420" />
        <path className="traccia" pathLength={1} d="M20 206 H120" />
        <path className="traccia" pathLength={1} d="M402 206 H500" />
        <path className="traccia" pathLength={1} d="M402 380 L470 420" />
      </g>
      <path className="traccia mappa-corso" pathLength={1} d="M262 20 V420" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <rect className="traccia" pathLength={1} x="150" y="30" width="80" height="50" fill="none" stroke="currentColor" />
      <text x="190" y="52" textAnchor="middle" className="mappa-t mappa-t-piccolo">Piazza</text>
      <text x="190" y="66" textAnchor="middle" className="mappa-t mappa-t-piccolo">Libertà</text>
      <rect className="traccia" pathLength={1} x="300" y="340" width="60" height="44" fill="none" stroke="currentColor" />
      <text x="330" y="358" textAnchor="middle" className="mappa-t mappa-t-piccolo">P.tta</text>
      <text x="330" y="372" textAnchor="middle" className="mappa-t mappa-t-piccolo">della Lega</text>
      <text x="274" y="150" className="mappa-t" transform="rotate(90 274 150)">Corso Roma</text>
      <g className="mappa-spillo">
        <line x1="262" y1="214" x2="196" y2="246" stroke="currentColor" strokeWidth="1" />
        <circle cx="262" cy="214" r="7" className="mappa-punto" />
        <text x="190" y="252" textAnchor="end" className="mappa-t mappa-nome">Netto, n° 88</text>
      </g>
      <text x="410" y="414" className="mappa-t mappa-t-piccolo">stazione ↘</text>
      <g transform="translate(476 40)" className="mappa-t">
        <line x1="0" y1="18" x2="0" y2="0" stroke="currentColor" />
        <text x="0" y="32" textAnchor="middle" className="mappa-t-piccolo">N</text>
      </g>
    </svg>
  );
}

export function Orari() {
  const { ora } = useStato();
  return (
    <section id="orari" className="sezione" aria-labelledby="orari-titolo">
      <div className="griglia">
        <header className="sezione-testa">
          <p className="meta">06 — Orari e indirizzo</p>
          <h2 id="orari-titolo" className="titolo-sezione" data-righe>
            <span className="riga">
              <span>Corso Roma 88,</span>
            </span>
            <span className="riga">
              <span>
                <em>sotto i portici.</em>
              </span>
            </span>
          </h2>
        </header>
        <div className="orari-col">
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
          <p className="nota-piccola">Chiusi anche il 24, 25 e 26 dicembre, l&apos;1 e il 6 gennaio.</p>
          <address className="indirizzo">
            {LOCALE.nome}
            <br />
            {LOCALE.via}, {LOCALE.cap} {LOCALE.citta}
            <br />
            <a href={`tel:${LOCALE.telefonoLink}`}>{LOCALE.telefono}</a>
          </address>
          <dl className="arrivare">
            {COME_ARRIVARE.map((c) => (
              <div key={c.come}>
                <dt className="meta">{c.come}</dt>
                <dd>{c.testo}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="mappa-col" data-mappa>
          <Mappa />
          <a className="link-azione" href={LOCALE.mappa} target="_blank" rel="noopener noreferrer">
            Apri in Google Maps <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
