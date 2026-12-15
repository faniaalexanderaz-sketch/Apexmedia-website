"use client";

import Image from "next/image";
import { LOCALE } from "@data/locale";
import { Freccia } from "./Grafica";
import { useDisponibilita, useStato } from "./Stato";

export function Hero() {
  const { apri, ora } = useStato();
  const { prossimo } = useDisponibilita();

  let posto = "Controllo l'agenda…";
  if (ora && prossimo) posto = prossimo.data === ora.data ? `Prossimo posto libero: oggi alle ${prossimo.testo.replace("oggi ", "")}` : `Primo posto libero: ${prossimo.testo}`;
  else if (ora) posto = "Agenda piena: chiamaci, troviamo un buco.";

  return (
    <section className="hero" id="inizio" aria-labelledby="hero-titolo">
      <p className="hero-occhiello">
        Barberia su appuntamento · {LOCALE.via}, {LOCALE.citta}
      </p>
      <h1 className="hero-titolo" id="hero-titolo">
        <span className="riga">
          <span className="riga-dentro">Entra</span>
        </span>
        <span className="riga">
          <span className="riga-dentro corsivo">spettinato.</span>
        </span>
        <span className="riga">
          <span className="riga-dentro">Esci come</span>
        </span>
        <span className="riga">
          <span className="riga-dentro">si deve.</span>
        </span>
      </h1>

      <div className="hero-azione">
        <p className="hero-sotto">Due barbieri, sei servizi, prezzi scritti sul cartello. Scegli chi ti taglia e a che ora. Seduto, ci pensiamo noi.</p>
        <button type="button" className="btn btn-grande btn-mattone" onClick={() => apri()}>
          Prenota in 30 secondi <Freccia />
        </button>
        <p className="hero-posto" aria-live="polite">
          <span className="stato-punto aperto" aria-hidden="true" />
          {posto}
        </p>
        <ul className="hero-fatti" aria-label="In breve">
          <li>
            <strong className="tab">20 €</strong> taglio, 30 minuti
          </li>
          <li>
            <strong className="tab">30 €</strong> taglio e barba
          </li>
          <li>
            <strong>Mar–sab</strong> 9–19:30, gio fino alle 21
          </li>
        </ul>
        <p className="hero-telefono">
          Preferisci chiamare? <a href={`tel:${LOCALE.telefonoLink}`}>{LOCALE.telefono}</a>
        </p>
      </div>

      <div className="hero-media">
      <figure className="hero-foto foto">
        <Image
          src="/img/hero.webp"
          alt="La poltrona da barbiere vintage della bottega, sul pavimento a piastrelle rosse e bianche"
          fill
          priority
          sizes="(max-width: 899px) 92vw, 40vw"
          quality={70}
        />
        <figcaption className="hero-didascalia">Poltrona n° 2, ore 8:55</figcaption>
      </figure>
      <p className="hero-cartellino" aria-hidden="true">
        <span>Taglio</span>
        <strong className="tab">20 €</strong>
      </p>
      </div>
    </section>
  );
}
