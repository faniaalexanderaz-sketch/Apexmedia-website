"use client";

import Image from "next/image";
import { useStato } from "./Stato";
import { BadgeLive } from "./Header";
import { Titolo } from "./Tipo";

export function Hero() {
  const { apriCassetto } = useStato();
  return (
    <section className="copertina" aria-labelledby="titolo-copertina">
      <div className="copertina-foto">
        <Image
          src="/img/hero.webp"
          alt="Stylist che arriccia con il ferro una cliente con balayage miele, vista da dietro"
          fill
          preload
          fetchPriority="high"
          sizes="100vw"
          quality={60}
        />
      </div>
      <div className="copertina-testata" aria-hidden="true">
        <span>N°9</span>
        <span>Inverno 2026</span>
        <span>Alessandria</span>
      </div>
      <p className="copertina-strillo" aria-hidden="true">
        Balayage, schiariture
        <br />e colori che durano
      </p>
      <div className="copertina-corpo">
        <Titolo as="h1" id="titolo-copertina" className="copertina-titolo titolo--subito" parti={["Il colore è una ", { em: "conversazione." }]} />
        <div className="copertina-piede">
          <p className="copertina-dida">
            <span className="etichetta">In copertina</span>
            Balayage miele su base castana, onde a ferro grande. Stylist Giulia, 2 h 50 con 40 minuti di posa.
          </p>
          <div className="copertina-azioni">
            <button className="bottone bottone--rame bottone--grande" onClick={() => apriCassetto()}>
              Prenota un appuntamento
            </button>
            <a className="link-freccia link-freccia--chiaro" href="#trova">
              Prova il tuo colore prima
            </a>
          </div>
          <div className="copertina-live">
            <BadgeLive />
          </div>
        </div>
      </div>
    </section>
  );
}
