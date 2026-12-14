import Image from "next/image";
import { LOCALE } from "@/lib/dati";
import { ApriBanco } from "./Bottoni";
import { Basilico, Fiamma, Pomodoro, Scintilla } from "./Disegni";
import { Timbro } from "./Timbro";
import { Titolo } from "./Titolo";

const STRISCIA = [
  "Lunedì il forno riposa",
  "La bufala arriva martedì e venerdì",
  "Impasto fatto due giorni prima",
  "Legna di faggio e quercia",
  "Il tavolo lo teniamo 15 minuti",
  "Metà e metà si può",
];

export function Hero() {
  return (
    <>
      <section id="inizio" className="hero" aria-labelledby="titolo-hero">
        <p className="hero-occhiello">
          <span>Pizzeria napoletana</span>
          <span aria-hidden="true" className="hero-trattino" />
          <span>
            Alessandria<span className="solo-largo">, {LOCALE.via.toLowerCase()}</span>
          </span>
        </p>

        <Titolo
          as="h1"
          id="titolo-hero"
          modo="css"
          className="hero-titolo"
          righe={[
            { testo: "48 ore di impasto.", className: "riga-crema" },
            { testo: "90 secondi di forno.", className: "riga-carbone" },
          ]}
        />

        <div className="hero-pizza">
          <Image
            src="/img/pizza-ritaglio.webp"
            alt="Margherita appena sfornata: cornicione gonfio e bruciacchiato a macchie, bufala, basilico e pomodoro"
            width={1300}
            height={937}
            priority
            quality={62}
            sizes="(max-width: 760px) 100vw, 62vw"
          />
          <Timbro className="hero-timbro" colore="var(--crema)" />
          <Basilico className="deco hero-foglia-1" />
          <Basilico className="deco hero-foglia-2" />
          <Pomodoro className="deco hero-pomodoro" />
        </div>

        <div className="hero-sotto">
          <p className="hero-testo">
            Totò stende, Carmela inforna. Il resto lo fa un forno a legna murato a mano nel 1987, che alle 19 è già
            a 450 gradi.
          </p>
          <div className="hero-azioni">
            <ApriBanco scheda="tavolo" className="btn btn-crema btn-grande">
              Prenota un tavolo
            </ApriBanco>
            <ApriBanco scheda="asporto" className="link-forte">
              oppure ordina da asporto
            </ApriBanco>
          </div>
        </div>
        <Fiamma className="deco hero-fiamma" />
      </section>

      <div className="striscia" aria-hidden="true">
        <div className="striscia-nastro">
          {[0, 1].map((k) => (
            <span key={k} className="striscia-gruppo">
              {STRISCIA.map((s) => (
                <span key={s} className="striscia-voce">
                  {s}
                  <Scintilla className="striscia-stella" />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
