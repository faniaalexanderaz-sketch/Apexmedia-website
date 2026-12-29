"use client";

import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/ui/Container";
import { site } from "@/data/site";
import { track } from "@/lib/track";
import {
  DOMANDE,
  consiglia,
  riassunto,
  type Consiglio,
  type Risposte,
} from "@/lib/test-pacchetto";

/** Un colore per risposta, come i blocchi delle grafiche (testo sempre nero sopra). */
const COLORI = ["bg-lime", "bg-sole", "bg-rosa", "bg-prato"];

/** Colore del risultato */
const FONDO: Record<Consiglio["id"], string> = {
  starter: "bg-prato",
  growth: "bg-sole",
  domination: "bg-arancio",
  sito: "bg-lime",
};

/**
 * "Il test": al posto del listino. Cinque domande, poi il pacchetto consigliato
 * (300, 500, 700 € o solo sito) con il pulsante che compila il modulo con le risposte.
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

  const prenota = () => {
    if (!consiglio) return;
    window.dispatchEvent(
      new CustomEvent("apex-test", {
        detail: { servizio: consiglio.preselect, messaggio: riassunto(risposte, consiglio) },
      }),
    );
  };

  const domanda = !fine && passo >= 0 ? DOMANDE[passo] : null;

  return (
    <section
      id="test"
      className="relative isolate overflow-hidden bg-ink text-crema"
      data-section="test"
      aria-labelledby="test-title"
    >
      <Container className="py-20 lg:py-28">
        <div className="mx-auto flex min-h-[560px] max-w-[980px] flex-col lg:min-h-[620px]">
          {/* Barra in alto: progresso e indietro */}
          <div className="flex h-8 items-center justify-between gap-6 font-mono text-[12px] uppercase tracking-[0.12em] text-crema/60">
            <span>{passo < 0 ? "Il test · 1 minuto" : fine ? "Il tuo risultato" : `Domanda ${passo + 1} di ${DOMANDE.length}`}</span>
            {passo >= 0 ? (
              <button type="button" onClick={fine ? inizia : indietro} className="min-h-11 px-1 uppercase hover:text-crema">
                {fine ? "↺ Rifai il test" : "← Indietro"}
              </button>
            ) : null}
          </div>
          <div className="mt-3 h-1.5 w-full bg-crema/15" aria-hidden="true">
            <div
              className="h-full bg-sole transition-[width] duration-500"
              style={{ width: `${passo < 0 ? 0 : (Math.min(passo, DOMANDE.length) / DOMANDE.length) * 100}%` }}
            />
          </div>

          <div key={passo} className="test-entra mt-10 flex flex-1 flex-col lg:mt-14" aria-live="polite">
            {passo < 0 ? (
              <>
                <h2
                  id="test-title"
                  ref={titoloRef}
                  tabIndex={-1}
                  className="font-display text-[16vw] leading-[0.9] outline-none lg:text-[clamp(5rem,8.5vw,8.5rem)]"
                >
                  Quale pacchetto
                  <br />
                  <span className="text-sole">fa per te?</span>
                </h2>
                <p className="mt-6 max-w-[34ch] text-[18px] leading-snug text-crema/75 lg:text-[22px]">
                  Cinque domande, un minuto. Alla fine ti diciamo quanto investire: 300, 500, 700 € al mese o solo il sito.
                </p>
                <button
                  type="button"
                  onClick={inizia}
                  className="mt-10 inline-flex min-h-16 items-center gap-4 self-start bg-sole px-8 font-display text-[26px] text-ink transition-transform hover:-rotate-1 lg:text-[32px]"
                >
                  Inizia il test <span aria-hidden="true">→</span>
                </button>
              </>
            ) : domanda ? (
              <>
                <h2
                  id="test-title"
                  ref={titoloRef}
                  tabIndex={-1}
                  className="font-display text-[12vw] leading-[0.92] outline-none lg:text-[clamp(3.5rem,6vw,6rem)]"
                >
                  {domanda.testo}
                </h2>
                <ul role="list" className="mt-8 grid gap-3 lg:mt-12 lg:grid-cols-2 lg:gap-4">
                  {domanda.risposte.map((r, i) => {
                    const scelta = risposte[domanda.id] === r.id;
                    return (
                      <li key={r.id}>
                        <button
                          type="button"
                          onClick={() => rispondi(r.id)}
                          aria-pressed={scelta}
                          className={`group flex min-h-[76px] w-full items-center justify-between gap-4 px-5 text-left font-display text-[clamp(1.4rem,1rem+1.6vw,2.25rem)] leading-[1] text-ink transition-transform hover:-translate-y-1 lg:min-h-[110px] lg:px-7 ${COLORI[i % COLORI.length]} ${scelta ? "outline outline-4 outline-offset-4 outline-crema" : ""}`}
                        >
                          {r.testo}
                          <span aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-1.5">
                            →
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : consiglio ? (
              <div className={`${FONDO[consiglio.id]} relative p-6 text-ink sm:p-10 lg:p-14`}>
                <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-ink/70">Il pacchetto giusto per te</p>
                <h2
                  id="test-title"
                  ref={titoloRef}
                  tabIndex={-1}
                  className="mt-3 font-display text-[15vw] leading-[0.9] outline-none lg:text-[clamp(4.5rem,8vw,8rem)]"
                >
                  {consiglio.nome}
                </h2>
                <p className="mt-4 flex items-baseline gap-3 font-display leading-none">
                  {consiglio.id === "sito" ? <span className="text-[22px] lg:text-[28px]">A partire da</span> : null}
                  <span className="text-[19vw] lg:text-[clamp(5rem,9vw,9rem)]">{consiglio.prezzo}</span>
                  {consiglio.id === "sito" ? null : <span className="text-[22px] lg:text-[28px]">{consiglio.quando}</span>}
                </p>

                <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:gap-14">
                  <ul role="list" className="grid gap-2 text-[17px] font-semibold lg:text-[19px]">
                    {consiglio.punti.map((x) => (
                      <li key={x} className="flex gap-3">
                        <span aria-hidden="true">✓</span>
                        {x}
                      </li>
                    ))}
                  </ul>
                  <div className="text-[16px] leading-snug lg:text-[18px]">
                    <p className="font-display text-[20px] lg:text-[24px]">Perché</p>
                    <ul role="list" className="mt-2 grid gap-1.5">
                      {consiglio.perche.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                    {consiglio.extra ? <p className="mt-3 font-semibold">{consiglio.extra}</p> : null}
                  </div>
                </div>

                <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
                  <a
                    href="#contatti"
                    onClick={prenota}
                    data-track="click_pacchetto"
                    data-track-posizione={`test-${consiglio.id}`}
                    className="inline-flex min-h-16 items-center justify-center gap-3 whitespace-nowrap bg-ink px-6 font-display text-[20px] text-crema sm:px-8 sm:text-[24px] transition-transform hover:-rotate-1 lg:text-[28px]"
                  >
                    Prenota la call gratuita <span aria-hidden="true">→</span>
                  </a>
                  <a
                    href={`${site.whatsappUrl}?text=${encodeURIComponent(riassunto(risposte, consiglio))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-scelta-contatto
                    data-track="click_cta"
                    data-track-posizione={`test-${consiglio.id}`}
                    className="inline-flex min-h-12 items-center justify-center text-[17px] font-semibold underline decoration-2 underline-offset-[6px]"
                  >
                    Oppure mandalo su WhatsApp
                  </a>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
