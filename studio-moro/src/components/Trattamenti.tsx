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
  const [aperto, setAperto] = useState<string | null>("igiene");
  const lista = useRef<HTMLUListElement>(null);
  const flip = useRef<unknown>(null);
  const intento = useRef<ReturnType<typeof setTimeout> | null>(null);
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

  const sopra = (id: string) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (intento.current) clearTimeout(intento.current);
    intento.current = setTimeout(() => apri(id), 220);
  };
  const via = () => intento.current && clearTimeout(intento.current);

  return (
    <section className="sezione" id="trattamenti" aria-labelledby="tratt-titolo">
      <div className="gabbia">
        <div style={{ display: "grid", gap: "1.25rem", maxWidth: "44rem", marginBottom: "var(--sp-5)" }}>
          <p className="occhiello">Trattamenti</p>
          <h2 id="tratt-titolo" className="t-xl" data-split style={{ color: "var(--color-bosco)" }}>
            Cosa facciamo, quanto dura, quanto costa.
          </h2>
          <p className="lead">Prezzi indicativi &ldquo;da&rdquo;: il preventivo definitivo lo scriviamo dopo la visita, e prima di iniziare.</p>
        </div>
        <ul className="lista-tratt" ref={lista} onMouseLeave={via}>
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
                    onMouseEnter={() => sopra(t.id)}
                    onFocus={(e) => e.currentTarget.matches(":focus-visible") && apri(t.id)}
                  >
                    <span className="t-l">{t.nome}</span>
                    <span className="cosa morbido">{t.cosa}</span>
                    <span className="tratt-prezzo num">{t.da === 0 ? "visita gratuita" : <><small>da</small>{euroTondo(t.da)}</>}</span>
                    <span className="tratt-segno" aria-hidden>
                      <Piu size={20} />
                    </span>
                  </button>
                </h3>
                {on && (
                  <div className="tratt-pannello" id={`pannello-${t.id}`} data-flip-id={`p-${t.id}`}>
                    <div className="tratt-pannello-dentro">
                      <div style={{ display: "grid", gap: "1rem", alignContent: "start" }}>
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
                            <dd className="num">{prezzoDa(t)}</dd>
                          </div>
                        </dl>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem 1.25rem", alignItems: "center" }}>
                          <button className="btn btn--piccolo" onClick={() => apriCassetto({ motivo: t.motivo })}>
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
                            <span className="num" style={{ whiteSpace: "nowrap" }}>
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
