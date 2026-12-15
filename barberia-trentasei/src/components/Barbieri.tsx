"use client";

import Image from "next/image";
import { BARBIERI } from "@data/barbieri";
import { Freccia, Lettere, Occhiello } from "./Lettere";
import { useDisponibilita, useStato } from "./Stato";

/** I due barbieri come righe di testo enormi; la foto si scopre scorrendo, sotto un velo nero. */
export function Barbieri() {
  const { apri } = useStato();
  const { perBarbiere } = useDisponibilita();
  return (
    <section className="barbieri" id="barbieri" aria-labelledby="titolo-barbieri">
      <div className="testa-sezione">
        <Occhiello n="02">I barbieri</Occhiello>
        <h2 id="titolo-barbieri" className="sr-only">
          I barbieri: Davide e Samir
        </h2>
        <p className="sottotitolo">Due poltrone, due mani diverse. Scegli tu, oppure lascia scegliere all&apos;agenda.</p>
      </div>

      {BARBIERI.map((b, i) => (
        <article key={b.id} className={`barbiere${i % 2 ? " specchio" : ""}`} aria-labelledby={`nome-${b.id}`}>
          <h3 id={`nome-${b.id}`} className="barbiere-nome" data-lettere="">
            <Lettere testo={b.nome} />
          </h3>
          <figure className="barbiere-foto" data-maschera="">
            <Image src={b.foto} alt={b.altFoto} fill sizes="(max-width: 760px) 88vw, 34vw" quality={68} />
            <span className="velo" aria-hidden="true" />
          </figure>
          <div className="barbiere-scheda">
            <blockquote className="barbiere-frase">«{b.frase}»</blockquote>
            <dl className="barbiere-dati mono">
              <div>
                <dt>In bottega dal</dt>
                <dd className="tab">{b.dal}</dd>
              </div>
              <div>
                <dt>Specialità</dt>
                <dd>{b.specialita}</dd>
              </div>
              <div>
                <dt>Mano</dt>
                <dd>{b.mano}</dd>
              </div>
              <div>
                <dt>Attrezzo</dt>
                <dd>{b.attrezzo}</dd>
              </div>
            </dl>
            <button type="button" className="tasto tasto-linea" onClick={() => apri({ barbiere: b.id })}>
              <span>Prenota con {b.nome}</span>
              <span className="mono tasto-nota tab">{perBarbiere[b.id] ? `primo posto ${perBarbiere[b.id]}` : "agenda piena"}</span>
              <Freccia />
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}
