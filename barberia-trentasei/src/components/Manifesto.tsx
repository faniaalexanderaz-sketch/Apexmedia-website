"use client";

import Image from "next/image";
import { LOCALE } from "@data/locale";
import { servizio } from "@data/servizi";
import { Freccia, Riga } from "./Riga";
import { useDisponibilita, useStato } from "./Stato";

/** Il manifesto: è la prima schermata. I pezzi "battono" sul foglio una volta sola, con CSS (visibili anche senza script). */
export function Manifesto() {
  const { apri } = useStato();
  const { prossimo, stato } = useDisponibilita();
  const prezzi = [servizio("taglio")!, servizio("taglio-barba")!];

  return (
    <section className="manifesto" id="inizio" aria-labelledby="titolo-pagina">
      <div className="manifesto-cima">
        <p>
          {LOCALE.via}, {LOCALE.citta}
        </p>
        <nav aria-label="Sezioni" className="manifesto-nav">
          <a href="#prezzi">Prezzi</a>
          <a href="#barbieri">Barbieri</a>
          <a href="#lavori">Lavori</a>
          <a href="#dove">Orari</a>
        </nav>
        <p className="manifesto-stato">{stato ? stato.testo.split(" · ")[0] === "Aperti" ? "Adesso aperti" : stato.testo.replace("Chiusi · ", "Chiusi, ") : "Mar–sab dalle 9"}</p>
      </div>

      <h1 id="titolo-pagina" className="manifesto-titolo giusta">
        <span className="sr-only">Barberia Trentasei</span>
        <span aria-hidden="true">
          <Riga testo="Barberia" wdth={150} em={8.09} className="batte b1" />
          <span className="nome">
            <Riga testo="Trenta" wdth={50} em={2.09} className="batte b2" />
            <Riga testo="sei" wdth={150} em={2.61} className="batte b3" />
          </span>
        </span>
      </h1>

      <div className="manifesto-testa batte-testa">
        <Image src="/ritagli/eroe.webp" alt="Un cliente di profilo con la sfumatura appena fatta, in bianco e nero" width={966} height={1400} priority sizes="(max-width: 760px) 92vw, 46vw" quality={78} />
      </div>
      <span className="manifesto-numero batte b4" aria-hidden="true">
        36
      </span>

      <div className="manifesto-basso">
        <dl className="manifesto-prezzi">
          {prezzi.map((s) => (
            <div key={s.id}>
              <dt>
                {s.nome} <span>{s.durata} min</span>
              </dt>
              <dd>{s.prezzo} €</dd>
            </div>
          ))}
        </dl>
        <button type="button" className="tasto tasto-rosso tasto-manifesto" onClick={() => apri()}>
          <span className="tasto-parola">
            Prenota <Freccia />
          </span>
          <span className="tasto-nota">{prossimo ? `Primo posto libero: ${prossimo.testo}` : "Scegli barbiere, giorno e ora"}</span>
        </button>
      </div>
    </section>
  );
}
