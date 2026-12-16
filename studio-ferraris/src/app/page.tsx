import Link from "next/link";
import { ART_1, ART_3, ART_4, CONSULENZA, INDICE } from "@data/studio";
import { Frontespizio } from "@/components/Frontespizio";
import { Articolo, Commi } from "@/components/Articolo";
import { Materie } from "@/components/Materie";
import { Avvocati } from "@/components/Avvocati";
import { Percorso } from "@/components/Percorso";
import { Foto } from "@/components/Foto";
import { Freccia } from "@/components/Freccia";
import { Colophon } from "@/components/Colophon";

const [a1, a2, a3, a4, a5, a6] = INDICE;

export default function Home() {
  return (
    <main>
      <Frontespizio />

      <Articolo art={a1}>
        <Commi commi={ART_1} />
        <div className="tavola">
          <Foto
            nome="sala-riunioni"
            alt="La sala riunioni dello studio: un lungo tavolo di noce, librerie di volumi giuridici, due finestre alte con le persiane"
            sizes="(max-width: 1099px) 100vw, 80vw"
            didascalia="Tav. I — La sala riunioni, secondo piano di Via Vochieri 32."
          />
        </div>
      </Articolo>

      <Articolo art={a2}>
        <Materie />
        <p className="avvertenza nota" style={{ border: 0, paddingLeft: 0 }}>
          Le risposte sono informazioni generali e non sostituiscono una consulenza: ogni caso dipende dai documenti e dalle date.
        </p>
      </Articolo>

      <Articolo art={a3}>
        <Commi commi={ART_3} conTitoli />
        <div className="tavola tavola--destra">
          <Foto
            nome="stilografica"
            alt="Una penna stilografica aperta appoggiata su un fascicolo legato con un nastro di cotone"
            sizes="(max-width: 1099px) 100vw, 64vw"
            didascalia="Tav. II — Ogni passaggio, per iscritto."
          />
        </div>
      </Articolo>

      <Articolo art={a4}>
        <Commi commi={ART_4} />
        <div className="commi" style={{ marginTop: 8 }}>
          <div className="comma">
            <span className="comma__n" aria-hidden="true" />
            <div className="comma__testo">
              <div className="costo" style={{ borderTop: "1px solid var(--inchiostro)" }}>
                <span className="num">{CONSULENZA.prezzo} €</span>
                <p>
                  Prima consulenza, {CONSULENZA.minuti} minuti.
                  <br />
                  IVA e oneri compresi.
                </p>
              </div>
              <p style={{ marginTop: 18 }}>
                <Link className="azione" href="/quanto-costa">
                  Come si calcola una parcella, con 15 esempi <Freccia />
                </Link>
              </p>
            </div>
          </div>
        </div>
      </Articolo>

      <div className="pagina griglia" aria-hidden="false">
        <div className="tavola" style={{ marginBottom: 0 }}>
          <Foto
            nome="finestra"
            alt="Dalla finestra dello studio: i tetti del centro di Alessandria e un campanile nella nebbia"
            sizes="(max-width: 1099px) 100vw, 80vw"
            didascalia="Tav. III — Il centro, dalla finestra dello studio."
          />
        </div>
      </div>

      <Articolo art={a5}>
        <Avvocati />
      </Articolo>

      <Articolo art={a6} titolo="Di cosa hai bisogno?" rubrica="Tre domande, poi scegli giorno e ora. Prima consulenza: 45 minuti, 60 €.">
        <div className="consulenza">
          <Percorso />
        </div>
      </Articolo>

      <Colophon />
    </main>
  );
}
