import { Container } from "@/components/ui/Container";
import { Visto } from "@/components/home/Visto";
import { methodSteps } from "@/data/services";

/** Quattro passaggi che salgono come la freccia del logo. Le righe si disegnano una dopo l'altra. */
export function Method() {
  return (
    <section id="metodo" className="sez bg-surface" data-section="metodo" aria-labelledby="metodo-titolo">
      <Container>
        <h2 id="metodo-titolo" className="h-display titolo">
          Come lavoriamo
        </h2>
        <Visto as="ol" className="mt" soglia={0.3}>
          {methodSteps.map((s) => (
            <li key={s.n}>
              <span className="mt-numero" aria-hidden="true">
                {s.n}
              </span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </Visto>
      </Container>
    </section>
  );
}
