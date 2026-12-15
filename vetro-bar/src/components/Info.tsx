import { COME_ARRIVARE, LOCALE, ORARI_TESTO, REGOLE } from "@data/locale";
import { TESTI } from "@data/testi";
import { D } from "./Doppio";
import { Mappa } from "./Mappa";
import { OrariOggi } from "./OrariOggi";

export function Info() {
  return (
    <section className="info sezione" id="dove" aria-labelledby="dove-titolo">
      <div className="info-a">
        <h2 id="dove-titolo" className="titolo titolo-sezione" data-righe>
          <D v={TESTI.info.titolo} />
        </h2>
        <address className="info-indirizzo">
          {LOCALE.via}<br />
          {LOCALE.cap} {LOCALE.citta}
        </address>
        <p className="info-contatti">
          <a href={`tel:${LOCALE.telefonoLink}`}>{LOCALE.telefono}</a>
          <span className="info-nota">Rispondiamo dalle 7 alle 21. Dopo, c&apos;è la musica troppo alta.</span>
        </p>
        <OrariOggi righe={ORARI_TESTO} />
      </div>
      <div className="info-mappa">
        <Mappa />
        <ul className="info-arrivare">
          {COME_ARRIVARE.map((c) => (
            <li key={c.come}>
              <b>{c.come}.</b> {c.testo}
            </li>
          ))}
        </ul>
      </div>
      <div className="info-regole">
        <h3 className="info-regole-titolo titolo">Le regole della sera</h3>
        <dl>
          {REGOLE.map((r) => (
            <div key={r.titolo}>
              <dt>{r.titolo}</dt>
              <dd>{r.testo}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
