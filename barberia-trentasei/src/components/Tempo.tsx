import Image from "next/image";
import { TEMPI } from "@data/contenuti";
import { Lettere, Occhiello } from "./Lettere";

/**
 * I 50 minuti di un taglio + barba. Su schermo largo la colonna sinistra resta ferma
 * (sticky) con il contatore dei minuti e la foto; a destra scorrono i quattro tempi.
 */
export function Tempo() {
  return (
    <section className="tempo" id="tempo" aria-labelledby="titolo-tempo">
      <div className="testa-sezione">
        <Occhiello n="03">Un taglio + barba</Occhiello>
        <h2 id="titolo-tempo" className="titolo-enorme" data-lettere="">
          <Lettere testo="Cinquanta minuti." />
        </h2>
        <p className="sottotitolo">Ecco dove vanno, uno per uno. Nessuno ti mette fretta, nemmeno l&apos;orologio.</p>
      </div>

      <div className="tempo-griglia" data-tempo="">
        <div className="tempo-fermo" aria-hidden="true">
          <p className="tempo-contatore tab">
            <span data-contatore="">00</span>
            <small>/50 min</small>
          </p>
          <div className="tempo-foto">
            {TEMPI.map((t, i) => (
              <Image key={t.nome} src={t.foto} alt="" fill sizes="34vw" quality={65} className={i === 0 ? "su" : undefined} data-tempo-foto={i} />
            ))}
          </div>
        </div>
        <ol className="tempo-passi">
          {TEMPI.map((t, i) => (
            <li key={t.nome} className="tempo-passo" data-tempo-passo={i}>
              <p className="mono tab tempo-minuti">
                {String(t.da).padStart(2, "0")}&apos; — {String(t.a).padStart(2, "0")}&apos;
              </p>
              <h3>{t.nome}</h3>
              <p>{t.testo}</p>
              <div className="tempo-foto-mobile">
                <Image src={t.foto} alt={t.alt} fill sizes="90vw" quality={60} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
