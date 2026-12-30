"use client";

import Image from "next/image";
import { SERVIZI, servizio } from "@data/servizi";
import { Riga } from "./Riga";
import { useStato } from "./Stato";

const insieme = servizio("taglio")!.prezzo + servizio("barba")!.prezzo - servizio("taglio-barba")!.prezzo;

/** Il cartellone dei prezzi. Ogni riga è un tasto: apre la prenotazione con quel servizio già scelto. */
export function Prezzi() {
  const { apri } = useStato();
  return (
    <section className="prezzi" id="prezzi" aria-labelledby="titolo-prezzi">
      <div className="prezzi-testa">
        <h2 id="titolo-prezzi" className="giusta prezzi-titolo">
          <Riga testo="Prezzi" wdth={150} em={5.59} />
        </h2>
        <div className="oggetto rasoio">
          <Image src="/ritagli/rasoio-ombra.webp" alt="" width={1300} height={1022} sizes="(max-width: 760px) 60vw, 34vw" className="ombra" />
          <Image src="/ritagli/rasoio.webp" alt="" width={1100} height={865} sizes="(max-width: 760px) 60vw, 34vw" />
        </div>
      </div>
      <p className="prezzi-nota">Prezzi finali, si paga in bottega dopo il servizio. Tocca una riga per prenotarla.</p>

      <ul className="cartellone">
        {SERVIZI.map((s) => (
          <li key={s.id}>
            <button type="button" className="voce" onClick={() => apri({ servizio: s.id })}>
              <span className="voce-nome">{s.nome}</span>
              <span className="voce-dettaglio">
                {s.dettaglio}
                {s.id === "taglio-barba" && <strong> Insieme costano {insieme} € in meno.</strong>}
              </span>
              <span className="voce-durata">{s.durata} min</span>
              <span className="voce-prezzo">
                {s.prezzo}
                <small>€</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
