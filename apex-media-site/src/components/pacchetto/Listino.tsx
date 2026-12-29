import type { CSSProperties } from "react";
import { Container } from "@/components/ui/Container";
import { NON_COMPRESO, listino, type Prezzi } from "@content/pacchetto-2027";

/**
 * 4.4 Cosa ricevi: righe larghe come un listino stampato, con le linee nere. Niente card.
 * Al passaggio del mouse la riga si riempie di giallo da sinistra (sul telefono nessun effetto).
 * Il budget pubblicitario non compreso è una riga come le altre: si deve vedere.
 */
export function Listino({ p, as: Titolo = "h2" }: { p: Prezzi; as?: "h1" | "h2" }) {
  return (
    <section id="cosa-ricevi" aria-labelledby="p27-listino" className="overflow-hidden bg-crema py-16 text-ink lg:py-24">
      <Container>
        <Titolo id="p27-listino" className="p27-h2" data-entra="sx">
          Cosa ricevi
        </Titolo>
        <ul role="list" className="p27-listino mt-8 lg:mt-12">
          {listino(p).map((v, i) => (
            <li key={v.voce} className="p27-voce" data-entra style={{ "--ritardo": `${i * 0.06}s` } as CSSProperties}>
              <h3 className="p27-voce-nome">{v.voce}</h3>
              <p className="max-w-[36ch] text-[17px] font-medium leading-snug">{v.spiegazione}</p>
              <div className="p27-voce-fine">
                <p className="p27-voce-prezzo">{v.prezzo}</p>
                {v.invece && (
                  <p className="mt-1.5 text-[16px] font-semibold">
                    invece di <s className="p27-barrato">{v.invece}</s>
                  </p>
                )}
                {v.nota && <p className="mt-1 text-[14px] font-medium leading-snug">{v.nota}</p>}
              </div>
            </li>
          ))}
          <li className="p27-voce" data-escluso data-entra>
            <h3 className="p27-voce-nome">{NON_COMPRESO.voce}</h3>
            <p className="max-w-[36ch] text-[17px] font-medium leading-snug">{NON_COMPRESO.spiegazione}</p>
            <p className="p27-voce-prezzo p27-voce-fine">{NON_COMPRESO.prezzo}</p>
          </li>
        </ul>
      </Container>
    </section>
  );
}
