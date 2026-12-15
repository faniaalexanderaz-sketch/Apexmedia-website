"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { PASSI_DENTE } from "@data/dente";
import { caricaGsap, dopoInterazione, movimentoRidotto } from "@/lib/gsap";
import { useStato } from "../Stato";
import { Freccia } from "../Icone";
import { DenteFermo, Tavole } from "./Tavole";
import type { StatoDente } from "./Dente3D";

// Il 3D (three + R3F) si scarica solo quando la sezione si avvicina allo schermo.
const Dente3D = dynamic(() => import("./Dente3D"), { ssr: false, loading: () => null });

type Modo = "attesa" | "3d" | "tavole";

function puo3D() {
  if (movimentoRidotto()) return false;
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (n.connection?.saveData) return false;
  if ((n.hardwareConcurrency ?? 8) < 4 || (n.deviceMemory ?? 8) < 3) return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function DenteSezione() {
  const { riduci } = useStato();
  const [modo, setModo] = useState<Modo>("attesa");
  const [vicino, setVicino] = useState(false);
  const [visibile, setVisibile] = useState(false);
  const [passo, setPasso] = useState(0);
  const sezione = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const barre = useRef<(HTMLElement | null)[]>([]);
  const stato = useRef<StatoDente>({ p: 0 });

  // Si decide dopo il montaggio: dipende dal dispositivo e dalle preferenze.
  useEffect(() => {
    const id = requestAnimationFrame(() => setModo(puo3D() ? "3d" : "tavole"));
    return () => cancelAnimationFrame(id);
  }, [riduci]);

  useEffect(() => {
    const el = sezione.current;
    if (!el) return;
    // Il 3D si scarica solo dopo che l'utente ha iniziato a muoversi e la sezione è vicina.
    const vicinoObs = new IntersectionObserver(([e]) => e.isIntersecting && setVicino(true), { rootMargin: "500px 0px" });
    const visObs = new IntersectionObserver(([e]) => setVisibile(e.isIntersecting));
    visObs.observe(el);
    const annulla = dopoInterazione(() => vicinoObs.observe(el));
    return () => {
      annulla();
      vicinoObs.disconnect();
      visObs.disconnect();
    };
  }, []);

  useEffect(() => {
    if (modo !== "3d") return;
    let vivo = true;
    let kill = () => {};
    const annulla = dopoInterazione(() => caricaGsap().then(({ ScrollTrigger }) => {
      if (!vivo || !sezione.current || !pin.current) return;
      const st = ScrollTrigger.create({
        trigger: sezione.current,
        pin: pin.current,
        // Sotto la testata fissa: niente del modello finisce coperto.
        start: () => `top top+=${document.querySelector<HTMLElement>(".testata")?.offsetHeight ?? 0}`,
        end: () => `+=${window.innerHeight * 3.2}`,
        scrub: true,
        onUpdate: (s) => {
          const p = s.progress * 4.15;
          stato.current.p = Math.min(4, p);
          setPasso(Math.min(3, Math.floor(Math.min(3.99, p * 0.999))));
          barre.current.forEach((b, i) => b?.style.setProperty("--p", String(Math.min(1, Math.max(0, p - i)))));
        },
      });
      ScrollTrigger.refresh();
      kill = () => st.kill();
    }));
    return () => {
      vivo = false;
      annulla();
      kill();
    };
  }, [modo, stato]);

  const intro = (
    <div style={{ maxWidth: "36rem" }}>
      <p className="occhiello">Il dente in sezione</p>
      <h2 className="t-xl" data-split style={{ marginTop: "1rem" }}>
        Cosa curiamo, strato per strato.
      </h2>
    </div>
  );

  if (modo === "tavole") {
    return (
      <section ref={sezione} className="dente sullo-scuro sezione" id="dente" aria-labelledby="dente-titolo">
        <div className="gabbia">
          <span id="dente-titolo" className="sr">Il dente in sezione</span>
          {intro}
          <Tavole />
          <a className="link" href="#prezzi" style={{ marginTop: "2rem" }}>
            Quanto costa un impianto <Freccia size={18} />
          </a>
        </div>
      </section>
    );
  }

  return (
    <section ref={sezione} className="dente sullo-scuro" id="dente" aria-labelledby="dente-titolo">
      <div ref={pin} className="gabbia dente-pin">
        <div className="dente-testi">
          <span id="dente-titolo" className="sr">Il dente in sezione</span>
          <div className="dente-intro">{intro}</div>
          <div className="dente-avanzamento" aria-hidden>
            {PASSI_DENTE.map((p, i) => (
              <span key={p.id}>
                <i ref={(el) => void (barre.current[i] = el)} />
              </span>
            ))}
          </div>
          <div style={{ position: "relative", minHeight: "16rem" }}>
            {PASSI_DENTE.map((p, i) => (
              <div key={p.id} className="dente-passo" data-attivo={passo === i ? "" : undefined} aria-hidden={passo !== i}>
                <p className="occhiello">
                  {i + 1} di 4 · {p.titolo}
                </p>
                <p className="t-l" style={{ marginTop: "0.75rem" }}>
                  {p.testo}
                </p>
                <p className="piccolo" style={{ marginTop: "1rem" }}>
                  {p.nota}
                </p>
                {p.id === "impianto" && (
                  <a className="link" href="#prezzi" tabIndex={passo === i ? 0 : -1}>
                    Calcola il preventivo indicativo <Freccia size={18} />
                  </a>
                )}
              </div>
            ))}
          </div>
          {/* Lettori di schermo: tutto il testo, in ordine */}
          <ol className="sr">
            {PASSI_DENTE.map((p) => (
              <li key={p.id}>
                {p.titolo}: {p.testo}
              </li>
            ))}
          </ol>
        </div>
        <div className="dente-tela">
          {modo === "3d" && vicino ? (
            <Dente3D stato={stato} attivo={visibile} />
          ) : (
            <div className="dente-attesa">
              <DenteFermo />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
