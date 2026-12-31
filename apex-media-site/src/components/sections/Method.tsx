import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { Visto } from "@/components/home/Visto";
import { methodSteps } from "@/data/services";

/** Quattro gradini colorati che salgono come la freccia del logo; su ognuno la foto ritagliata di quel passaggio. Sul telefono: quattro fasce. */
export function Method() {
  return (
    <section id="metodo" className="mt-sez su-nero" data-section="metodo" aria-labelledby="metodo-titolo">
      <Container className="mt-dentro">
        <h2 id="metodo-titolo" className="h-display titolo">
          Come lavoriamo
        </h2>
        <Visto as="ol" className="mt" soglia={0.2}>
          {methodSteps.map((s) => (
            <li key={s.n}>
              <Image src={s.foto.src} width={s.foto.width} height={s.foto.height} alt="" sizes="(min-width: 1024px) 300px, 170px" className="mt-foto" />
              <div className="mt-gradino">
                <span className="mt-numero" aria-hidden="true">
                  {s.n}
                </span>
                <h3 className="h-display">{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </Visto>
      </Container>
    </section>
  );
}
