import { COME_FUNZIONA } from "@data/contenuti";

export function ComeFunziona() {
  return (
    <section className="sezione" aria-labelledby="come-titolo">
      <div className="griglia">
        <header className="sezione-testa">
          <p className="meta">04 — Come funziona</p>
          <h2 id="come-titolo" className="titolo-sezione" data-righe>
            <span className="riga">
              <span>Tre passaggi,</span>
            </span>
            <span className="riga">
              <span>
                <em>nessuna attesa.</em>
              </span>
            </span>
          </h2>
        </header>
        <ol className="passi">
          {COME_FUNZIONA.map((p, i) => (
            <li key={p.titolo} className="passo" data-sale>
              <span className="passo-num">{i + 1}</span>
              <h3 className="passo-titolo">{p.titolo}</h3>
              <p className="passo-testo">{p.testo}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
