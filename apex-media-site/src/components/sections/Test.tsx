"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { segnaEsigenze } from "@/lib/esigenza";
import { site } from "@/data/site";
import { track } from "@/lib/track";
import {
  DOMANDE,
  consiglia,
  esigenze,
  riassunto,
  type Risposte,
} from "@/lib/test-pacchetto";

/**
 * "Il test": al posto del listino. Cinque domande, poi il pacchetto consigliato
 * (300, 500, 700 € o solo sito) con il tasto che porta alla prenotazione, dove le risposte sono già segnate.
 */
export function Test() {
  // -1 = schermata iniziale, 0..4 = domande, 5 = risultato
  const [passo, setPasso] = useState(-1);
  const [risposte, setRisposte] = useState<Risposte>({});
  const titoloRef = useRef<HTMLHeadingElement>(null);
  const toccato = useRef(false);

  const fine = passo >= DOMANDE.length;
  const consiglio = fine ? consiglia(risposte) : null;

  // Dopo ogni tocco il fuoco va sul nuovo titolo (per chi usa la tastiera o il lettore vocale)
  useEffect(() => {
    if (toccato.current) titoloRef.current?.focus({ preventScroll: true });
  }, [passo]);

  const inizia = () => {
    toccato.current = true;
    setRisposte({});
    setPasso(0);
    track("test_iniziato");
  };

  const rispondi = (id: string) => {
    const d = DOMANDE[passo];
    const nuove = { ...risposte, [d.id]: id };
    setRisposte(nuove);
    // "Nessun contenuto" vuol dire solo sito: le domande su fatturato e pubblicità non servono
    const prossimo = d.id === "contenuti" && id === "0" ? DOMANDE.length - 1 : passo + 1;
    setPasso(prossimo);
    if (prossimo >= DOMANDE.length) {
      track("test_completato", { pacchetto: consiglia(nuove).id });
    }
  };

  const indietro = () => {
    const d = DOMANDE[passo];
    if (d?.id === "sito" && risposte.contenuti === "0") setPasso(1);
    else setPasso((p) => Math.max(-1, p - 1));
  };

  const domanda = !fine && passo >= 0 ? DOMANDE[passo] : null;
  const titolo = { id: "test-title", ref: titoloRef, tabIndex: -1 };

  return (
    <section id="test" className="ts-sez" data-section="test" data-aperto={passo >= 0 || undefined} aria-labelledby="test-title">
      <Container>
        <div className="ts">
          {/* La persona è illustrativa */}
          {passo < 0 && <Image src="/pacchetto-2027/persone/incredula.webp" width={1100} height={1311} alt="" sizes="(min-width: 1024px) 340px, 170px" className="ts-persona" />}
          {passo >= 0 && (
            <div className="ts-testa">
              <span>{fine ? "Il tuo risultato" : `Domanda ${passo + 1} di ${DOMANDE.length}`}</span>
              <button type="button" onClick={fine ? inizia : indietro}>
                {fine ? "Rifai il test" : "Indietro"}
              </button>
              <div className="ts-barra" aria-hidden="true">
                <span style={{ transform: `scaleX(${Math.min(passo, DOMANDE.length) / DOMANDE.length})` }} />
              </div>
            </div>
          )}

          <div key={passo} className="ts-passo" aria-live="polite">
            {passo < 0 ? (
              <>
                <h2 {...titolo} className="h-display titolo">
                  Quale pacchetto fa per te?
                </h2>
                <p className="ts-intro">Cinque domande, un minuto: ti diciamo quale scegliere e quanto costa.</p>
                <button type="button" onClick={inizia} className="tasto-scuro">
                  Inizia il test
                </button>
              </>
            ) : domanda ? (
              <>
                <h2 {...titolo} className="h-display titolo">
                  {domanda.testo}
                </h2>
                <ul role="list" className="ts-risposte">
                  {domanda.risposte.map((r) => (
                    <li key={r.id}>
                      <button type="button" onClick={() => rispondi(r.id)} aria-pressed={risposte[domanda.id] === r.id}>
                        {r.testo}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            ) : consiglio ? (
              <div className="ts-esito">
                <h2 {...titolo} className="h-display">
                  <span className="sr-only">Il pacchetto consigliato: </span>
                  {consiglio.nome}
                </h2>
                <p className="ts-prezzo">
                  {consiglio.id === "sito" && "a partire da "}
                  <strong>{consiglio.prezzo}</strong>
                  {consiglio.id !== "sito" && ` ${consiglio.quando}`}
                </p>
                <div className="ts-dettagli">
                  <div>
                    <h3>Cosa comprende</h3>
                    <ul role="list">
                      {consiglio.punti.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3>Perché te lo consigliamo</h3>
                    <ul role="list">
                      {consiglio.perche.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                      {consiglio.extra && <li>{consiglio.extra}</li>}
                    </ul>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-x-7 gap-y-2">
                  <Button
                    href="#videochiamata"
                    size="lg"
                    onClick={() => segnaEsigenze(esigenze(risposte, consiglio), riassunto(risposte, consiglio))}
                    data-track="click_pacchetto"
                    data-track-posizione={`test-${consiglio.id}`}
                  >
                    Prenota la videochiamata
                  </Button>
                  <Button
                    variant="link"
                    href={`${site.whatsappUrl}?text=${encodeURIComponent(riassunto(risposte, consiglio))}`}
                    data-scelta-contatto
                    data-track="click_cta"
                    data-track-posizione={`test-${consiglio.id}`}
                  >
                    Mandalo su WhatsApp
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
