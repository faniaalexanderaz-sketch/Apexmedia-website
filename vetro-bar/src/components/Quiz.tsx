"use client";

import { useRef, useState } from "react";
import { MENU } from "@data/menu";
import { COLORI, DOMANDE } from "@data/quiz";
import { TESTI } from "@data/testi";
import { aCaso } from "@/lib/prenota";
import { D } from "./Doppio";

const COCKTAIL = MENU.find((m) => m.id === "cocktail")!.voci;

function vincitore(risposte: number[]) {
  const punti: Record<string, number> = {};
  risposte.forEach((r, i) => {
    for (const [k, v] of Object.entries(DOMANDE[i].risposte[r].punti)) punti[k] = (punti[k] ?? 0) + v;
  });
  const ordinati = Object.entries(punti).sort((a, b) => b[1] - a[1]);
  const id = ordinati[0]?.[0] ?? "crepa";
  return COCKTAIL.find((c) => c.id === id) ?? COCKTAIL[0];
}

export function Quiz() {
  const [risposte, setRisposte] = useState<number[]>([]);
  const [saltato, setSaltato] = useState<string | null>(null);
  const titolo = useRef<HTMLHeadingElement>(null);
  const passo = risposte.length;
  const finito = passo === DOMANDE.length || saltato !== null;
  const drink = saltato ? COCKTAIL.find((c) => c.id === saltato)! : finito ? vincitore(risposte) : null;
  const colore = drink?.id ? COLORI[drink.id] ?? "#C6FF3D" : "transparent";

  const rispondi = (i: number) => {
    setRisposte((r) => [...r, i]);
    requestAnimationFrame(() => titolo.current?.focus());
  };
  const salta = () => {
    const firme = COCKTAIL.filter((c) => c.firma);
    setSaltato(aCaso(firme).id!);
    requestAnimationFrame(() => titolo.current?.focus());
  };
  const ricomincia = () => {
    setRisposte([]);
    setSaltato(null);
    requestAnimationFrame(() => titolo.current?.focus());
  };

  return (
    <section className="quiz" aria-labelledby="quiz-titolo">
      <div className="quiz-testo">
        <h2 id="quiz-titolo" className="titolo quiz-titolo"><D v={TESTI.quiz.titolo} /></h2>
        <div className="quiz-area" aria-live="polite">
          {!finito ? (
            <>
              <p className="quiz-passo">Domanda {passo + 1} di {DOMANDE.length}</p>
              <h3 className="quiz-domanda titolo" ref={titolo} tabIndex={-1}>{DOMANDE[passo].domanda}</h3>
              <div className="quiz-risposte">
                {DOMANDE[passo].risposte.map((r, i) => (
                  <button key={r.testo} type="button" className="quiz-risposta" onClick={() => rispondi(i)}>
                    {r.testo}
                  </button>
                ))}
              </div>
              <button type="button" className="link-sottile" onClick={salta}>
                Salta, scegli tu per me
              </button>
            </>
          ) : (
            <>
              <p className="quiz-passo">{saltato ? "Hai lasciato fare a noi" : "Il bancone ha deciso"}</p>
              <h3 className="quiz-domanda titolo" ref={titolo} tabIndex={-1}>
                {drink!.nome} <span className="quiz-prezzo">{drink!.prezzo} €</span>
              </h3>
              {drink!.nota && <p className="quiz-nota">{drink!.nota}</p>}
              <p className="quiz-chiusa">Dillo al bancone così com&apos;è: «quello del quiz». Capiscono.</p>
              <button type="button" className="link-sottile" onClick={ricomincia}>
                Rifai il quiz
              </button>
            </>
          )}
        </div>
      </div>
      <div className={`quiz-bicchiere${finito ? " pieno" : ""}`} aria-hidden="true" style={{ "--drink": colore } as React.CSSProperties}>
        <svg viewBox="0 0 200 260">
          <defs>
            <clipPath id="coppa">
              <path d="M30 40 L170 40 L110 130 L90 130 Z" />
            </clipPath>
          </defs>
          <g clipPath="url(#coppa)">
            <rect className="quiz-liquido" x="20" y="40" width="160" height="95" />
            <rect className="quiz-onda" x="20" y="40" width="160" height="6" />
          </g>
          <path className="quiz-vetro" d="M30 40 L170 40 L110 130 L90 130 Z M100 130 V222 M64 224 H136" />
          <path className="quiz-riflesso" d="M48 50 L84 104" />
          <circle className="quiz-oliva" cx="128" cy="70" r="7" />
          <path className="quiz-stecco" d="M150 24 L118 82" />
          <g className="quiz-progresso">
            {DOMANDE.map((_, i) => (
              <rect key={i} x={70 + i * 22} y="246" width="16" height="4" rx="2" className={i < passo || finito ? "fatto" : ""} />
            ))}
          </g>
        </svg>
      </div>
    </section>
  );
}
