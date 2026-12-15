"use client";

import Image from "next/image";
import { useDisponibilita, useStato } from "./Stato";
import { Rotella } from "./Rotella";
import { barbiere } from "@data/barbieri";
import { hhmm } from "@/lib/tempo";

export function Hero() {
  const { prenota } = useStato();
  const { posto } = useDisponibilita();
  const chi = posto ? posto.barbieri.map((b) => barbiere(b)?.nome).join(" o ") : "";
  return (
    <section id="inizio" className="hero" aria-labelledby="hero-titolo">
      <div className="griglia hero-testa">
        <p className="meta hero-meta">
          <span>Barberia su appuntamento</span>
          <span>Corso Roma 88, Alessandria</span>
        </p>
        <h1 id="hero-titolo" className="hero-titolo">
          <span className="riga">
            <span>Tagli netti,</span>
          </span>
          <span className="riga">
            <span>
              <em>mani calme.</em>
            </span>
          </span>
        </h1>
        <div className="hero-sotto">
          <p className="hero-testo">
            Due barbieri, sette servizi, un cliente alla volta. Niente sala d&apos;attesa: arrivi, ti siedi, si comincia.
          </p>
          <div className="hero-azioni">
            <button type="button" className="bottone" onClick={() => prenota()}>
              Prenota un posto
              <span className="freccia" aria-hidden="true">→</span>
            </button>
            <p className="hero-posto">
              <span className="meta">Primo posto libero</span>
              <span className="hero-posto-ora">
                {posto ? (
                  <>
                    {posto.quando} alle <Rotella testo={hhmm(posto.inizio)} />
                    <span className="hero-posto-chi"> con {chi}</span>
                  </>
                ) : (
                  <span className="hero-posto-vuoto">sto guardando l&apos;agenda…</span>
                )}
              </span>
            </p>
          </div>
        </div>
        <dl className="hero-dati">
          <div>
            <dt>Taglio</dt>
            <dd>25 €</dd>
          </div>
          <div>
            <dt>Taglio e barba</dt>
            <dd>38 €</dd>
          </div>
          <div>
            <dt>Aperti</dt>
            <dd>mar–sab</dd>
          </div>
        </dl>
      </div>
      <figure className="hero-foto" data-parallasse>
        <div className="hero-foto-dentro">
          <Image
            src="/img/sala.webp"
            alt="La sala di Netto: Luca sistema un taglio, sullo sfondo lo specchio e la seconda poltrona"
            fill
            priority
            sizes="100vw"
            quality={70}
          />
        </div>
        <figcaption className="meta">
          <span>Fig. 1</span>
          <span>La sala, martedì mattina</span>
        </figcaption>
      </figure>
    </section>
  );
}
