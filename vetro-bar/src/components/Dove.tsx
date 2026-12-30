import Image from "next/image";
import { AMBIENTI } from "@data/foto";
import { COME_ARRIVARE, LOCALE, ORARI_TESTO, REGOLE } from "@data/locale";
import { TESTI } from "@data/testi";
import { TastoModo } from "./Azioni";
import { D } from "./Doppio";
import { Mappa } from "./Mappa";
import { OrariOggi } from "./OrariOggi";

const CORTILE = AMBIENTI.find((a) => a.id === "cortile")!;

export function Dove() {
  return (
    <>
      <section className="regole n" id="regole" aria-labelledby="regole-titolo">
        <h2 id="regole-titolo" className="titolo-sezione">Le regole della sera</h2>
        <ol className="regole-elenco">
          {REGOLE.map((r) => (
            <li key={r.titolo}>
              <h3>{r.titolo}</h3>
              <p>{r.testo}</p>
            </li>
          ))}
        </ol>
        <figure className="regole-foto">
          <Image src={CORTILE.foto.notte.src} alt={CORTILE.foto.notte.alt} width={1400} height={1050} sizes="(max-width: 899px) 100vw, 36vw" quality={62} />
          <figcaption><b>{CORTILE.nome}.</b> {CORTILE.didascalia.notte}</figcaption>
        </figure>
      </section>

      <section className="dove" id="dove" aria-labelledby="dove-titolo">
        <div className="dove-indirizzo">
          <h2 id="dove-titolo" className="titolo-sezione"><D v={TESTI.info.titolo} /></h2>
          <address>
            {LOCALE.via}<br />
            {LOCALE.cap} {LOCALE.citta}
          </address>
          <p className="dove-telefono">
            <a href={`tel:${LOCALE.telefonoLink}`}>{LOCALE.telefono}</a>
            <span>Rispondiamo dalle 7 alle 21. Dopo, c&apos;è la musica troppo alta.</span>
          </p>
        </div>
        <div className="dove-orari">
          <OrariOggi righe={ORARI_TESTO} />
        </div>
        <div className="dove-mappa">
          <Mappa />
        </div>
        <ul className="dove-arrivare">
          {COME_ARRIVARE.map((c) => (
            <li key={c.come}>
              <b>{c.come}.</b> {c.testo}
            </li>
          ))}
        </ul>
        <div className="ponte">
          <p><D v={TESTI.ponte.testo} /></p>
          <TastoModo verso="notte" vai="serate" className="btn btn-azione g">{TESTI.ponte.tasto.giorno}</TastoModo>
          <TastoModo verso="giorno" className="btn btn-azione n">{TESTI.ponte.tasto.notte}</TastoModo>
        </div>
      </section>
    </>
  );
}
