import { FAQ } from "@data/contenuti";
import { Titolo } from "./Grafica";

// Componente server: niente JavaScript per le domande, solo <details>.
export function Faq() {
  return (
    <section className="faq sezione" id="faq" aria-labelledby="faq-titolo">
      <div className="faq-testa">
        <p className="occhiello">Domande</p>
        <Titolo id="faq-titolo" righe={["Quelle che ci", "fanno davvero."]} />
      </div>
      <div className="faq-lista">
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
    </section>
  );
}
