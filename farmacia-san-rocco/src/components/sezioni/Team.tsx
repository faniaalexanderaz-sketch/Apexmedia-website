import Image from "next/image";
import { TEAM } from "@/lib/dati";
import { Croce } from "../Croce";

export function Team() {
  return (
    <section id="team" className="team" aria-labelledby="titolo-team">
      <div className="team-testa">
        <Croce size={44} className="croce-separatore" anima="scroll" colori={["#2F5D50", "#2F5D50", "#E8735A", "#2F5D50", "#2F5D50"]} />
        <h2 id="titolo-team" className="titolo-sezione" data-righe>
          Tre farmacisti. Ti chiamano per nome.
        </h2>
        <p>
          Siamo in Via San Rocco dal 1962: prima il papà di Piero, oggi noi tre. Ognuno segue alcune cose da vicino,
          così sai a chi chiedere.
        </p>
      </div>
      <ul className="team-lista">
        {TEAM.map((p, i) => (
          <li key={p.nome} className={`persona persona-${i + 1}`}>
            <div className="persona-foto">
              <Image src={p.foto} alt={p.alt} fill sizes="(max-width: 860px) 92vw, 34vw" className="foto" data-parallax="0.05" />
            </div>
            <div className="persona-testo">
              <p className="persona-ruolo">{p.ruolo}</p>
              <h3>{p.nome}</h3>
              <p className="persona-frase">{p.frase}</p>
              <dl>
                <div>
                  <dt>Segue</dt>
                  <dd>{p.segue}</dd>
                </div>
                <div>
                  <dt>In farmacia</dt>
                  <dd>{p.quando}</dd>
                </div>
              </dl>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
