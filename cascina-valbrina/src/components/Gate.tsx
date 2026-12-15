"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Monogramma } from "./Logo";

/** "Hai almeno 18 anni?": la risposta resta in localStorage. Lo script in <head> lo nasconde prima del disegno. */
export function Gate() {
  const path = usePathname();
  const router = useRouter();
  const si = useRef<HTMLButtonElement>(null);
  const [visibile, setVisibile] = useState(true);
  const escluso = path === "/arrivederci";

  useEffect(() => {
    const ok = document.documentElement.dataset.eta === "ok";
    setVisibile(!ok && !escluso);
  }, [escluso]);

  useEffect(() => {
    const sito = document.getElementById("sito");
    if (!sito) return;
    if (visibile) {
      sito.setAttribute("inert", "");
      document.body.classList.add("ha-gate");
      si.current?.focus();
    } else {
      sito.removeAttribute("inert");
      document.body.classList.remove("ha-gate");
    }
  }, [visibile]);

  if (escluso || !visibile) return null;

  const conferma = () => {
    try {
      localStorage.setItem("cv-eta", "ok");
    } catch {}
    document.documentElement.dataset.eta = "ok";
    setVisibile(false);
    window.dispatchEvent(new Event("cv:entra"));
  };

  return (
    <div className="gate fixed inset-0 z-[90] grid place-items-center overflow-y-auto bg-carta px-6 py-10" role="dialog" aria-modal="true" aria-labelledby="gate-titolo" aria-describedby="gate-testo">
      <div className="w-full max-w-[34rem] text-center">
        <Monogramma className="mx-auto h-24 w-24 text-rosso" />
        <p className="occhiello mt-6 text-inchiostro-2">Cascina Valbrina · Vignale Monferrato</p>
        <h1 id="gate-titolo" className="titolo t-xl mt-5">
          Hai almeno <span className="corsivo">18 anni?</span>
        </h1>
        <p id="gate-testo" className="lead mx-auto mt-5 max-w-[26rem]">
          Qui si parla di vino e lo si vende. Per entrare devi essere maggiorenne.
        </p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <button ref={si} type="button" onClick={conferma} className="btn btn-rosso min-w-44">
            Sì, ho 18 anni
          </button>
          <button type="button" onClick={() => router.push("/arrivederci")} className="btn btn-linea min-w-44">
            No
          </button>
        </div>
        <p className="matita mt-8">Ricordiamo la tua risposta su questo dispositivo.</p>
      </div>
    </div>
  );
}
