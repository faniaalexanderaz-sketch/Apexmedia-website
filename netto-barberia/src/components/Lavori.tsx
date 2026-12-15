import Image from "next/image";
import { LAVORI } from "@data/contenuti";

export function Lavori() {
  return (
    <section id="lavori" className="sezione" aria-labelledby="lavori-titolo">
      <div className="griglia">
        <header className="sezione-testa">
          <p className="meta">03 — Lavori</p>
          <h2 id="lavori-titolo" className="titolo-sezione" data-righe>
            <span className="riga">
              <span>Dalla poltrona,</span>
            </span>
            <span className="riga">
              <span>
                <em>questo mese.</em>
              </span>
            </span>
          </h2>
          <p className="sezione-nota">Foto fatte in bottega, a fine servizio. Nessun filtro, nessuna lacca da set.</p>
        </header>
        <ul className="lavori">
          {LAVORI.map((l, i) => (
            <li key={l.foto} className={`lavoro lavoro-${i + 1}`}>
              <figure data-apri>
                <div className="cornice" style={{ aspectRatio: `${l.w} / ${l.h}` }}>
                  <Image src={l.foto} alt={`${l.titolo}, lavoro di ${l.chi}`} fill sizes="(max-width: 899px) 70vw, 30vw" quality={60} />
                </div>
                <figcaption>
                  <span>{l.titolo}</span>
                  <span className="meta">{l.chi}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
