"use client";

import Image from "next/image";
import { COME_ARRIVARE, LOCALE } from "@data/locale";
import { ORARI_CARTELLO } from "@data/orari";
import { FAQ } from "@data/contenuti";
import { Freccia, Lettere, Occhiello } from "./Lettere";
import { useDisponibilita, useStato } from "./Stato";

/** Fascia con la foto della bottega e l'indirizzo enorme sopra. */
export function Fascia() {
  return (
    <div className="fascia" aria-hidden="true">
      <div className="fascia-foto" data-parallasse="">
        <Image src="/img/bottega.webp" alt="" fill sizes="100vw" quality={62} />
      </div>
      <p className="fascia-testo">
        <span data-deriva="-8">Via San</span>
        <span data-deriva="8">Lorenzo 36</span>
      </p>
    </div>
  );
}

export function Dove() {
  const { ora } = useStato();
  // Riga di oggi nel cartello degli orari (mar e mer, ven e sab sono raggruppati).
  const oggi = ora ? [[2, 3], [4], [5, 6], [0, 1]].findIndex((g) => g.includes(ora.giorno)) : -1;
  return (
    <section className="dove" id="dove" aria-labelledby="titolo-dove">
      <div className="testa-sezione">
        <Occhiello n="05">Orari e indirizzo</Occhiello>
        <h2 id="titolo-dove" className="titolo-enorme" data-lettere="">
          <Lettere testo="Dove e quando." />
        </h2>
      </div>

      <div className="dove-griglia">
        <div>
          <h3 className="mono dove-etichetta">Orari</h3>
          <table className="orari mono">
            <caption className="sr-only">Orari di apertura</caption>
            <tbody>
              {ORARI_CARTELLO.map((r, i) => (
                <tr key={r.giorni} className={i === oggi ? "oggi" : undefined}>
                  <th scope="row">
                    {i === oggi && <span className="puntino vivo" aria-hidden="true" />}
                    {r.giorni}
                    {i === oggi && <span className="sr-only"> (oggi)</span>}
                  </th>
                  <td className="tab">
                    {r.ore}
                    {r.nota && <small> — {r.nota}</small>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="dove-nota">Chiusi a Natale, Santo Stefano, Capodanno e all&apos;Epifania.</p>

          <h3 className="mono dove-etichetta">Indirizzo</h3>
          <address className="dove-indirizzo">
            {LOCALE.via}
            <br />
            {LOCALE.cap} {LOCALE.citta}
          </address>
          <div className="dove-link">
            <a className="tasto tasto-linea-scura" href={LOCALE.mappa} target="_blank" rel="noopener">
              Apri in Maps <Freccia />
            </a>
            <a className="tasto tasto-linea-scura" href={`tel:${LOCALE.telefonoLink}`}>
              Chiama {LOCALE.telefono}
            </a>
          </div>
        </div>

        <div>
          <Mappa />
          <ul className="arrivare">
            {COME_ARRIVARE.map((c) => (
              <li key={c.titolo}>
                <h4 className="mono">{c.titolo}</h4>
                <p>{c.testo}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Mappa a linee, disegnata a mano: schema del centro, non in scala. */
function Mappa() {
  return (
    <figure className="mappa">
      <svg viewBox="0 0 600 420" role="img" aria-labelledby="mappa-titolo">
        <title id="mappa-titolo">Schema: Via San Lorenzo 36, a due minuti da Piazza della Libertà</title>
        <g className="mappa-strade" fill="none" stroke="currentColor">
          <path d="M-10 120 L610 96" />
          <path d="M-10 262 L610 238" strokeWidth="5" />
          <path d="M140 -10 L170 430" />
          <path d="M318 -10 L344 430" strokeWidth="5" />
          <path d="M470 -10 L500 430" />
          <path d="M170 300 L330 330" />
          <path d="M60 -10 L90 430" opacity=".35" />
          <path d="M-10 380 L610 352" opacity=".35" />
        </g>
        <rect className="mappa-piazza" x="186" y="128" width="116" height="96" transform="rotate(-2.2 244 176)" />
        <g className="mono mappa-testi">
          <text x="196" y="182">P.ZA DELLA</text>
          <text x="196" y="198">LIBERTÀ</text>
          <text x="352" y="228" transform="rotate(-2.2 352 228)">VIA SAN LORENZO</text>
          <text x="352" y="72" transform="rotate(87 352 72)">CORSO ROMA</text>
          <text x="420" y="404">STAZIONE ↓ 10 MIN</text>
          <text x="20" y="410">P</text>
        </g>
        <path className="mappa-percorso" d="M300 210 L330 246 L398 241" fill="none" />
        <circle cx="402" cy="241" r="14" className="mappa-alone" />
        <circle cx="402" cy="241" r="7" className="mappa-punto" />
        <text x="420" y="276" className="mono mappa-qui">36 — SIAMO QUI</text>
      </svg>
      <figcaption className="mono">Schema non in scala</figcaption>
    </figure>
  );
}

export function Domande() {
  return (
    <section className="domande" id="domande" aria-labelledby="titolo-domande">
      <div className="domande-sinistra">
        <Occhiello n="06">Domande</Occhiello>
        <h2 id="titolo-domande" className="titolo-enorme" data-lettere="">
          <Lettere testo="Lo chiedono tutti." />
        </h2>
        <div className="domande-foto">
          <Image src="/img/sala.webp" alt="La sala della bottega con le poltrone vuote, prima dell'apertura" fill sizes="(max-width: 760px) 90vw, 30vw" quality={60} />
        </div>
      </div>
      <div className="domande-elenco">
        {FAQ.map((f, i) => (
          <details key={f.d} className="domanda">
            <summary>
              <span className="mono tab">{String(i + 1).padStart(2, "0")}</span>
              <span className="domanda-testo">{f.d}</span>
              <span className="domanda-segno" aria-hidden="true" />
            </summary>
            <p>{f.r}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Piede() {
  const { apri } = useStato();
  const { prossimo } = useDisponibilita();
  return (
    <footer className="piede">
      <div className="piede-invito">
        <p className="piede-frase">
          La poltrona è libera <span className="tab">{prossimo ? prossimo.testo : "presto"}</span>.
        </p>
        <button type="button" className="tasto tasto-rosso tasto-grande" onClick={() => apri()}>
          Prenota <Freccia />
        </button>
      </div>
      <div className="piede-colonne mono">
        <p>
          {LOCALE.via}
          <br />
          {LOCALE.cap} {LOCALE.citta} ({LOCALE.provincia})
        </p>
        <p>
          <a href={`tel:${LOCALE.telefonoLink}`}>{LOCALE.telefono}</a>
          <br />
          Mar–sab 9–19:30, gio fino alle 21
        </p>
        <p>
          <a href="#listino">Listino</a> · <a href="#barbieri">Barbieri</a> · <a href="#dove">Dove</a>
        </p>
      </div>
      <p className="piede-marchio" aria-hidden="true" data-lettere="">
        <Lettere testo="Trentasei" />
      </p>
      <p className="piede-demo mono">
        Sito dimostrativo realizzato da{" "}
        <a href={LOCALE.apex} target="_blank" rel="noopener">
          Apex Media
        </a>
        . Attività non reale: nomi, foto, prezzi e numero di telefono sono di esempio.
      </p>
    </footer>
  );
}
