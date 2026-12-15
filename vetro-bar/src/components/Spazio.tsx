import { AMBIENTI } from "@data/foto";
import { TESTI } from "@data/testi";
import { D } from "./Doppio";
import { FotoDoppia } from "./Foto";

/** Galleria orizzontale: su schermi grandi e piccoli GSAP la blocca e la fa scorrere di lato (vedi Movimento). */
export function Spazio() {
  return (
    <section className="spazio" id="spazio" aria-labelledby="spazio-titolo">
      <div className="spazio-pista" data-spazio-pista>
        <div className="spazio-intro">
          <p className="occhiello"><D v={TESTI.spazio.occhiello} /></p>
          <h2 id="spazio-titolo" className="titolo titolo-sezione" data-righe>
            <D v={TESTI.spazio.titolo} />
          </h2>
          <p className="spazio-nota">
            <D v={{ giorno: "Accendi la notte con l'interruttore in alto: le stesse stanze, dopo le 23.", notte: "Spegni la notte con l'interruttore in alto: le stesse stanze, alle 9 del mattino." }} />
          </p>
        </div>
        {AMBIENTI.map((a, i) => (
          <figure className={`ambiente ambiente-${i + 1}`} key={a.id}>
            <FotoDoppia foto={a.foto} sizes="(max-width: 760px) 84vw, 52vw" className="ambiente-foto" />
            <figcaption>
              <span className="ambiente-nome titolo">{a.nome}</span>
              <span className="ambiente-testo"><D v={a.didascalia} /></span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
