"use client";

import Image from "next/image";
import { COME_ARRIVARE, LOCALE } from "@data/locale";
import { ORARI_CARTELLO } from "@data/orari";
import { Freccia, Logo, Palo, Titolo } from "./Grafica";
import { useStato } from "./Stato";

// Quale riga del cartello orari è "oggi"
const RIGA_DEL_GIORNO: Record<number, number> = { 0: 3, 1: 3, 2: 0, 3: 0, 4: 1, 5: 2, 6: 2 };

function Mappa() {
  return (
    <svg className="mappa" viewBox="0 0 480 426" role="img" aria-labelledby="mappa-titolo">
      <title id="mappa-titolo">Mappa stilizzata: la bottega in Via San Lorenzo 36, a due minuti da Piazza della Libertà, con il parcheggio in piazza e la stazione a sud.</title>
      <rect width="480" height="426" fill="var(--color-carta)" />
      {/* isolati */}
      <g fill="#E6D9C2">
        <rect x="18" y="18" width="130" height="92" rx="4" />
        <rect x="172" y="18" width="110" height="92" rx="4" />
        <rect x="306" y="18" width="156" height="92" rx="4" />
        <rect x="18" y="140" width="130" height="104" rx="4" />
        <rect x="306" y="140" width="156" height="104" rx="4" />
        <rect x="18" y="274" width="130" height="108" rx="4" />
        <rect x="172" y="274" width="110" height="108" rx="4" />
        <rect x="306" y="274" width="156" height="108" rx="4" />
      </g>
      {/* piazza */}
      <rect x="172" y="140" width="110" height="104" rx="4" fill="var(--color-verde)" />
      <text x="227" y="186" textAnchor="middle" fill="var(--color-carta)" fontSize="13" fontWeight="600">Piazza della</text>
      <text x="227" y="202" textAnchor="middle" fill="var(--color-carta)" fontSize="13" fontWeight="600">Libertà</text>
      <g transform="translate(212 212)">
        <rect width="30" height="22" rx="4" fill="var(--color-piastrella)" />
        <text x="15" y="16" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--color-inchiostro)">P</text>
      </g>
      {/* strade */}
      <g fill="var(--color-inchiostro)" fontSize="12" fontWeight="600">
        <text x="24" y="137">Via San Lorenzo</text>
        <text x="294" y="58" transform="rotate(90 294 58)">Corso Roma</text>
        <text x="320" y="265">Via dei Martiri</text>
      </g>
      {/* via della bottega, in evidenza */}
      <path d="M18 118H160" stroke="var(--color-mattone)" strokeWidth="6" strokeLinecap="round" />
      {/* percorso a piedi dalla piazza */}
      <path d="M172 170c-14 0-14-36-40-46" fill="none" stroke="var(--color-inchiostro)" strokeWidth="2.4" strokeDasharray="2 7" strokeLinecap="round" />
      {/* spillo */}
      <g transform="translate(112 118)">
        <path d="M0 0c-14-18-22-28-22-40a22 22 0 0 1 44 0c0 12-8 22-22 40z" fill="var(--color-mattone)" stroke="var(--color-inchiostro)" strokeWidth="2" />
        <text x="0" y="-34" textAnchor="middle" fill="var(--color-carta)" fontSize="15" fontFamily="var(--f-rye)">36</text>
      </g>
      {/* stazione */}
      <g transform="translate(448 396)">
        <path d="M0 0v20M-6 14l6 6 6-6" stroke="var(--color-inchiostro)" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <text x="436" y="412" textAnchor="end" fontSize="12" fontWeight="600" fill="var(--color-inchiostro)">stazione, 10 minuti a piedi</text>
      {/* nord */}
      <g transform="translate(446 160)" fill="var(--color-inchiostro)">
        <path d="M0-14 7 6 0 2-7 6z" />
        <text y="22" textAnchor="middle" fontSize="12" fontWeight="700">N</text>
      </g>
    </svg>
  );
}

export function Info() {
  const { ora } = useStato();
  const oggi = ora ? RIGA_DEL_GIORNO[ora.giorno] : -1;
  return (
    <section className="info sezione" id="dove" aria-labelledby="dove-titolo">
      <div className="info-testa">
        <p className="occhiello">Dove siamo</p>
        <Titolo id="dove-titolo" righe={["Via San Lorenzo 36.", "Il nome viene da lì."]} />
      </div>

      <div className="info-griglia">
        <div className="info-colonna">
          <div className="orari">
            <h3 className="mini-titolo">Orari</h3>
            <table>
              <caption className="sr-only">Orari della barberia</caption>
              <tbody>
                {ORARI_CARTELLO.map((r, i) => (
                  <tr key={r.giorni} className={i === oggi ? "oggi" : undefined}>
                    <th scope="row">
                      {r.giorni}
                      {i === oggi && <span className="oggi-etichetta">oggi</span>}
                    </th>
                    <td className="tab">
                      {r.ore}
                      {r.nota && <small>{r.nota}</small>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="orari-nota">Chiusi anche il 25 e 26 dicembre, l&apos;1 e il 6 gennaio.</p>
          </div>

          <address className="indirizzo">
            <strong>{LOCALE.nome}</strong>
            <br />
            {LOCALE.via}, {LOCALE.cap} {LOCALE.citta}
            <br />
            <a href={`tel:${LOCALE.telefonoLink}`}>{LOCALE.telefono}</a>
          </address>

          <ul className="arrivare">
            {COME_ARRIVARE.map((c) => (
              <li key={c.titolo}>
                <h4>{c.titolo}</h4>
                <p>{c.testo}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="info-mappa">
          <Mappa />
          <a className="link-forte" href={LOCALE.mappa} target="_blank" rel="noopener">
            Apri in Google Maps <Freccia />
          </a>
          <figure className="info-foto foto">
            <Image src="/img/bottega.webp" alt="La poltrona vicino alla porta-finestra, con la luce del mattino" fill sizes="(max-width: 899px) 92vw, 30vw" quality={60} />
          </figure>
        </div>
      </div>
    </section>
  );
}

export function PieDiPagina() {
  const { apri } = useStato();
  return (
    <footer className="piede">
      <Palo />
      <div className="piede-dentro">
        <div className="piede-chiamata">
          <p className="piede-grande">Ci vediamo in bottega.</p>
          <button type="button" className="btn btn-grande btn-senape" onClick={() => apri()}>
            Prenota il tuo posto <Freccia />
          </button>
        </div>
        <div className="piede-colonne">
          <div>
            <Logo chiaro />
          </div>
          <p>
            {LOCALE.via}
            <br />
            {LOCALE.cap} {LOCALE.citta}
          </p>
          <p>
            <a href={`tel:${LOCALE.telefonoLink}`}>{LOCALE.telefono}</a>
            <br />
            mar–sab 9–19:30, gio fino alle 21
          </p>
        </div>
        <p className="piede-demo">
          Sito dimostrativo realizzato da{" "}
          <a href={LOCALE.apex} target="_blank" rel="noopener">
            Apex Media
          </a>
          . Attività non reale: nomi, indirizzo, prezzi e orari sono inventati. Foto: Unsplash.
        </p>
      </div>
    </footer>
  );
}
