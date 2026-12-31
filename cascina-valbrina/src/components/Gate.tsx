"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { VINI_IN_ORDINE } from "@data/vini";
import { CANTINA } from "@data/cantina";
import { Bottiglia } from "./Bottiglia";
import { movimentoRidotto } from "@/lib/gsap";

/**
 * "Hai almeno 18 anni?": la risposta resta in localStorage (`cv-eta`); lo script in <head> nasconde
 * la soglia prima del disegno se è già stata data. La soglia è l'apertura del sito al buio: stesso
 * nome, stessa fila di bottiglie in ombra. Quando si risponde sì, si accende la luce (solo opacità).
 */
export function Gate() {
  const path = usePathname();
  const router = useRouter();
  const si = useRef<HTMLButtonElement>(null);
  const [visibile, setVisibile] = useState(true);
  const [esce, setEsce] = useState(false);
  const escluso = path === "/arrivederci";

  useEffect(() => {
    const ok = document.documentElement.dataset.eta === "ok";
    setVisibile(!ok && !escluso);
  }, [escluso]);

  useEffect(() => {
    const sito = document.getElementById("sito");
    if (!sito) return;
    if (visibile && !esce) {
      sito.setAttribute("inert", "");
      document.body.classList.add("ha-gate");
      si.current?.focus();
    } else {
      sito.removeAttribute("inert");
      document.body.classList.remove("ha-gate");
    }
  }, [visibile, esce]);

  if (escluso || !visibile) return null;

  const conferma = () => {
    try {
      localStorage.setItem("cv-eta", "ok");
    } catch {}
    document.documentElement.dataset.eta = "ok";
    window.dispatchEvent(new Event("cv:entra"));
    if (movimentoRidotto()) setVisibile(false);
    else setEsce(true);
  };

  return (
    <div
      className={`gate su-scuro ${esce ? "gate-esce" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-titolo"
      aria-describedby="gate-testo"
      onTransitionEnd={(e) => {
        if (esce && e.target === e.currentTarget) setVisibile(false);
      }}
    >
      <p className="titolo apertura-nome" aria-hidden>
        <span>Cascina </span>
        <span>Valbrina</span>
      </p>

      <div className="gate-domanda">
        <div>
          <h2 id="gate-titolo" className="titolo t-l">
            Hai almeno 18 anni?
          </h2>
          <p id="gate-testo" className="mt-3 max-w-[23rem] text-carta/85 lg:mt-2 lg:max-w-none">
            {CANTINA.nome} vende vino: sei etichette da {CANTINA.comune}. Per entrare devi essere maggiorenne.
          </p>
        </div>
        <div className="gate-risposte">
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-1 lg:mt-0">
          <button ref={si} type="button" onClick={conferma} className="btn btn-carta min-w-52">
            Sì, ho 18 anni
          </button>
          <button type="button" onClick={() => router.push("/arrivederci")} className="link inline-flex min-h-11 cursor-pointer items-center border-0 bg-transparent p-0 text-[0.9375rem]">
            No, non ancora
          </button>
        </div>
        <p className="mt-3 text-[0.8125rem] text-carta/70 lg:mt-1">Ricordiamo la risposta su questo dispositivo.</p>
        </div>
      </div>

      <ul className="apertura-fila gate-fila" aria-hidden>
        {VINI_IN_ORDINE.map((v) => (
          <li key={v.slug}>
            <Bottiglia vino={v} etichetta={false} decorativa subito />
          </li>
        ))}
      </ul>

      <p className="gate-banco">Sito dimostrativo di Apex Media: cantina non reale. Bevi responsabilmente.</p>
    </div>
  );
}
