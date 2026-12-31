"use client";

import Image from "next/image";
import { barbiere } from "@data/barbieri";
import { LAVORI } from "@data/lavori";
import { servizio } from "@data/servizi";
import { Riga } from "./Riga";
import { useStato } from "./Stato";

/** Visti da dietro: la nuca ritagliata sopra il titolo, poi quattro stampe che portano al servizio da prenotare. */
export function Lavori() {
  const { apri } = useStato();
  return (
    <section className="lavori" id="lavori" aria-labelledby="titolo-lavori">
      <div className="lavori-testa">
        <h2 id="titolo-lavori" className="giusta">
          <Riga testo="Visti" wdth={150} em={4.31} />
          <Riga testo="da dietro" wdth={60} em={3.31} />
        </h2>
        <Image className="lavori-nuca" src="/ritagli/nuca.webp" alt="Nuca con sfumatura media, vista da dietro" width={1011} height={1100} sizes="(max-width: 760px) 108vw, 50vw" quality={76} />
        <button type="button" className="lavori-richiamo" onClick={() => apri({ servizio: "sfumatura" })}>
          <strong>Sfumatura {servizio("sfumatura")!.prezzo} €</strong>
          <span>Bassa, media o alta, in {servizio("sfumatura")!.durata} minuti</span>
        </button>
      </div>

      <ul className="stampe">
        {LAVORI.map((l) => {
          const s = servizio(l.servizio)!;
          return (
            <li key={l.foto}>
              <button type="button" className="stampa" onClick={() => apri({ servizio: l.servizio, barbiere: l.chi })}>
                <Image src={l.foto} alt={l.alt} width={l.w} height={l.h} sizes="(max-width: 760px) 74vw, 30vw" quality={70} />
                <span className="stampa-testo">
                  <strong>{l.titolo}</strong>
                  <span>
                    {barbiere(l.chi)!.nome}, {s.durata} min
                  </span>
                  <span className="stampa-prezzo">{s.prezzo} €</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="lavori-nota">Foto di esempio: in un sito vero qui ci sono i tagli della bottega.</p>
    </section>
  );
}
