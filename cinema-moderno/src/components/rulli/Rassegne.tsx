"use client";
import { useRef, useState } from "react";
import gsap from "gsap";
import { RASSEGNE } from "@data/rassegne";
import { filmDa } from "@data/film";
import Locandina from "../Locandina";
import { scuoti } from "../Proiettore";

export default function Rassegne() {
  const [scelta, setScelta] = useState(0);
  const [film, setFilm] = useState(0);
  const posterRef = useRef<HTMLDivElement>(null);
  const r = RASSEGNE[scelta];

  const cambia = (i: number, j = 0) => {
    if (i === scelta && j === film) return;
    scuoti(1); // stacco netto, come un salto di montaggio
    if (posterRef.current && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      gsap.fromTo(posterRef.current, { opacity: 0.2, x: 6 }, { opacity: 1, x: 0, duration: 0.45, ease: "steps(4)" });
    setScelta(i);
    setFilm(j);
  };

  return (
    <div className="rullo-dentro rassegne">
      <div className="rassegne-elenco">
        <p className="etichetta" data-entra>
          Rassegne · inverno 2026/27
        </p>
        <ul role="tablist" aria-label="Rassegne">
          {RASSEGNE.map((x, i) => (
            <li key={x.id} data-entra>
              <button role="tab" aria-selected={i === scelta} className={`rassegna-nome${i === scelta ? " su" : ""}`} onMouseEnter={() => cambia(i)} onFocus={() => cambia(i)} onClick={() => cambia(i)}>
                <span className="numero">{String(i + 1).padStart(2, "0")}</span>
                {x.titolo}
              </button>
            </li>
          ))}
        </ul>
        <div className="rassegna-scheda" role="tabpanel" key={r.id}>
          <p className="etichetta">
            {r.quando} · {r.periodo}
          </p>
          <p className="testo">{r.testo}</p>
          <ol className="rassegna-film">
            {r.film.map((id, j) => {
              const f = filmDa(id);
              return (
                <li key={id}>
                  <button className={j === film ? "su" : ""} onClick={() => cambia(scelta, j)} onMouseEnter={() => cambia(scelta, j)}>
                    <span>{f.titolo}</span>
                    <span>
                      {f.regia} · {f.anno}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <div className="rassegne-poster" ref={posterRef} data-entra>
        <Locandina film={filmDa(r.film[film])} sizes="(max-width: 760px) 60vw, 28vw" />
      </div>
    </div>
  );
}
