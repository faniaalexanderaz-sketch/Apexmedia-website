"use client";

import { useEffect, useRef, useState } from "react";
import { quandoVicino } from "@/lib/vicino";
import Titolo from "../Titolo";
import { BottonePrenota } from "../Prenota";
import { Calendario, Cantiere } from "../effetti/Cantiere";
import { CANTIERE, PASSI } from "@/lib/offerta";

const GIORNI_PER_FASE = [1, 3, 5, 7];

/**
 * Come funziona. Computer: sezione bloccata (ScrollTrigger pin + scrub), il sito si costruisce in 4 fasi
 * e il calendario si colora mentre scorri. Telefono: schede da sfogliare col dito.
 */
export default function ComeFunziona() {
  const blocco = useRef<HTMLDivElement>(null);
  const scorri = useRef<HTMLOListElement>(null);
  const [fase, setFase] = useState(0);
  const [giorni, setGiorni] = useState(1);
  const [faseMob, setFaseMob] = useState(0);

  // Computer: pin + scrub (GSAP caricato dopo il primo disegno)
  useEffect(() => {
    let annulla = () => {};
    let fermo = false;
    // GSAP solo quando la sezione si avvicina: la pagina parte più leggera
    const stacca = blocco.current ? quandoVicino(blocco.current, async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (fermo || !blocco.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const st = ScrollTrigger.create({
          trigger: blocco.current,
          start: "top top",
          end: () => `+=${window.innerHeight * 2.2}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          onUpdate: (s) => {
            const p = s.progress;
            setFase(Math.min(3, Math.floor(p * 4)));
            setGiorni(Math.max(1, Math.min(7, Math.ceil(p * 7.2))));
          },
        });
        return () => st.kill();
      });
      mm.add("(min-width: 768px) and (prefers-reduced-motion: reduce)", () => {
        setFase(3);
        setGiorni(7);
      });
      annulla = () => mm.revert();
    }) : () => {};
    return () => {
      fermo = true;
      stacca();
      annulla();
    };
  }, []);

  // Telefono: la scheda al centro decide la fase del calendario
  function scorrendo() {
    const s = scorri.current;
    if (!s) return;
    const i = Math.round(s.scrollLeft / (s.scrollWidth / PASSI.length));
    setFaseMob(Math.max(0, Math.min(PASSI.length - 1, i)));
  }

  const intestazione = (id?: string) => (
    <>
      <p className="etichetta sinistra">Come funziona</p>
      <Titolo
        id={id}
        righe={[{ t: "Quattro passi." }, { t: "Zero pensieri.", rosso: "Zero pensieri.", larga: true }]}
        className="mt-5 text-[clamp(44px,11vw,104px)] md:text-[clamp(48px,5.4vw,88px)]"
      />
    </>
  );

  return (
    <section id="come-funziona" className="relative overflow-hidden" aria-labelledby="passi-t">
      {/* Computer */}
      <div ref={blocco} className="hidden min-h-[100svh] items-center py-[calc(var(--barra)+24px)] md:flex">
        <div className="wrap grid grid-cols-[1fr_1.1fr] items-center gap-14 lg:gap-20">
          <div>
            {intestazione()}
            <ol className="mt-8 flex flex-col gap-1">
              {PASSI.map((p, i) => (
                <li
                  key={p.t}
                  className={`grid grid-cols-[56px_1fr] items-start gap-4 rounded-2xl px-3 py-2.5 transition-all duration-500 ${
                    i === fase ? "bg-rosso/10 opacity-100" : "opacity-45"
                  }`}
                >
                  <span className={`titolo largo text-[44px] leading-[0.85] ${i <= fase ? "rosso" : ""}`}>{i + 1}</span>
                  <span>
                    <span className="block text-[20px] font-bold">{p.t}</span>
                    <span className={`block overflow-hidden text-cenere transition-all duration-500 ${i === fase ? "max-h-24" : "max-h-0"}`}>{p.d}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <Cantiere fase={fase} />
            <Calendario pieni={giorni} className="mt-6" />
            <BottonePrenota origine="come-funziona" testo={CANTIERE.cta} className="mt-6 w-full" />
          </div>
        </div>
      </div>

      {/* Telefono: schede da sfogliare */}
      <div className="sezione md:hidden">
        <div className="wrap">{intestazione("passi-t")}</div>
        <ol ref={scorri} onScroll={scorrendo} className="scorri mt-10 gap-4 px-4 pb-2" aria-label="I 4 passi">
          {PASSI.map((p, i) => (
            <li key={p.t} className="riquadro w-[84vw] max-w-[360px] p-4">
              <Cantiere fase={i} />
              <p className="mt-4 flex items-baseline gap-3">
                <span className="titolo largo rosso text-[40px] leading-none">{i + 1}</span>
                <span className="text-[19px] font-bold">{p.t}</span>
              </p>
              <p className="mt-1 text-[15px] text-cenere">{p.d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-3 flex justify-center gap-2" aria-hidden="true">
          {PASSI.map((p, i) => (
            <span key={p.t} className={`h-1.5 rounded-full transition-all ${i === faseMob ? "w-6 bg-rosso" : "w-1.5 bg-white/25"}`} />
          ))}
        </div>
        <div className="wrap mt-8">
          <Calendario pieni={GIORNI_PER_FASE[faseMob]} />
          <BottonePrenota origine="come-funziona" testo={CANTIERE.cta} className="mt-6 w-full" />
        </div>
      </div>
    </section>
  );
}
