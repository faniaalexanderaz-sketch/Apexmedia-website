"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import gsap from "gsap";
import { MATERIE } from "@data/materie";
import { avvocato } from "@data/avvocati";
import { Freccia } from "./Freccia";

const LETTERE = "abcde";

/** Art. 2: ogni materia è un comma che si apre (altezza animata) con domande vere e risposte brevi. */
export function Materie() {
  const [aperte, setAperte] = useState<string[]>([]);
  const corpi = useRef<Record<string, HTMLDivElement | null>>({});

  function alterna(id: string) {
    const el = corpi.current[id];
    const apri = !aperte.includes(id);
    const anima = document.documentElement.classList.contains("anima");
    if (!el || !anima) {
      setAperte((a) => (apri ? [...a, id] : a.filter((x) => x !== id)));
      return;
    }
    if (apri) {
      setAperte((a) => [...a, id]);
      requestAnimationFrame(() => {
        gsap.fromTo(el, { height: 0 }, { height: "auto", duration: 0.7, ease: "power3.inOut" });
        gsap.fromTo(el.querySelectorAll(".domanda, .materia__breve, .materia__referente"), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, delay: 0.2, ease: "power2.out" });
        gsap.fromTo(el.querySelectorAll(".nota"), { opacity: 0, x: 14 }, { opacity: 1, x: 0, duration: 0.6, delay: 0.35, ease: "power2.out" });
      });
    } else {
      gsap.to(el, {
        height: 0,
        duration: 0.5,
        ease: "power3.inOut",
        onComplete: () => {
          setAperte((a) => a.filter((x) => x !== id));
          gsap.set(el, { clearProps: "height" });
        },
      });
    }
  }

  return (
    <ol className="materie">
      {MATERIE.map((m, i) => {
        const aperta = aperte.includes(m.id);
        const av = avvocato(m.avvocato);
        return (
          <li className="materia" key={m.id} id={`materia-${m.id}`}>
            <h3 style={{ display: "contents", fontWeight: "inherit", fontSize: "inherit" }}>
              <button className="materia__bottone" aria-expanded={aperta} aria-controls={`corpo-${m.id}`} onClick={() => alterna(m.id)}>
                <span className="materia__lettera">{LETTERE[i]})</span>
                <span className="materia__titolo">{m.titolo}</span>
                <span className="materia__segno">
                  <span className="testo">{aperta ? "Chiudi" : `${m.domande.length} domande`}</span>
                  <span className="materia__croce" aria-hidden="true" />
                </span>
              </button>
            </h3>
            <div className="materia__corpo" id={`corpo-${m.id}`} hidden={!aperta} ref={(el) => void (corpi.current[m.id] = el)}>
              <div className="materia__interno">
                <p className="materia__breve comma__testo">{m.breve}</p>
                <p className="nota materia__nota">
                  <span className="nota__n">§</span>
                  {m.nota}
                </p>
                <ul className="domande">
                  {m.domande.map((q) => (
                    <li className="domanda" key={q.d}>
                      <p className="domanda__d">{q.d}</p>
                      <p className="domanda__r">{q.r}</p>
                    </li>
                  ))}
                </ul>
                <div className="materia__referente">
                  <span>
                    Referente: {av.titolo} {av.nome}
                  </span>
                  <Link className="azione" href={`/prima-consulenza?avvocato=${av.id}`}>
                    Prenota con {av.genere === "f" ? "l'avvocata" : "l'avvocato"} {av.nome.split(" ")[1]} <Freccia />
                  </Link>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
