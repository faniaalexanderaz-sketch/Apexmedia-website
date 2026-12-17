"use client";

import { useEffect, useRef, useState } from "react";
import { ASSISTENTI, VETERINARI } from "@data/veterinari";
import { gsap, motoRidotto } from "@/lib/moto";
import { Foto } from "./Foto";
import { useStato } from "./Stato";
import { useEntrata } from "./useEntrata";

const GIORNI = ["", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];

function giorniDi(agenda: Record<number, ("m" | "p")[]>): string {
  return Object.entries(agenda)
    .map(([g, t]) => `${GIORNI[Number(g)]} ${t.length === 2 ? "tutto il giorno" : t[0] === "m" ? "mattino" : "pomeriggio"}`)
    .join(", ");
}

const con = (breve: string) => (breve.startsWith("Dott.ssa") ? `la ${breve}` : `il ${breve}`);

export function VistaVeterinari() {
  const { prenota } = useStato();
  const [scelto, setScelto] = useState(0);
  const scheda = useRef<HTMLDivElement>(null);
  const prima = useRef(true);
  const radice = useEntrata<HTMLElement>();
  const v = VETERINARI[scelto];

  // La scheda del veterinario scelto si scopre dall'alto, le righe compaiono una alla volta.
  useEffect(() => {
    if (prima.current) {
      prima.current = false;
      return;
    }
    const el = scheda.current;
    if (!el || motoRidotto()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.6, ease: "tenda", clearProps: "clipPath" });
      gsap.from(el.querySelectorAll("li"), { opacity: 0, x: 16, duration: 0.45, stagger: 0.06, delay: 0.2, clearProps: "opacity,transform" });
    }, el);
    return () => ctx.revert();
  }, [scelto]);

  const tasti = (e: React.KeyboardEvent, i: number) => {
    const passo = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!passo) return;
    e.preventDefault();
    const n = (i + passo + VETERINARI.length) % VETERINARI.length;
    setScelto(n);
    document.getElementById(`tab-${VETERINARI[n].id}`)?.focus();
  };

  return (
    <section className="vista veterinari" id="veterinari" ref={radice} aria-labelledby="titolo-veterinari">
      <div className="veterinari-testa">
        <p className="occhiello">I veterinari</p>
        <h2 className="t-h2" id="titolo-veterinari" tabIndex={-1} data-entra="righe">
          Tre veterinari, ciascuno con il proprio ambito.
        </h2>
      </div>
      <div className="vets" role="tablist" aria-label="Veterinari della clinica">
        {VETERINARI.map((x, i) => (
          <button key={x.id} type="button" role="tab" id={`tab-${x.id}`} className="vet" aria-selected={scelto === i} aria-controls="scheda-vet" tabIndex={scelto === i ? 0 : -1} onClick={() => setScelto(i)} onKeyDown={(e) => tasti(e, i)}>
            <span className="vet-foto" data-entra="tenda">
              <Foto nome={x.foto} alt="" sizes="(max-width: 820px) 34vw, 30vw" />
            </span>
            <span className="vet-nome">{x.nome}</span>
            <span className="vet-ruolo">{x.ruolo}</span>
          </button>
        ))}
      </div>
      <div className="vet-scheda" id="scheda-vet" role="tabpanel" aria-labelledby={`tab-${v.id}`} ref={scheda}>
        <p className="vet-ambiti">{v.ambiti.join(". ")}.</p>
        <ul>
          {v.fatti.map((f) => (
            <li key={f}>{f}</li>
          ))}
          <li>Riceve: {giorniDi(v.agenda)}.</li>
        </ul>
        <button type="button" className="pillola pillola--bordo" onClick={() => prenota(undefined, v.id)}>
          Prenota con {con(v.breve)}
        </button>
      </div>
      <p className="veterinari-assistenti">
        {ASSISTENTI.map((a) => `${a.nome}: ${a.ruolo.charAt(0).toLowerCase()}${a.ruolo.slice(1)}`).join(". ")}.
      </p>
    </section>
  );
}
