import { FAQ } from "@data/contenuti";

export function Faq() {
  return (
    <section className="sezione" aria-labelledby="faq-titolo">
      <div className="griglia">
        <header className="sezione-testa">
          <p className="meta">07 — Domande</p>
          <h2 id="faq-titolo" className="titolo-sezione" data-righe>
            <span className="riga">
              <span>Prima che</span>
            </span>
            <span className="riga">
              <span>
                <em>tu lo chieda.</em>
              </span>
            </span>
          </h2>
        </header>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.d} className="faq-voce">
              <summary>
                <span>{f.d}</span>
                <span className="faq-segno" aria-hidden="true" />
              </summary>
              <p>{f.r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
