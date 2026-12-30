"use client";

import Image from "next/image";
import { FAQ } from "@data/contenuti";
import { COME_ARRIVARE, LOCALE } from "@data/locale";
import { ORARI_CARTELLO } from "@data/orari";
import { Freccia, Riga } from "./Riga";
import { useDisponibilita, useStato } from "./Stato";

export function Dove() {
  const { ora } = useStato();
  // Riga di oggi nel cartello degli orari (mar e mer, ven e sab sono raggruppati).
  const oggi = ora ? [[2, 3], [4], [5, 6], [0, 1]].findIndex((g) => g.includes(ora.giorno)) : -1;
  return (
    <section className="dove" id="dove" aria-labelledby="titolo-dove">
      <h2 id="titolo-dove" className="giusta dove-titolo">
        <span className="sr-only">Via San Lorenzo 36, orari e come arrivare</span>
        <span aria-hidden="true">
          <Riga testo="Via San" wdth={150} em={6.73} />
          <Riga testo="Lorenzo 36" wdth={50} em={3.21} />
        </span>
      </h2>

      <div className="dove-griglia">
        <div className="dove-colonna">
        <div className="dove-orari">
          <table>
            <caption className="sr-only">Orari di apertura</caption>
            <tbody>
              {ORARI_CARTELLO.map((r, i) => (
                <tr key={r.giorni} className={i === oggi ? "oggi" : undefined}>
                  <th scope="row">
                    {r.giorni}
                    {i === oggi && <em>oggi</em>}
                  </th>
                  <td>{r.ore}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>Chiusi a Natale, Santo Stefano, Capodanno e all&apos;Epifania.</p>
          <p className="dove-link">
            <a className="tasto tasto-nero" href={LOCALE.mappa} target="_blank" rel="noopener">
              Apri la mappa
            </a>
            <a href={`tel:${LOCALE.telefonoLink}`}>{LOCALE.telefono}</a>
          </p>
        </div>
        <dl className="dove-arrivo">
          {COME_ARRIVARE.map((c) => (
            <div key={c.titolo}>
              <dt>{c.titolo}</dt>
              <dd>{c.testo}</dd>
            </div>
          ))}
        </dl>
        </div>
        <div className="dove-colonna">
        <figure className="dove-foto">
          <Image src="/stampe/bottega.webp" alt="La bottega: poltrone cromate su un pavimento di cementine bianche e nere" width={1600} height={1000} sizes="(max-width: 760px) 100vw, 58vw" quality={68} />
        </figure>
        <div className="domande">
          <h3>Prima di venire</h3>
          {FAQ.map((f) => (
            <details key={f.d}>
              <summary>{f.d}</summary>
              <p>{f.r}</p>
            </details>
          ))}
        </div>
        </div>
      </div>
    </section>
  );
}

/** Chiusura: "spettinato" tagliato in due dalle forbici, l'ultimo tasto e il piede con l'avviso. */
export function Finale() {
  const { apri } = useStato();
  const { prossimo } = useDisponibilita();
  return (
    <footer className="finale" id="finale">
      <p className="sr-only">Entra spettinato, esci come si deve.</p>
      <div className="taglio" aria-hidden="true">
        <div className="giusta taglio-riga">
          <Riga testo="Entra" wdth={150} em={5.55} className="taglio-entra" />
          <span className="taglio-parola">
            <span className="taglio-sopra">
              <Riga testo="spettinato" wdth={50} em={3.34} />
            </span>
            <span className="taglio-sotto">
              <Riga testo="spettinato" wdth={50} em={3.34} />
            </span>
          </span>
          <Riga testo="esci come si deve" wdth={75} em={7.55} className="taglio-esci" />
        </div>
        <div className="oggetto forbici">
          <Image src="/ritagli/forbici-ombra.webp" alt="" width={703} height={1300} sizes="(max-width: 760px) 60vw, 30vw" className="ombra" />
          <Image src="/ritagli/forbici.webp" alt="" width={595} height={1100} sizes="(max-width: 760px) 60vw, 30vw" />
        </div>
      </div>
      <button type="button" className="tasto tasto-rosso tasto-manifesto" onClick={() => apri()}>
        <span className="tasto-parola">
          Prenota <Freccia />
        </span>
        <span className="tasto-nota">{prossimo ? `Primo posto libero: ${prossimo.testo}` : "Scegli barbiere, giorno e ora"}</span>
      </button>
      <div className="piede">
        <p>
          {LOCALE.nome}, {LOCALE.via}, {LOCALE.cap} {LOCALE.citta}
        </p>
        <p>
          Sito dimostrativo realizzato da{" "}
          <a href={LOCALE.apex} target="_blank" rel="noopener">
            Apex Media
          </a>
          . Attività non reale: nomi, foto, prezzi e numero di telefono sono di esempio.
        </p>
      </div>
    </footer>
  );
}
