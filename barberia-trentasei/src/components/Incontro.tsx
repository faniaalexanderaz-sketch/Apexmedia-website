"use client";

import Image from "next/image";
import { BARBIERI, type Barbiere } from "@data/barbieri";
import { Riga } from "./Riga";
import { useDisponibilita, useStato } from "./Stato";

const [davide, samir] = BARBIERI;

const CONFRONTO: { voce: string; di: (b: Barbiere) => string }[] = [
  { voce: "Al banco dal", di: (b) => String(b.dal) },
  { voce: "Bravo in", di: (b) => b.specialita },
  { voce: "Taglia con la", di: (b) => b.mano.toLowerCase() },
  { voce: "Dice", di: (b) => `«${b.frase}»` },
];

/** Davide contro Samir: i due barbieri faccia a faccia, con la tabella di confronto come nei manifesti di boxe. */
export function Incontro() {
  const { apri } = useStato();
  const { stato, perBarbiere } = useDisponibilita();
  const posto = (id: string) => perBarbiere[id] ?? (stato ? "agenda piena" : "martedì–sabato");
  return (
    <section className="incontro" id="barbieri" aria-labelledby="titolo-barbieri">
      <h2 id="titolo-barbieri" className="sr-only">
        Con chi ti siedi: Davide o Samir
      </h2>
      <div className="ring" aria-hidden="true">
        <div className="giusta ring-nome ring-sx">
          <Riga testo="Davide" wdth={50} em={1.96} />
        </div>
        <div className="giusta ring-nome ring-dx">
          <Riga testo="Samir" wdth={50} em={1.96} />
        </div>
        <div className="ring-busto ring-davide" data-verso="-1">
          <Image src={davide.foto} alt="" width={827} height={1200} sizes="(max-width: 760px) 60vw, 38vw" quality={76} />
        </div>
        <div className="ring-busto ring-samir" data-verso="1">
          <Image src={samir.foto} alt="" width={803} height={1200} sizes="(max-width: 760px) 60vw, 38vw" quality={76} />
        </div>
        <span className="ring-contro">contro</span>
      </div>

      <table className="misure">
        <caption className="sr-only">Davide e Samir a confronto</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Davide</th>
            <th scope="col">Voce</th>
            <th scope="col">Samir</th>
          </tr>
        </thead>
        <tbody>
          {CONFRONTO.map((r, i) => (
            <tr key={r.voce} className={i === 0 ? "misure-anno" : undefined}>
              <td>{r.di(davide)}</td>
              <th scope="row">{r.voce}</th>
              <td>{r.di(samir)}</td>
            </tr>
          ))}
          <tr className="misure-attrezzi">
            <td>
              <span className="attrezzo attrezzo-forbici">
                <Image src="/ritagli/forbici.webp" alt="" width={595} height={1100} sizes="180px" />
              </span>
              {davide.attrezzo}
            </td>
            <th scope="row">Attrezzo</th>
            <td>
              <span className="attrezzo attrezzo-macchinetta">
                <Image src="/ritagli/macchinetta.webp" alt="" width={388} height={1100} sizes="180px" />
              </span>
              {samir.attrezzo}
            </td>
          </tr>
          <tr className="misure-posto">
            <td>{posto("davide")}</td>
            <th scope="row">Primo posto</th>
            <td>{posto("samir")}</td>
          </tr>
        </tbody>
      </table>

      <div className="incontro-tasti">
        {BARBIERI.map((b) => (
          <button key={b.id} type="button" className="tasto tasto-nero" onClick={() => apri({ barbiere: b.id })}>
            <span className="solo-largo">Prenota con </span>
            {b.nome}
          </button>
        ))}
      </div>
    </section>
  );
}
