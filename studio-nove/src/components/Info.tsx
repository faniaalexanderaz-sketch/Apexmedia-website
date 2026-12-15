import { FAQ } from "@data/contenuti";
import { ORARI_CARTELLO } from "@data/orari";
import { AVVISI, PRODOTTI, SALONE } from "@data/salone";
import { Logo } from "./Header";
import { Folio, Titolo } from "./Tipo";

function Mappa() {
  // Mappa disegnata a mano: le vie del centro di Alessandria semplificate, il salone in rame.
  return (
    <svg className="mappa" viewBox="0 0 480 360" role="img" aria-labelledby="mappa-t">
      <title id="mappa-t">Mappa: Studio N°9 in Via Dante 9, vicino a Piazza della Libertà</title>
      <rect width="480" height="360" fill="var(--latte)" />
      <g stroke="var(--espresso)" strokeOpacity=".2" strokeWidth="1" fill="none">
        {Array.from({ length: 12 }, (_, i) => (
          <line key={`v${i}`} x1={i * 44} y1="0" x2={i * 44 - 30} y2="360" />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`o${i}`} x1="0" y1={i * 44} x2="480" y2={i * 44 + 18} />
        ))}
      </g>
      <g stroke="var(--espresso)" strokeWidth="6" fill="none" strokeLinecap="round">
        <path d="M-10 214 L490 236" />
        <path d="M196 -10 L168 370" />
        <path d="M330 -10 L300 370" strokeWidth="4" />
      </g>
      <rect x="196" y="70" width="104" height="80" fill="var(--latte)" stroke="var(--espresso)" strokeWidth="1.5" />
      <text x="248" y="106" textAnchor="middle" className="mappa-testo">Piazza</text>
      <text x="248" y="124" textAnchor="middle" className="mappa-testo">della Libertà</text>
      <text x="40" y="206" className="mappa-testo">Via Dante</text>
      <text x="200" y="330" className="mappa-testo" transform="rotate(-86 200 330)">Corso Roma</text>
      <path d="M40 -10 C 10 120, 60 240, 20 370" stroke="var(--lavanda)" strokeWidth="18" fill="none" />
      <text x="58" y="40" className="mappa-testo">← Tanaro</text>
      <circle cx="250" cy="226" r="13" fill="var(--rame)" />
      <text x="250" y="231" textAnchor="middle" className="mappa-n9">9</text>
      <text x="268" y="260" className="mappa-testo mappa-testo--forte">Studio N°9</text>
    </svg>
  );
}

export function Info() {
  return (
    <section className="pagina info" id="info" aria-labelledby="titolo-info">
      <Folio rubrica="Indirizzi" pagina={18} />
      <div className="info-griglia">
        <div className="info-dove">
          <Titolo id="titolo-info" className="titolo--xl" parti={["Via Dante, ", { em: "nove." }]} />
          <address>
            {SALONE.via}, {SALONE.cap} {SALONE.citta}
            <br />
            {SALONE.zona}
            <br />
            <a href={`tel:${SALONE.telefonoLink}`}>{SALONE.telefono}</a>
          </address>
          <Mappa />
        </div>
        <div className="info-orari">
          <h3 className="info-titoletto">Orari</h3>
          <table className="orari">
            <caption className="sr-only">Orari di apertura</caption>
            <tbody>
              {ORARI_CARTELLO.map((o) => (
                <tr key={o.giorni}>
                  <th scope="row">{o.giorni}</th>
                  <td>
                    {o.ore}
                    {o.nota && <span className="orari-nota"> · {o.nota}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3 className="info-titoletto">Regole chiare</h3>
          <ul className="regole">
            <li>{AVVISI.cancellazione}</li>
            <li>{AVVISI.test}</li>
            <li>{AVVISI.preventivo}</li>
          </ul>
          <h3 className="info-titoletto">Cosa usiamo</h3>
          <ul className="prodotti">
            {PRODOTTI.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
        <div className="info-faq">
          <h3 className="info-titoletto">Domande che ci fanno davvero</h3>
          {FAQ.map((f) => (
            <details key={f.d} className="faq">
              <summary>{f.d}</summary>
              <p>{f.r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Piede() {
  return (
    <footer className="piede">
      <p className="piede-marchio" aria-hidden="true">
        <Logo />
      </p>
      <div className="piede-righe">
        <p>
          {SALONE.via}, {SALONE.citta} · mar–sab 9–19, giovedì fino alle 21
        </p>
        <p className="piede-demo">Demo realizzata da Apex Media. Attività non reale: nomi, indirizzo, persone e prezzi sono inventati.</p>
        <p>
          Foto: Unsplash. <a href="https://infoapex.eu">infoapex.eu</a>
        </p>
      </div>
    </footer>
  );
}
