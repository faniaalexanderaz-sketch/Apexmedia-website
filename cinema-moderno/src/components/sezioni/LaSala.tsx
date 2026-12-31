import { SALA, SCUOLE } from "@data/sala";
import Foto from "../Foto";

export default function LaSala() {
  return (
    <section className="la-sala" id="sala" aria-labelledby="sala-titolo">
      <Foto className="ls-grande" nome="sala-accesa" alt="La sala con le luci accese: file di poltrone in velluto rosso davanti allo schermo" sizes="100vw" fuoco="50% 62%" />
      <h2 className="titolo" id="sala-titolo">
        Le stesse poltrone dal {SALA.dal}
      </h2>
      <div className="ls-storia">
        {SALA.storia.map((p) => (
          <p className="testo" key={p.slice(0, 12)}>
            {p}
          </p>
        ))}
      </div>
      <figure className="ls-cabina">
        <Foto nome="cabina" alt="Il proiezionista di spalle, in cabina, accanto al proiettore 35 mm" sizes="(max-width: 760px) 100vw, 46vw" />
        <figcaption>La cabina: il proiettore 35 mm del 1962 parte ancora, quando la copia esiste.</figcaption>
      </figure>
      <dl className="scheda">
        {SALA.tecnica.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="ls-arrivare" id="arrivare">
        <h3>
          {SALA.indirizzo}, {SALA.citta}
        </h3>
        <ul className="punti">
          {SALA.arrivare.map((a) => (
            <li key={a}>{a}</li>
          ))}
          <li>{SALA.cassa}</li>
        </ul>
      </div>
      <figure className="ls-foyer">
        <Foto nome="foyer" alt="Il foyer con la cassa in legno e il pavimento in graniglia" sizes="(max-width: 760px) 70vw, 34vw" />
      </figure>
      <div className="ls-scuole" id="scuole">
        <h3>Le mattine per le scuole</h3>
        <p className="testo">{SCUOLE.quando}. Per molti ragazzi è la prima volta in una sala vera, con il telefono spento e nessuno che mette in pausa.</p>
        <ul className="punti">
          {SCUOLE.punti.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <p className="testo">
          Scrivi a <a href={`mailto:${SALA.email}?subject=Matin%C3%A9e%20scuole`}>{SALA.email}</a> con scuola, età e numero di studenti.
        </p>
      </div>
    </section>
  );
}
