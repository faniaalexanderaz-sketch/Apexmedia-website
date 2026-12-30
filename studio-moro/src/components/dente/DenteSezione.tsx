"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { PASSI_DENTE } from "@data/dente";
import { Freccia } from "../Icone";
import { TavolaDente } from "./Tavole";
import type { StatoDente } from "./Dente3D";

// Sezione compatta: tavola SVG a sinistra, i quattro strati a destra (sempre tutti leggibili).
// Il modello 3D (three + R3F) si scarica solo se qualcuno tocca "Guarda il dente in 3D".
const Dente3D = dynamic(() => import("./Dente3D"), {
  ssr: false,
  loading: () => (
    <p className="dente-carica" role="status">
      Carico il modello…
    </p>
  ),
});

function haWebgl() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function DenteSezione() {
  const [passo, setPasso] = useState(0);
  const [tre, setTre] = useState<"no" | "si" | "manca">("no");
  const [visibile, setVisibile] = useState(true);
  const stato = useRef<StatoDente>({ p: 1 });
  const tela = useRef<HTMLDivElement>(null);

  // Il 3D disegna solo quando è sullo schermo.
  useEffect(() => {
    if (tre !== "si" || !tela.current) return;
    const oss = new IntersectionObserver(([e]) => setVisibile(e.isIntersecting));
    oss.observe(tela.current);
    return () => oss.disconnect();
  }, [tre]);

  const scegli = (i: number) => {
    setPasso(i);
    stato.current.p = i + 1;
  };
  const attuale = PASSI_DENTE[passo];

  return (
    <section className="dente" id="dente" aria-labelledby="dente-titolo">
      <div className="gabbia">
        <div className="dente-blocco">
          <h2 id="dente-titolo" className="t-xl">
            Cosa curiamo, strato per strato
          </h2>
          <div className="dente-tavola">
            {tre === "si" ? (
              <div className="dente-tela" ref={tela}>
                <Dente3D stato={stato} attivo={visibile} />
              </div>
            ) : (
              <TavolaDente evidenza={attuale.id} titolo={attuale.titolo} />
            )}
            {tre === "manca" ? (
              <p className="piccolo">Il 3D non parte su questo dispositivo: resta la tavola.</p>
            ) : (
              <button className="link" onClick={() => setTre(tre === "si" ? "no" : haWebgl() ? "si" : "manca")}>
                {tre === "si" ? "Torna alla tavola" : "Guarda il dente in 3D"}
              </button>
            )}
          </div>
          <div className="dente-testi">
            <ol className="dente-passi">
              {PASSI_DENTE.map((p, i) => (
                <li key={p.id}>
                  <button aria-pressed={passo === i} onClick={() => scegli(i)}>
                    <span className="dente-nome">{p.titolo}</span>
                    <span className="dente-testo">{p.testo}</span>
                    <small>{p.nota}</small>
                  </button>
                </li>
              ))}
            </ol>
            <a className="link" href="#prezzi">
              Quanto costa un impianto <Freccia size={18} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
