import { FAQ } from "@data/contenuti";
import { ORARI_CARTELLO } from "@data/orari";
import { AVVISI, SALONE } from "@data/salone";
import { Logo } from "./Header";

export function Info() {
  return (
    <section className="info" id="info" aria-labelledby="titolo-info">
      <h2 id="titolo-info" className="info-via">
        Via Dante 9
      </h2>
      <div className="info-dove">
        <address>
          {SALONE.cap} {SALONE.citta}, {SALONE.zona}.
        </address>
        <p className="info-link">
          <a href={`tel:${SALONE.telefonoLink}`}>Chiama {SALONE.telefono}</a>
          <a href="https://www.google.com/maps/search/?api=1&query=Via+Dante+9+Alessandria" target="_blank" rel="noopener">
            Apri la mappa
          </a>
        </p>
        <p>{AVVISI.cancellazione}</p>
      </div>
      <table className="orari">
        <caption className="sr-only">Orari di apertura</caption>
        <tbody>
          {ORARI_CARTELLO.map((o) => (
            <tr key={o.giorni}>
              <th scope="row">{o.giorni}</th>
              <td>{o.ore}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="info-faq">
        <h3>Domande che ci fanno in salone</h3>
        {FAQ.map((f) => (
          <details key={f.d} className="faq">
            <summary>{f.d}</summary>
            <p>{f.r}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Piede() {
  return (
    <footer className="piede">
      <Logo />
      <p className="piede-demo">Demo realizzata da Apex Media. Attività non reale: nomi, indirizzo, persone e prezzi sono inventati.</p>
      <p>
        I ritratti dei colori sono creati con l’intelligenza artificiale, quelli del team vengono da Unsplash: nessuno è una cliente vera. </p>
      <p>
        <a className="piede-link" href="https://infoapex.eu">infoapex.eu</a>
      </p>
    </footer>
  );
}
