"use client";

import type { ComponentType } from "react";
import { LOGHI } from "@content/pacchetto-2027";
import { Container } from "@/components/ui/Container";
import { DisegnoAnalisi, DisegnoApp, DisegnoCampagne, DisegnoFunnel, DisegnoSiti, DisegnoSocial } from "@/components/home/Disegni";
import { Visto } from "@/components/home/Visto";
import { SERVIZI, type Servizio } from "@/data/servizi-home";
import { segnaEsigenze } from "@/lib/esigenza";

const DISEGNI: Record<Servizio["id"], ComponentType<{ className?: string }>> = {
  campagne: DisegnoCampagne,
  siti: DisegnoSiti,
  app: DisegnoApp,
  funnel: DisegnoFunnel,
  social: DisegnoSocial,
  analisi: DisegnoAnalisi,
};

/** "Cosa facciamo": sei riquadri a colori pieni col disegno, come le grafiche. Ognuno porta alla prenotazione con la voce già scelta. */
export function Servizi() {
  return (
    <section id="servizi" className="bg-carta" data-section="servizi" aria-labelledby="servizi-titolo">
      <Container className="sv-testa">
        <h2 id="servizi-titolo" className="h-display titolo">
          Cosa facciamo
        </h2>
        <p>Tocca quello che ti serve: lo trovi già scelto nella prenotazione.</p>
      </Container>
      <Visto as="ul" role="list" className="sv" soglia={0.1}>
        {SERVIZI.map((s) => {
          const Disegno = DISEGNI[s.id];
          return (
            <li key={s.id}>
              <a href="#videochiamata" className="sv-riquadro" data-servizio={s.id} onClick={() => segnaEsigenze([s.esigenza])} data-track="click_cta" data-track-posizione={`servizi-${s.id}`}>
                <Disegno className="sv-disegno" />
                {s.loghi && (
                  <span className="sv-loghi">
                    {s.loghi.map((l) => (
                      <span key={l} data-logo={l}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- file ufficiale, servito così com'è */}
                        <img src={LOGHI[l].file!} width={LOGHI[l].width} height={LOGHI[l].height} alt={LOGHI[l].nome} loading="lazy" decoding="async" />
                      </span>
                    ))}
                  </span>
                )}
                {s.prezzo && (
                  <span className="sv-bollino">
                    <span>da</span> {s.prezzo.replace(" ", " ")}
                  </span>
                )}
                <div className="sv-parole">
                  <h3 className="h-display">
                    {s.righe.map((r) => (
                      <span key={r}>{r} </span>
                    ))}
                  </h3>
                  <p>{s.testo}</p>
                </div>
              </a>
            </li>
          );
        })}
      </Visto>
    </section>
  );
}
