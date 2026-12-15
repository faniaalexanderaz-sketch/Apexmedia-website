"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { LAVORI, PRIMA_DOPO, STILI, type Stile } from "@data/lavori";
import { caricaGsap, movimentoRidotto } from "@/lib/gsap";
import { Freccia, Titolo } from "./Grafica";
import { useStato } from "./Stato";

/** Slider prima/dopo: si trascina ovunque sulla foto (dito o mouse), con un filo d'inerzia. */
function PrimaDopo() {
  const [scelta, setScelta] = useState(0);
  const coppia = PRIMA_DOPO[scelta];
  const box = useRef<HTMLDivElement>(null);
  const fuori = useRef<HTMLDivElement>(null);
  const dentro = useRef<HTMLDivElement>(null);
  const maniglia = useRef<HTMLDivElement>(null);
  const valore = useRef({ p: 50 });
  const [p, setP] = useState(50); // solo per aria-valuenow, arrotondato
  const vai = useRef<((v: number) => void) | null>(null);
  const trascino = useRef(false);

  // Solo transform: la "prima" è una finestra che scorre, con la foto che scorre al contrario.
  const disegna = useCallback(() => {
    const v = valore.current.p;
    if (fuori.current) fuori.current.style.transform = `translate3d(${v - 100}%,0,0)`;
    if (dentro.current) dentro.current.style.transform = `translate3d(${100 - v}%,0,0)`;
    if (maniglia.current) maniglia.current.style.transform = `translate3d(${v}%,0,0)`;
  }, []);

  const imposta = useCallback(
    (v: number, subito = false) => {
      const c = Math.max(0, Math.min(100, v));
      setP(Math.round(c));
      if (vai.current && !subito && !movimentoRidotto()) vai.current(c);
      else {
        valore.current.p = c;
        disegna();
      }
    },
    [disegna],
  );

  useEffect(() => {
    disegna();
    let vivo = true;
    caricaGsap().then(({ gsap, ScrollTrigger }) => {
      if (!vivo) return;
      vai.current = gsap.quickTo(valore.current, "p", { duration: 0.35, ease: "power3.out", onUpdate: disegna });
      // La prima volta che lo vedi, la maniglia fa vedere che si muove.
      if (!movimentoRidotto() && box.current) {
        ScrollTrigger.create({
          trigger: box.current,
          start: "top 70%",
          once: true,
          onEnter: () => {
            if (trascino.current) return;
            gsap.timeline({ onUpdate: disegna })
              .to(valore.current, { p: 28, duration: 0.6, ease: "power2.inOut" })
              .to(valore.current, { p: 66, duration: 0.7, ease: "power2.inOut" })
              .to(valore.current, { p: 50, duration: 0.5, ease: "power2.out", onComplete: () => setP(50) });
          },
        });
      }
    });
    return () => {
      vivo = false;
    };
  }, [disegna]);

  const daPuntatore = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    imposta(((e.clientX - r.left) / r.width) * 100);
  };

  return (
    <div className="pd-blocco">
      <div
        className="pd"
        ref={box}
        onPointerDown={(e) => {
          trascino.current = true;
          box.current?.setPointerCapture(e.pointerId);
          daPuntatore(e);
        }}
        onPointerMove={(e) => trascino.current && box.current?.hasPointerCapture(e.pointerId) && daPuntatore(e)}
        onPointerUp={() => (trascino.current = false)}
        onPointerCancel={() => (trascino.current = false)}
      >
        <Image key={coppia.dopo} className="pd-img" src={coppia.dopo} alt={`Dopo: ${coppia.alt}`} fill sizes="(max-width: 899px) 92vw, 560px" quality={70} draggable={false} />
        <div className="pd-prima" ref={fuori}>
          <div className="pd-prima-dentro" ref={dentro}>
            <Image key={coppia.prima} className="pd-img" src={coppia.prima} alt={`Prima: ${coppia.alt}`} fill sizes="(max-width: 899px) 92vw, 560px" quality={70} draggable={false} />
          </div>
        </div>
        <span className="pd-etichetta pd-etichetta-prima" aria-hidden="true">
          Prima
        </span>
        <span className="pd-etichetta pd-etichetta-dopo" aria-hidden="true">
          Dopo
        </span>
        <div className="pd-maniglia" ref={maniglia}>
          <div
            className="pd-pomello"
            role="slider"
            tabIndex={0}
            aria-label="Confronta prima e dopo"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={p}
            aria-valuetext={`${p}% prima`}
            onKeyDown={(e) => {
              const passi: Record<string, number> = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -20, PageUp: 20 };
              if (e.key in passi) imposta(valore.current.p + passi[e.key]);
              else if (e.key === "Home") imposta(0);
              else if (e.key === "End") imposta(100);
              else return;
              e.preventDefault();
            }}
          >
            <svg viewBox="0 0 40 20" width="34" height="17" aria-hidden="true" focusable="false">
              <path d="M13 3 4 10l9 7M27 3l9 7-9 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>

      <div className="pd-lato">
        <p className="pd-istruzioni">Trascina la maniglia sulla foto. Con la tastiera: frecce sinistra e destra.</p>
        <ul className="pd-scelte" aria-label="Scegli il lavoro da confrontare">
          {PRIMA_DOPO.map((c, i) => (
            <li key={c.id}>
              <button
                type="button"
                className="pd-scelta"
                aria-pressed={i === scelta}
                onClick={() => {
                  setScelta(i);
                  imposta(50, true);
                }}
              >
                <span className="pd-miniatura foto">
                  <Image src={c.dopo} alt="" fill sizes="64px" quality={60} />
                </span>
                <span>
                  <strong>{c.titolo}</strong>
                  <span>{c.nota}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Griglia() {
  const { apri } = useStato();
  const [filtro, setFiltro] = useState<Stile | "tutti">("tutti");
  const griglia = useRef<HTMLUListElement>(null);
  const visibili = LAVORI.filter((l) => filtro === "tutti" || l.stile === filtro);

  const cambia = (f: Stile | "tutti") => {
    if (f === filtro) return;
    const el = griglia.current;
    if (!el || movimentoRidotto()) return setFiltro(f);
    caricaGsap().then(({ gsap, Flip }) => {
      const stato = Flip.getState(el.querySelectorAll(".lavoro"));
      setFiltro(f);
      requestAnimationFrame(() =>
        Flip.from(stato, {
          duration: 0.6,
          ease: "power3.inOut",
          absolute: true,
          scale: true,
          onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.5, delay: 0.1 }),
          onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.3 }),
        }),
      );
    });
  };

  return (
    <div className="griglia-blocco">
      <div className="filtri" role="group" aria-label="Filtra per stile">
        {STILI.map((s) => (
          <button key={s.id} type="button" className="filtro" aria-pressed={filtro === s.id} onClick={() => cambia(s.id)}>
            {s.nome}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {visibili.length} lavori mostrati
      </p>
      <ul className="griglia" ref={griglia}>
        {LAVORI.map((l) => {
          const si = filtro === "tutti" || l.stile === filtro;
          return (
            <li key={l.foto} className={`lavoro lavoro-${l.forma}`} hidden={!si} data-flip-id={l.foto}>
              <figure>
                <span className="lavoro-foto foto">
                  <Image src={l.foto} alt={l.alt} fill sizes="(max-width: 899px) 46vw, 25vw" quality={60} />
                </span>
                <figcaption>{l.titolo}</figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
      <div className="griglia-cta">
        <p>Ti piace uno di questi? Porta lo screenshot, lo rifacciamo su di te.</p>
        <button type="button" className="btn btn-verde" onClick={() => apri()}>
          Prenota il tuo taglio <Freccia />
        </button>
      </div>
    </div>
  );
}

export function Lavori() {
  return (
    <section className="lavori sezione" id="lavori" aria-labelledby="lavori-titolo">
      <div className="lavori-testa">
        <p className="occhiello">I lavori</p>
        <Titolo id="lavori-titolo" righe={["Prima e dopo.", "Giudica tu."]} />
      </div>
      <PrimaDopo />
      <h3 className="lavori-sottotitolo">Dalla poltrona, questo mese</h3>
      <Griglia />
    </section>
  );
}
