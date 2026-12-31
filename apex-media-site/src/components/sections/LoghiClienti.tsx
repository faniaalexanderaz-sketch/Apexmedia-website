import Image from "next/image";
import type { CSSProperties } from "react";
import { Container } from "@/components/ui/Container";
import { CLIENTI, type Cliente } from "@/data/clienti";

function Marchio({ c, nascosto }: { c: Cliente; nascosto: boolean }) {
  if (!c.logo) return <span className="loghi-marchio loghi-scritta">{c.nome}</span>;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVG a un colore, servito così com'è
    <img
      src={c.logo.file}
      width={c.logo.w}
      height={c.logo.h}
      alt={nascosto ? "" : c.nome}
      decoding="async"
      draggable={false}
      className="loghi-marchio"
      style={{ "--alto": `${c.logo.alto}px` } as CSSProperties}
    />
  );
}

/** Loghi veri dei clienti, a un colore, che scorrono piano nel verso opposto alla riga gialla. Sotto, le due certificazioni. */
export function LoghiClienti() {
  return (
    <section id="clienti" aria-labelledby="clienti-titolo" className="bg-surface py-10 lg:py-14" data-section="clienti">
      <Container>
        <h2 id="clienti-titolo" className="text-center text-[17px] font-semibold lg:text-[19px]">
          Attività che seguiamo
        </h2>
      </Container>
      <div className="loghi-finestra">
        <div className="loghi-nastro">
          {[0, 1].map((giro) => (
            <ul key={giro} role="list" aria-hidden={giro === 1 ? true : undefined}>
              {CLIENTI.map((c) => (
                <li key={c.nome}>
                  <Marchio c={c} nascosto={giro === 1} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      {/* Badge ufficiali, usati così come sono: nessun ritaglio, filtro o ricolorazione */}
      <Container>
        <ul role="list" className="partner" aria-label="Certificazioni">
          <li>
            <Image src="/badges/google-partner.png" alt="Google Partner" width={900} height={900} sizes="150px" className="partner-google" />
          </li>
          <li>
            <Image src="/badges/meta-business-partner-badge.webp" alt="Meta Business Partner" width={1200} height={900} sizes="280px" className="partner-meta" />
          </li>
        </ul>
      </Container>
    </section>
  );
}
