"use client";

import Image from "next/image";
import { TECNICHE_ARTICOLO } from "@data/contenuti";
import { servizio } from "@data/servizi";
import { componi } from "@/lib/agenda";
import { durataTesto, useStato } from "./Stato";

/** Il servizio sul colore: quattro pagine, un fondale e una testa per tecnica. */
export function Colore() {
  const { apriCassetto } = useStato();
  return (
    <section className="servizio" id="colore" aria-labelledby="titolo-colore">
      <h2 id="titolo-colore" className="sr-only">
        Quattro modi di fare il colore
      </h2>
      {TECNICHE_ARTICOLO.map((t) => {
        const s = servizio(t.servizio);
        return (
          <article className={`tecnica tecnica--${t.id}`} key={t.id} aria-labelledby={`tec-${t.id}`}>
            <h3 id={`tec-${t.id}`} className="tecnica-nome">
              {t.nome}
            </h3>
            <Image className="tecnica-ritratto" src={t.foto} alt={t.alt} width={t.w} height={t.h} sizes="(max-width: 860px) 75vw, 560px" quality={70} />
            <div className="tecnica-testo">
              <p className="tecnica-frase">{t.frase}</p>
              <p className="tecnica-dati">
                <strong>da {s.prezzo.corti} €</strong>
                <span>da {durataTesto(componi([t.servizio], "corti").totale)}, posa compresa</span>
              </p>
              <button className="link" onClick={() => apriCassetto({ servizi: [t.servizio] })}>
                Prenota {t.id === "pieno" ? "il colore" : `il ${t.nome.toLowerCase()}`.replace("il babylights", "le babylights")}
              </button>
            </div>
          </article>
        );
      })}
    </section>
  );
}
