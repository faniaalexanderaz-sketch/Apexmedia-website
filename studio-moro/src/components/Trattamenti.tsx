"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { TRATTAMENTI, type Trattamento } from "@data/trattamenti";
import { caricaGsap, movimentoRidotto } from "@/lib/gsap";
import { euroTondo } from "@/lib/rate";
import { useStato } from "./Stato";
import { Calcolo, Calendario, Piu } from "./Icone";

/** Chiede al preventivo di aprirsi su un trattamento. */
export function vaiAlPreventivo(trattamento: string, opzione?: string) {
  window.dispatchEvent(new CustomEvent("preventivo", { detail: { trattamento, opzione } }));
  document.getElementById("preventivo")?.scrollIntoView({ behavior: movimentoRidotto() ? "auto" : "smooth", block: "start" });
}

export const prezzoDa = (t: Trattamento) => (t.da === 0 ? "prima visita gratuita" : `da ${euroTondo(t.da)}`);

export function Trattamenti() {
  const [aperto, setAperto] = useState<string | null>(null);
  const lista = useRef<HTMLUListElement>(null);
  const flip = useRef<unknown>(null);
  const { apriCassetto } = useStato();

  const apri = async (id: string | null) => {
    if (id === aperto) return;
    if (!movimentoRidotto() && lista.current) {
      const { Flip } = await caricaGsap();
      flip.current = Flip.getState(lista.current.querySelectorAll(".tratt, .tratt-pannello"));
    }
    setAperto(id);
  };

  // Flip: la lista si riassesta in modo continuo invece di saltare.
  useLayoutEffect(() => {
    const stato = flip.current;
    if (!stato) return;
    flip.current = null;
    caricaGsap().then(({ Flip, gsap }) => {
      Flip.from(stato as Parameters<typeof Flip.from>[0], { duration: 0.6, ease: "power3.inOut", nested: true, simple: true });
      const p = lista.current?.querySelector(".tratt[data-aperto] .tratt-pannello-dentro");
      if (p) gsap.fromTo(p.children, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, delay: 0.15, ease: "power2.out" });
    });
  }, [aperto]);

  return (
    <section className="sezione trattamenti" id="trattamenti" aria-labelledby="tratt-titolo">
      <div className="gabbia">
        <div className="tratt-intro">
          <h2 id="tratt-titolo" className="t-xl">
            Cosa facciamo, quanto dura, quanto costa
          </h2>
          <p className="lead">Prezzi indicativi &ldquo;da&rdquo;. Tocca una riga per vedere durata, sedute e fasce di prezzo.</p>
        </div>
        <ul className="lista-tratt" ref={lista}>
          {TRATTAMENTI.map((t) => {
            const on = aperto === t.id;
            return (
              <li key={t.id} className="tratt" data-aperto={on ? "" : undefined} data-flip-id={t.id}>
                <h3>
                  <button
                    className="tratt-testa"
                    aria-expanded={on}
                    aria-controls={`pannello-${t.id}`}
                    onClick={() => apri(on ? null : t.id)}
                  >
                    <span className="tratt-nome">{t.nome}</span>
                    <span className="cosa">{t.cosa}</span>
                    <span className="tratt-prezzo">{t.da === 0 ? "visita gratuita" : <><small>da</small>{euroTondo(t.da)}</>}</span>
                    <span className="tratt-segno" aria-hidden>
                      <Piu size={20} />
                    </span>
                  </button>
                </h3>
                {on && (
                  <div className="tratt-pannello" id={`pannello-${t.id}`} data-flip-id={`p-${t.id}`}>
                    <div className="tratt-pannello-dentro">
                      <div className="tratt-scheda">
                        <dl className="scheda">
                          <div>
                            <dt>Durata</dt>
                            <dd>{t.durata}</dd>
                          </div>
                          <div>
                            <dt>Sedute</dt>
                            <dd>{t.sedute}</dd>
                          </div>
                          <div>
                            <dt>Prezzo indicativo</dt>
                            <dd>{prezzoDa(t)}</dd>
                          </div>
                        </dl>
                        <div className="tratt-azioni">
                          <button className="btn btn--contorno btn--piccolo" onClick={() => apriCassetto({ motivo: t.motivo })}>
                            <Calendario size={18} /> Prenota
                          </button>
                          {t.opzioni.some((o) => o.a >= 300) && (
                            <button className="link" onClick={() => vaiAlPreventivo(t.id)}>
                              <Calcolo size={18} /> Calcola le rate
                            </button>
                          )}
                        </div>
                      </div>
                      <ul className="opzioni-prezzo">
                        {t.opzioni.map((o) => (
                          <li key={o.id}>
                            <span>
                              {o.nome}
                              <small>{o.nota}</small>
                            </span>
                            <span className="opz-prezzo">
                              {o.a === 0 ? "gratuita" : `${euroTondo(o.da)} – ${euroTondo(o.a)}`}
                            </span>
                          </li>
                        ))}
                        {t.unita && <li className="piccolo">Prezzi {t.unita}.</li>}
                      </ul>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
