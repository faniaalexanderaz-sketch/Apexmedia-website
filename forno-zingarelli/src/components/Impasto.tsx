import Image from "next/image";

/** L'impasto in tre tempi: testo e due foto vere, uno sotto l'altro. Niente sezione agganciata. */
export function Impasto() {
  return (
    <section id="impasto" className="impasto" aria-labelledby="titolo-impasto">
      <h2 id="titolo-impasto" className="impasto-titolo">
        L&apos;impasto, in tre tempi.
      </h2>

      <figure className="impasto-foto impasto-foto-stesura">
        <Image src="/img/stesura.webp" alt="Mani infarinate che sollevano e allargano un disco di impasto sul banco di marmo" width={1600} height={1066} loading="lazy" sizes="(max-width: 860px) 100vw, 42vw" />
      </figure>

      <ol className="impasto-tempi">
        <li className="tempo">
          <h3 className="tempo-titolo">Due farine.</h3>
          <p>
            Tipo 00 di forza W 300 per tenere le bolle, più un 20% di tipo 1 macinata a pietra per il profumo. Acqua
            al 70%, sale marino di Trapani, un grammo di lievito di birra per chilo di farina.
          </p>
          <p className="tempo-dato">70% acqua · 1 g di lievito al kg · 280 g a panetto</p>
        </li>
        <li className="tempo">
          <h3 className="tempo-titolo">48 ore di riposo.</h3>
          <p>
            I panetti stanno due giorni in cella a 4 °C, poi sei ore fuori, coperti, sul legno. L&apos;impasto di
            stasera l&apos;abbiamo fatto l&apos;altro ieri.
          </p>
          <p className="tempo-dato">2 giorni a 4 °C · 6 ore a temperatura ambiente</p>
        </li>
        <li className="tempo tempo-forno">
          <h3 className="tempo-titolo">450 gradi, 90 secondi.</h3>
          <p>
            Cupola in terra, murata da un fornaio di Sant&apos;Anastasia. Va a legna di faggio e quercia: si accende
            alle 15 e alle 19 è pronto. La pizza si gira una volta sola.
          </p>
          <p className="tempo-dato">Pala di legno per infornare, di ferro per girare</p>
        </li>
      </ol>

      <figure className="impasto-foto impasto-foto-forno">
        <Image src="/img/forno.webp" alt="Una margherita sulla pala dentro il forno a legna, con le fiamme contro la cupola" width={1600} height={1066} loading="lazy" sizes="(max-width: 860px) 100vw, 58vw" />
      </figure>
    </section>
  );
}
