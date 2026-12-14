import { DOMANDE, FARMACIA } from "@/lib/dati";

export function Domande() {
  return (
    <section id="domande" className="domande" aria-labelledby="titolo-domande">
      <div className="domande-testa">
        <h2 id="titolo-domande" className="titolo-sezione" data-righe>
          Le domande che ci fanno al banco.
        </h2>
        <p>
          Non trovi la tua? Chiama lo <strong>{FARMACIA.telefono}</strong>: risponde un farmacista, non un centralino.
        </p>
      </div>
      <div className="domande-lista">
        {DOMANDE.map((q) => (
          <details key={q.d} className="domanda">
            <summary>
              <span>{q.d}</span>
              <span className="domanda-segno" aria-hidden />
            </summary>
            <p>{q.r}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
