import { CONSULENZA, INDICE, STUDIO } from "@data/studio";
import { Freccia } from "./Freccia";

/** Il frontespizio con l'indice: la prima pagina del codice. */
export function Frontespizio() {
  return (
    <section className="frontespizio pagina griglia" id="top" aria-label="Frontespizio e indice">
      <div className="frontespizio__intesta etichetta">
        <span>Studio legale in Alessandria</span>
        <span>
          {STUDIO.via} · dal <span className="num">{STUDIO.fondazione}</span>
        </span>
      </div>

      <div className="frontespizio__sinistra">
        <h1 className="frontespizio__titolo">
          <span className="sr">Studio Legale </span>
          <span className="riga">Ferraris</span>
          <span className="riga">
            <span className="e">&amp;</span>Bianchi
          </span>
        </h1>
        <p className="frontespizio__sotto">Avvocati per famiglie, lavoratori e piccole imprese.</p>
        <div className="frontespizio__azioni">
          <a className="riquadro riquadro--pieno" href="#art-6">
            Prenota la prima consulenza <Freccia />
          </a>
          <p className="frontespizio__prezzo">
            {CONSULENZA.minuti} minuti, {CONSULENZA.prezzo} €, scalati dal compenso se ci affidi l&apos;incarico. Il preventivo scritto è sempre gratuito.
          </p>
          <a className="azione" href="#art-4">
            Leggi quanto costa <Freccia />
          </a>
        </div>
      </div>

      <nav className="indice" aria-labelledby="indice-titolo">
        <div className="indice__testa">
          <h2 id="indice-titolo">Indice</h2>
          <span className="etichetta">pag.</span>
        </div>
        <ol className="indice__lista">
          {INDICE.map((a) => (
            <li className="indice__voce" key={a.id}>
              <a className="indice__link" href={`#${a.id}`}>
                <span className="indice__art">
                  <span className="sc">Art.</span>
                  <span className="num">{a.n}</span>
                </span>
                <span className="indice__titolo">{a.titolo}</span>
                <span className="indice__puntini" aria-hidden="true" />
                <span className="indice__pagina">
                  <span className="sr">pagina </span>
                  {a.pagina}
                </span>
                <span className="indice__rubrica">{a.rubrica}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </section>
  );
}
