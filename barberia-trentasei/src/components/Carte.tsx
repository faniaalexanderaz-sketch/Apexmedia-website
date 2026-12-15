"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BARBIERI, type Barbiere } from "@data/barbieri";
import { caricaGsap, movimentoRidotto } from "@/lib/gsap";
import { Freccia, Titolo } from "./Grafica";
import { useDisponibilita, useStato } from "./Stato";

const ANNO = 2026;

function Carta({ b, posto, indice }: { b: Barbiere; posto: string | null | undefined; indice: number }) {
  const { apri } = useStato();
  const [girata, setGirata] = useState(false);
  const dentro = useRef<HTMLDivElement>(null);
  const prima = useRef(true);
  const retroTitolo = useRef<HTMLParagraphElement>(null);
  const giraBottone = useRef<HTMLButtonElement>(null);
  const daTastiera = useRef(false);

  // La carta si gira in 3D (GSAP). Con "riduci movimento" cambia faccia in dissolvenza.
  useEffect(() => {
    if (prima.current) {
      prima.current = false;
      return;
    }
    const el = dentro.current;
    if (!el) return;
    const fuoco = () => {
      if (!daTastiera.current) return;
      daTastiera.current = false;
      if (girata) retroTitolo.current?.focus();
      else giraBottone.current?.focus();
    };
    caricaGsap().then(({ gsap }) => {
      if (movimentoRidotto()) {
        gsap.fromTo(el, { opacity: 0.2 }, { opacity: 1, duration: 0.25 });
        gsap.set(el, { rotationY: girata ? 180 : 0 });
        fuoco();
        return;
      }
      gsap.to(el, { rotationY: girata ? 180 : 0, duration: 0.8, ease: "power3.inOut", overwrite: "auto", onComplete: fuoco });
      gsap.fromTo(el, { scale: 1 }, { scale: 1.04, duration: 0.4, ease: "sine.out", yoyo: true, repeat: 1, overwrite: false });
    });
  }, [girata]);

  const conPuntatore = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const anni = ANNO - b.dal;

  return (
    <article
      className={`carta carta-${b.colore} carta-${indice}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && conPuntatore() && setGirata(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && conPuntatore() && setGirata(false)}
      onClick={(e) => {
        // Sul telefono si tocca la carta (fuori dai bottoni) per girarla.
        if (conPuntatore()) return;
        if ((e.target as HTMLElement).closest("button, a")) return;
        setGirata((g) => !g);
      }}
      aria-labelledby={`carta-${b.id}`}
    >
      <div className="carta-dentro" ref={dentro}>
        <div className="faccia fronte" inert={girata}>
          <div className="carta-testa">
            <span>{b.numero}</span>
            <span>in bottega dal {b.dal}</span>
          </div>
          <div className="carta-foto foto">
            <Image src={b.foto} alt={b.altFoto} fill sizes="(max-width: 899px) 80vw, 380px" quality={70} />
          </div>
          <h3 className="carta-nome" id={`carta-${b.id}`}>
            {b.nome}
          </h3>
          <p className="carta-spec">{b.specialita}</p>
          <dl className="carta-dati">
            <div>
              <dt>Anni di mestiere</dt>
              <dd>{anni}</dd>
            </div>
            <div>
              <dt>Mano</dt>
              <dd>{b.mano}</dd>
            </div>
            <div>
              <dt>Non lascia mai</dt>
              <dd>{b.attrezzo}</dd>
            </div>
          </dl>
          <blockquote className="carta-frase">«{b.frase}»</blockquote>
          <p className="carta-posto">
            Prossimo posto libero: <strong>{posto === undefined ? "…" : posto ?? "tra due settimane"}</strong>
          </p>
          <button
            type="button"
            ref={giraBottone}
            className="carta-gira"
            onClick={() => {
              daTastiera.current = true;
              setGirata(true);
            }}
          >
            Vedi i suoi tagli <span aria-hidden="true">↻</span>
          </button>
        </div>

        <div className="faccia retro" inert={!girata}>
          <p className="retro-titolo" tabIndex={-1} ref={retroTitolo}>
            I quattro tagli che {b.nome} fa meglio
          </p>
          <ul className="retro-tagli">
            {b.tagli.map((t) => (
              <li key={t.nome}>
                <span className="retro-foto foto">
                  <Image src={t.foto} alt="" fill sizes="160px" quality={60} />
                </span>
                <span>{t.nome}</span>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn-mattone btn-pieno" onClick={() => apri({ barbiere: b.id })}>
            Prenota con {b.nome} <Freccia />
          </button>
          <button
            type="button"
            className="carta-gira"
            onClick={() => {
              daTastiera.current = true;
              setGirata(false);
            }}
          >
            Torna alla carta <span aria-hidden="true">↺</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function Carte() {
  const { perBarbiere } = useDisponibilita();
  const { ora } = useStato();
  return (
    <section className="barbieri sezione" id="barbieri" aria-labelledby="barbieri-titolo">
      <div className="barbieri-testa">
        <p className="occhiello">I barbieri</p>
        <Titolo id="barbieri-titolo" righe={["Scegli", "chi ti taglia."]} />
        <p className="barbieri-intro">
          Due mani diverse, due agende diverse. Passa sopra una carta, o toccala, per vedere cosa fa meglio. Poi prenoti direttamente con lui.
        </p>
      </div>
      <div className="carte">
        {BARBIERI.map((b, i) => (
          <Carta key={b.id} b={b} indice={i} posto={ora ? perBarbiere[b.id] : undefined} />
        ))}
      </div>
    </section>
  );
}
