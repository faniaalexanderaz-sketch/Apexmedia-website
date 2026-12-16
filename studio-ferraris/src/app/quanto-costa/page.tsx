import Link from "next/link";
import type { Metadata } from "next";
import { COME_SI_CALCOLA, ESEMPI } from "@data/costi";
import { MATERIE } from "@data/materie";
import { CONSULENZA, INDICE } from "@data/studio";
import { Articolo, Commi } from "@/components/Articolo";
import { Foto } from "@/components/Foto";
import { Freccia } from "@/components/Freccia";
import { Scomponi } from "@/components/Scomponi";
import { Colophon } from "@/components/Colophon";
import { conOneri, euro, euroInteri } from "@/lib/costi";

export const metadata: Metadata = {
  title: "Quanto costa",
  description: "Come si calcola la parcella di un avvocato, con 15 esempi indicativi per materia. Prima consulenza 60 €; il preventivo scritto è sempre gratuito e prima di iniziare.",
  alternates: { canonical: "/quanto-costa" },
};

export default function QuantoCosta() {
  const art = INDICE[3];
  return (
    <main className="secondaria">
      <Articolo art={art} titolo="Quanto costa un avvocato" rubrica="Come si calcola una parcella, spiegato senza giri di parole">
        <Commi
          commi={[
            {
              testo: `La prima consulenza costa ${CONSULENZA.prezzo} €, IVA e oneri compresi, per ${CONSULENZA.minuti} minuti. Se ci affidi l'incarico, li scaliamo dal compenso.`,
            },
            {
              testo: "Per tutto il resto il compenso non è un numero a caso: si calcola con i parametri del D.M. 55/2014, aggiornati dal D.M. 147/2022, e si scrive nel preventivo prima di iniziare.",
              nota: "I parametri valgono per tutti gli avvocati italiani. Lo studio li usa come base e li riporta nel preventivo.",
            },
          ]}
        />
        <p className="citazione" data-sale>
          Il preventivo scritto è <em>sempre gratuito</em> e prima di iniziare.
        </p>
        <h3 className="sr">Come si calcola</h3>
        <Commi commi={COME_SI_CALCOLA} conTitoli />

        <div className="tavola tavola--destra">
          <Foto nome="timbro" alt="Un vecchio timbro con il manico di legno accanto al tampone, su un foglio di carta spessa" sizes="(max-width: 1099px) 100vw, 64vw" didascalia="Tav. IV — Nessuna attività parte senza un accordo firmato." />
        </div>

        <div className="articolo__testa" style={{ marginBottom: 32 }}>
          <span className="articolo__riga" data-filetto aria-hidden="true" />
          <p className="articolo__numero etichetta" style={{ alignSelf: "center" }}>
            Esempi
          </p>
          <div className="articolo__titoli">
            <h2 className="articolo__titolo" style={{ fontSize: "var(--t-voce)" }} data-righe>
              Quindici esempi indicativi
            </h2>
            <p className="articolo__rubrica">
              Compenso tipico per pratiche semplici e di media complessità. Il totale comprende spese generali, cassa e IVA; le spese vive sono a parte.
            </p>
          </div>
        </div>

        {MATERIE.map((m) => (
          <div className="tabella-esempi" key={m.id} data-sale>
            <h3>{m.titolo}</h3>
            <table>
              <caption className="sr">Esempi indicativi: {m.titolo}</caption>
              <thead>
                <tr>
                  <th scope="col">Pratica</th>
                  <th scope="col" className="cifra">
                    Compenso
                  </th>
                  <th scope="col" className="cifra">
                    Totale con oneri
                  </th>
                </tr>
              </thead>
              <tbody>
                {ESEMPI[m.id].map((e) => (
                  <tr key={e.caso}>
                    <th scope="row">
                      {e.caso}
                      <small>{e.dettaglio}</small>
                    </th>
                    <td className="cifra" data-etichetta="Compenso">
                      {euroInteri(e.da)} – {euroInteri(e.a)}
                    </td>
                    <td className="cifra" data-etichetta="Totale con oneri">
                      {euro(conOneri(e.da).totale)} – {euro(conOneri(e.a).totale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

        <div className="articolo__testa" style={{ marginBottom: 32 }}>
          <span className="articolo__riga" data-filetto aria-hidden="true" />
          <p className="articolo__numero etichetta" style={{ alignSelf: "center" }}>
            Calcolo
          </p>
          <div className="articolo__titoli">
            <h2 className="articolo__titolo" style={{ fontSize: "var(--t-voce)" }} data-righe>
              Scomponi una parcella
            </h2>
            <p className="articolo__rubrica">Dal compenso alla cifra che paghi, con gli oneri previsti dalla legge.</p>
          </div>
        </div>
        <Scomponi />

        <ol className="commi">
          <li className="comma">
            <span className="comma__n" aria-hidden="true" />
            <div className="comma__testo">
              <p style={{ marginTop: 0 }}>Gli importi sono indicativi: dipendono dal valore e dalla complessità del caso. Quelli veri li trovi nel preventivo, prima di iniziare.</p>
              <Link className="riquadro riquadro--pieno" href="/prima-consulenza">
                Prenota la prima consulenza · {CONSULENZA.prezzo} € <Freccia />
              </Link>
            </div>
          </li>
        </ol>
      </Articolo>
      <Colophon />
    </main>
  );
}
