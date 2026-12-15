"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { LAVORI, PRIMA_DOPO } from "@data/lavori";
import { Lettere, Occhiello } from "./Lettere";

/** Lavori: su schermo largo la fila scorre di lato mentre scendi (pin), sul telefono si sfoglia col dito. */
export function Lavori() {
  return (
    <section className="lavori" id="lavori" aria-labelledby="titolo-lavori">
      <div className="lavori-pin" data-orizzontale="">
        <div className="lavori-testa">
          <Occhiello n="04">Lavori</Occhiello>
          <h2 id="titolo-lavori" className="titolo-enorme" data-lettere="">
            <Lettere testo="Visti da dietro." />
          </h2>
          <p className="mono lavori-aiuto">
            <span className="solo-largo">Continua a scorrere →</span>
            <span className="solo-stretto">Scorri col dito →</span>
          </p>
        </div>
        <div className="lavori-finestra" data-finestra="" tabIndex={0} role="region" aria-label="Lavori, scorrevoli di lato">
        <ul className="lavori-fila" data-fila="">
          {LAVORI.map((l, i) => (
            <li key={l.foto} className={`lavoro ${l.forma}`}>
              <figure>
                <div className="lavoro-foto">
                  <Image src={l.foto} alt={l.alt} fill sizes={l.forma === "largo" ? "(max-width: 760px) 86vw, 52vw" : "(max-width: 760px) 70vw, 28vw"} quality={65} />
                </div>
                <figcaption className="mono">
                  <span className="tab">{String(i + 1).padStart(2, "0")}</span>
                  <span>{l.titolo}</span>
                  <span>{l.chi}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        </div>
      </div>

      <div className="primadopo">
        <div className="primadopo-testa">
          <h3 className="titolo-medio" data-lettere="">
            <Lettere testo="Prima / dopo" />
          </h3>
          <p className="mono primadopo-nota">Trascina la linea. Foto di esempio: qui vanno quelle vere della bottega.</p>
        </div>
        <div className="primadopo-coppie">
          {PRIMA_DOPO.map((c) => (
            <Confronto key={c.id} {...c} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Confronto(c: (typeof PRIMA_DOPO)[number]) {
  const [v, setV] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const trascina = useRef(false);

  const da = (x: number) => {
    const r = box.current!.getBoundingClientRect();
    setV(Math.round(Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100))));
  };

  return (
    <figure className="confronto">
      <div
        ref={box}
        className="confronto-box"
        style={{ "--v": v } as React.CSSProperties}
        onPointerDown={(e) => {
          trascina.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          da(e.clientX);
        }}
        onPointerMove={(e) => trascina.current && da(e.clientX)}
        onPointerUp={() => (trascina.current = false)}
        onPointerCancel={() => (trascina.current = false)}
      >
        <Image src={c.dopo} alt={`Dopo: ${c.alt}`} fill sizes="(max-width: 760px) 90vw, 44vw" quality={65} draggable={false} />
        {/* La foto "prima" sta in una finestra che si sposta: solo transform, niente clip animato. */}
        <div className="confronto-finestra">
          <div className="confronto-dentro">
            <Image src={c.prima} alt={`Prima: ${c.alt}`} fill sizes="(max-width: 760px) 90vw, 44vw" quality={65} draggable={false} />
          </div>
        </div>
        <span className="confronto-etichetta prima mono">Prima</span>
        <span className="confronto-etichetta dopo mono">Dopo</span>
        <div
          className="confronto-linea"
          role="slider"
          tabIndex={0}
          aria-label={`Confronto prima e dopo: ${c.titolo}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={v}
          aria-valuetext={`${v}% prima`}
          onKeyDown={(e) => {
            const passi: Record<string, number> = { ArrowLeft: -5, ArrowRight: 5, ArrowDown: -5, ArrowUp: 5, PageDown: -20, PageUp: 20 };
            if (e.key in passi) setV((x) => Math.max(0, Math.min(100, x + passi[e.key])));
            else if (e.key === "Home") setV(0);
            else if (e.key === "End") setV(100);
            else return;
            e.preventDefault();
          }}
        >
          <span aria-hidden="true">◂ ▸</span>
        </div>
      </div>
      <figcaption>
        <strong>{c.titolo}</strong>
        <span className="mono">{c.nota}</span>
      </figcaption>
    </figure>
  );
}
