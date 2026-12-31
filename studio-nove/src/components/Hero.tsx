"use client";

import Image from "next/image";
import { servizio } from "@data/servizi";
import { useStato } from "./Stato";
import { BadgeLive } from "./Header";

const STRILLI = [
  { href: "#colore", t: "Balayage o shatush?", s: "Quattro tecniche, spiegate in una frase" },
  { href: "#trova", t: "Trova il tuo colore", s: "Lo provi qui, prima di venire" },
  { href: "/consulenza", t: "Mandaci una foto", s: "Preventivo gratis entro 24 ore" },
];

/** La copertina: testata enorme, la testa che la copre, strilli che sono link veri e un solo tasto. */
export function Hero() {
  const { apriCassetto } = useStato();
  return (
    <section className="copertina" aria-labelledby="titolo-copertina">
      <p className="copertina-testata" aria-hidden="true">
        N°9
      </p>
      <Image
        className="copertina-ritratto"
        src="/ritagli/copertina.webp"
        alt="Donna con capelli lunghi mossi, ramati alla radice e biondo miele sulle punte"
        width={989}
        height={1399}
        preload
        fetchPriority="high"
        sizes="(max-width: 860px) 92vw, 620px"
        quality={70}
      />
      <ul className="strilli">
        {STRILLI.map((s) => (
          <li key={s.href}>
            <a href={s.href}>
              <span className="strillo-t">{s.t}</span>
              <span className="strillo-s">{s.s}</span>
            </a>
          </li>
        ))}
      </ul>
      <div className="copertina-corpo">
        <h1 id="titolo-copertina">Colore e tagli in Via Dante 9, Alessandria</h1>
        <p className="copertina-prezzo">
          Balayage da {servizio("balayage").prezzo.corti} €, taglio donna da {servizio("taglio-donna").prezzo.corti} €, uomo {servizio("taglio-uomo").prezzo.corti} €.
        </p>
        <button className="bottone bottone--primo bottone--grande" onClick={() => apriCassetto()}>
          Prenota un appuntamento
        </button>
        <BadgeLive />
      </div>
    </section>
  );
}
