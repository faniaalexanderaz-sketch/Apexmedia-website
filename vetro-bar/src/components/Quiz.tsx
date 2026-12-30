"use client";

import { useRef, useState } from "react";
import { MENU } from "@data/menu";
import { DOMANDE } from "@data/quiz";
import { TESTI } from "@data/testi";
import { aCaso } from "@/lib/prenota";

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

/** "Cosa bevo stasera?": tre domande, due risposte l'una, alla fine un cocktail del listino. */
export function Quiz() {
  const [risposte, setRisposte] = useState<number[]>([]);
  const [saltato, setSaltato] = useState<string | null>(null);
  const titolo = useRef<HTMLHeadingElement>(null);
  const passo = risposte.length;
  const finito = passo === DOMANDE.length || saltato !== null;
  const drink = saltato ? COCKTAIL.find((c) => c.id === saltato)! : finito ? vincitore(risposte) : null;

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
    <div className="quiz" role="group" aria-labelledby="quiz-titolo">
      <h3 id="quiz-titolo" className="quiz-titolo">{TESTI.quiz.titolo.notte}</h3>
      <div className="quiz-area" aria-live="polite">
        {!finito ? (
          <>
            <p className="quiz-passo">Domanda {passo + 1} di {DOMANDE.length}</p>
            <h4 className="quiz-domanda" ref={titolo} tabIndex={-1}>{DOMANDE[passo].domanda}</h4>
            <div className="quiz-risposte">
              {DOMANDE[passo].risposte.map((r, i) => (
                <button key={r.testo} type="button" className="quiz-risposta" onClick={() => rispondi(i)}>
                  {r.testo}
                </button>
              ))}
            </div>
            <button type="button" className="link link-tasto" onClick={salta}>
              Salta, scegli tu per me
            </button>
          </>
        ) : (
          <>
            <p className="quiz-passo">{saltato ? "Hai lasciato fare a noi" : "Il bancone ha deciso"}</p>
            <h4 className="quiz-domanda" ref={titolo} tabIndex={-1}>
              {drink!.nome} <span className="quiz-prezzo">{drink!.prezzo} €</span>
            </h4>
            {drink!.nota && <p className="quiz-nota">{drink!.nota}</p>}
            <p className="quiz-chiusa">Dillo al bancone così com&apos;è: «quello del quiz». Capiscono.</p>
            <button type="button" className="link link-tasto" onClick={ricomincia}>
              Rifai il quiz
            </button>
          </>
        )}
      </div>
    </div>
  );
}
