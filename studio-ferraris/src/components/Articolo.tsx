import type { Articolo as Art, Comma } from "@data/studio";
import { Contatore } from "./Contatore";

/** Un articolo: filetto, "Art. n" con il contatore, titolo, rubrica; poi i suoi commi. */
export function Articolo({ art, children, titolo, rubrica }: { art: Art; children: React.ReactNode; titolo?: string; rubrica?: string }) {
  return (
    <section className="articolo pagina griglia" id={art.id} aria-labelledby={`${art.id}-titolo`}>
      <header className="articolo__testa">
        <span className="articolo__riga" data-filetto aria-hidden="true" />
        <p className="articolo__numero">
          <span className="sc">Art.</span>
          <Contatore n={art.n} />
          <span className="sr">{art.n}</span>
        </p>
        <div className="articolo__titoli">
          <h2 className="articolo__titolo" id={`${art.id}-titolo`} data-righe tabIndex={-1} data-fuoco>
            {titolo ?? art.titolo}
          </h2>
          <p className="articolo__rubrica">{rubrica ?? art.rubrica}</p>
        </div>
      </header>
      {children}
    </section>
  );
}

/** Commi numerati con note a margine. Le note hanno un rimando in ceralacca nel testo. */
export function Commi({ commi, conTitoli = false }: { commi: (Comma & { titolo?: string })[]; conTitoli?: boolean }) {
  let nota = 0;
  return (
    <ol className="commi">
      {commi.map((c, i) => {
        const n = c.nota ? ++nota : 0;
        return (
          <li className="comma" key={i}>
            <span className="comma__n" aria-hidden="true">
              {i + 1}.
            </span>
            <p className="comma__testo">
              {conTitoli && c.titolo && <span className="comma__titolo">{c.titolo}. </span>}
              {c.testo}
              {n > 0 && (
                <sup className="rimando" aria-hidden="true">
                  {n}
                </sup>
              )}
            </p>
            {c.nota && (
              <p className="nota" data-nota>
                <span className="nota__n">{n}</span>
                <span className="sr">Nota: </span>
                {c.nota}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
