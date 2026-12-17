"use client";

import { useEffect, useRef, useState } from "react";
import { SplitText, gsap, motoRidotto, prendiLenis, registra } from "@/lib/moto";
import { useStato } from "./Stato";

/**
 * Prima visita: il nome della clinica si compone e si sceglie se tenere l'audio.
 * Nessun suono prima della scelta. La scelta resta salvata.
 */
export function Ingresso() {
  const { pronto, audio, scegliAudio } = useStato();
  const radice = useRef<HTMLDivElement>(null);
  const [chiuso, setChiuso] = useState(false);
  const serve = pronto && audio === null && !chiuso;

  useEffect(() => {
    const el = radice.current;
    if (!el || !pronto) return;
    if (audio !== null) {
      document.documentElement.dataset.ingresso = "fatto";
      return;
    }
    registra();
    prendiLenis()?.stop();
    const contenuto = document.getElementById("contenuto");
    contenuto?.setAttribute("inert", "");
    el.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
    if (motoRidotto()) return;
    const ctx = gsap.context(() => {
      const nome = el.querySelector(".ingresso-nome-segni")!;
      const diviso = new SplitText(nome, { type: "words,chars", wordsClass: "parola", charsClass: "lettera", aria: "none" });
      gsap.from(diviso.chars, { yPercent: 110, duration: 0.7, stagger: 0.018, ease: "posa" });
      gsap.from(el.querySelectorAll(".ingresso-dopo"), { opacity: 0, y: 10, duration: 0.5, delay: 0.75, stagger: 0.08 });
    }, el);
    return () => ctx.revert();
  }, [pronto, audio]);

  const scegli = (si: boolean) => {
    const el = radice.current;
    // La pagina sotto torna visibile mentre la tenda dell'ingresso sale.
    document.documentElement.dataset.ingresso ||= "uscita";
    scegliAudio(si);
    document.getElementById("contenuto")?.removeAttribute("inert");
    prendiLenis()?.start();
    const fine = () => {
      setChiuso(true);
      document.documentElement.dataset.ingresso = "fatto";
      document.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
    };
    if (!el || motoRidotto()) fine();
    else gsap.to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.75, ease: "tenda", onComplete: fine });
  };

  if (pronto && !serve && (audio !== null || chiuso)) return null;
  return (
    <div className="ingresso" ref={radice} role="dialog" aria-modal="true" aria-labelledby="ingresso-nome">
      <div className="ingresso-dentro">
        <p className="ingresso-nome" id="ingresso-nome">
          <span className="visuallyhidden">Clinica Veterinaria Rossetti</span>
          <span className="ingresso-nome-segni" aria-hidden="true">
            Clinica Veterinaria Rossetti
          </span>
        </p>
        <p className="ingresso-dopo ingresso-luogo">Alessandria, dal 1994</p>
        <div className="ingresso-dopo ingresso-scelta">
          <button type="button" className="pillola" onClick={() => scegli(true)}>
            Con audio
          </button>
          <button type="button" className="pillola pillola--bordo" onClick={() => scegli(false)}>
            Senza audio
          </button>
        </div>
        <p className="ingresso-dopo t-micro">Quattro suoni brevi, a volume basso. Si disattivano in ogni momento dalla fascia in basso.</p>
      </div>
    </div>
  );
}
