import Image from "next/image";
import { AMBIENTI } from "@data/foto";
import { TESTI } from "@data/testi";

/** Lo spazio, di giorno: quattro foto in una fila che scorre da sola sul telefono, a mosaico sul computer. */
export function Spazio() {
  return (
    <section className="spazio g" id="spazio" aria-labelledby="spazio-titolo">
      <h2 id="spazio-titolo" className="titolo-sezione">{TESTI.spazio.titolo.giorno}</h2>
      <div className="spazio-fila" tabIndex={0} role="group" aria-label="Le stanze di Vetro, scorri di lato">
        {AMBIENTI.map((a) => (
          <figure className={`ambiente ambiente-${a.id}`} key={a.id}>
            <Image src={a.foto.giorno.src} alt={a.foto.giorno.alt} width={1400} height={1050} sizes="(max-width: 899px) 82vw, 50vw" quality={62} />
            <figcaption>
              <b>{a.nome}.</b> {a.didascalia.giorno}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
