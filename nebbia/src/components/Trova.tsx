"use client";
// "Trova il tuo profumo": quattro domande, una alla volta. Tra una domanda e l'altra la nebbia passa sul testo.
import Image from "next/image";
import { useRef, useState } from "react";
import { calcolaEsito, DOMANDE, PERCHE, type Esito } from "@data/trova";
import { PROFUMI, trovaProfumo } from "@data/profumi";
import { FLACONI } from "@/lib/immagini";
import { gsap, menoMovimento } from "@/lib/movimento";
import { Aggiungi } from "./Aggiungi";
import { Vai } from "./Vai";

export function Trova() {
  const [passo, setPasso] = useState(0);
  const [scelte, setScelte] = useState<Record<string, string>>({});
  const [esito, setEsito] = useState<Esito | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const titolo = useRef<HTMLHeadingElement>(null);

  // passaggio: il blocco sale e sfuma (vapore), il nuovo si posa (nebbia)
  const cambia = (dopo: () => void) => {
    const el = box.current;
    if (!el || menoMovimento()) {
      dopo();
      requestAnimationFrame(() => titolo.current?.focus());
      return;
    }
    gsap.to(el, {
      opacity: 0,
      y: -14,
      duration: 0.4,
      ease: "vapore",
      onComplete: () => {
        dopo();
        requestAnimationFrame(() => {
          gsap.fromTo(el, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.8, ease: "nebbia" });
          titolo.current?.focus({ preventScroll: true });
        });
      },
    });
  };

  const scegli = (domanda: string, risposta: string) => {
    const nuove = { ...scelte, [domanda]: risposta };
    cambia(() => {
      setScelte(nuove);
      if (passo + 1 < DOMANDE.length) setPasso(passo + 1);
      else setEsito(calcolaEsito(nuove, PROFUMI.map((p) => p.slug)));
    });
  };

  const ricomincia = () =>
    cambia(() => {
      setScelte({});
      setEsito(null);
      setPasso(0);
    });

  const d = DOMANDE[passo];
  const p = esito ? trovaProfumo(esito.slug) : null;

  return (
    <div className="trova">
      <div ref={box} aria-live="polite">
        {!esito ? (
          <>
            <div className="trova__passo">
              <span>
                Domanda {passo + 1} di {DOMANDE.length}
              </span>
              {passo > 0 && (
                <button type="button" className="collegamento" onClick={() => cambia(() => setPasso(passo - 1))}>
                  ← indietro
                </button>
              )}
            </div>
            <div className="trova__barra" aria-hidden>
              {DOMANDE.map((x, i) => (
                <i key={x.id} className={i <= passo ? "fatto" : ""} />
              ))}
            </div>
            <h3 className="trova__domanda" ref={titolo} tabIndex={-1}>
              {d.titolo}
            </h3>
            <p className="trova__aiuto">{d.aiuto}</p>
            <ul className="scelte">
              {d.risposte.map((r) => (
                <li key={r.id}>
                  <button type="button" onClick={() => scegli(d.id, r.id)} aria-pressed={scelte[d.id] === r.id}>
                    <span>{r.testo}</span>
                    <span aria-hidden>→</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          p && (
            <div className="esito">
              <p className="occhiello">Il tuo profumo</p>
              <Image src={FLACONI[p.slug]} alt="" className="esito__flacone" sizes="160px" id="flacone-esito" />
              <h3 className="titolo-l" ref={titolo} tabIndex={-1} style={{ marginBottom: "0.6rem" }}>
                {p.nome}
              </h3>
              <p className="capitolo__luogo" style={{ marginTop: 0 }}>
                {p.luogo}
              </p>
              <p className="esito__perche">
                Perché {esito!.motivi.slice(0, -1).join(", ")} e {esito!.motivi.at(-1)}. {PERCHE[p.slug]}
              </p>
              <div className="azioni">
                <Aggiungi slug={p.slug} formato="2" sorgente="flacone-esito" className="tasto tasto--vuoto">
                  Provalo: campioncino 6 €
                </Aggiungi>
                <Aggiungi slug={p.slug} formato="50" sorgente="flacone-esito">
                  Aggiungi 50 ml · 95 €
                </Aggiungi>
              </div>
              <div className="azioni" style={{ marginTop: "1.2rem" }}>
                <Vai href={`/profumi/${p.slug}`} className="collegamento">
                  Leggi la scheda
                </Vai>
                <button type="button" className="collegamento" onClick={ricomincia}>
                  Rifai le domande
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
