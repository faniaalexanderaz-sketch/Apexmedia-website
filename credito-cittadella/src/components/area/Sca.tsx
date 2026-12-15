"use client";

import { useEffect, useRef, useState } from "react";
import { DeviceMobile, Info } from "@phosphor-icons/react";
import { Telefono } from "./Telefono";

/**
 * Autenticazione forte SIMULATA: nessun codice da digitare, nessun SMS.
 * Si vede il flusso reale (conferma dall'app entro 60 secondi) con un solo bottone.
 */
export function Sca({ titolo, sotto, importo, conferma, annulla }: { titolo: string; sotto: string; importo?: string; conferma: () => void; annulla: () => void }) {
  const [resta, setResta] = useState(60);
  const [stato, setStato] = useState<"attesa" | "ok" | "scaduto">("attesa");
  const bottone = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    bottone.current?.focus();
  }, []);
  useEffect(() => {
    if (stato !== "attesa") return;
    if (resta <= 0) {
      setStato("scaduto");
      return;
    }
    const t = window.setTimeout(() => setResta((v) => v - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resta, stato]);

  const simula = () => {
    setStato("ok");
    window.setTimeout(conferma, 650);
  };

  return (
    <div className="grid items-center gap-8 md:grid-cols-[13rem_1fr]">
      <div className="relative mx-auto w-40 md:w-52">
        <Telefono importo={importo} className="w-full drop-shadow-[0_24px_30px_rgb(18_38_63/0.25)]" />
        {stato === "ok" && (
          <span className="absolute inset-x-6 top-[42%] grid place-items-center rounded-[6px] bg-salvia-testo py-3 text-[0.95rem] font-semibold text-avorio">Confermato</span>
        )}
      </div>
      <div>
        <p className="occhiello flex items-center gap-2">
          <DeviceMobile size={18} weight="light" aria-hidden /> Conferma dall&apos;app
        </p>
        <h2 className="titolo-2 mt-2 text-[clamp(1.6rem,3vw,2.2rem)]">{titolo}</h2>
        <p className="mt-3 text-muto">{sotto}</p>

        <div className="mt-6" aria-live="polite">
          {stato === "attesa" && (
            <>
              <div className="flex items-center gap-4">
                <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-pietra" aria-hidden>
                  <div className="absolute inset-y-0 left-0 rounded-full bg-notte transition-[width] duration-1000 ease-linear" style={{ width: `${(resta / 60) * 100}%` }} />
                </div>
                <span className="cifre w-20 text-right font-semibold text-notte">
                  {resta} s<span className="sr-only">ondi rimasti</span>
                </span>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button ref={bottone} type="button" className="btn btn-primario" onClick={simula}>
                  Simula conferma dall&apos;app
                </button>
                <button type="button" className="btn btn-secondario" onClick={annulla}>
                  Annulla
                </button>
              </div>
            </>
          )}
          {stato === "ok" && <p className="font-semibold text-salvia-testo">Conferma ricevuta. Un attimo…</p>}
          {stato === "scaduto" && (
            <div>
              <p className="font-semibold text-mattone">Tempo scaduto: per sicurezza la richiesta è stata annullata.</p>
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  className="btn btn-primario"
                  onClick={() => {
                    setResta(60);
                    setStato("attesa");
                  }}
                >
                  Invia di nuovo la richiesta
                </button>
                <button type="button" className="btn btn-secondario" onClick={annulla}>
                  Annulla
                </button>
              </div>
            </div>
          )}
        </div>
        <p className="mt-6 flex items-start gap-2 text-[0.95rem] text-muto">
          <Info size={18} weight="light" className="mt-1 shrink-0" aria-hidden />
          Demo: nessuna notifica parte davvero. In una banca vera la conferma arriva sull&apos;app del tuo telefono e non ti chiediamo mai codici per telefono o email.
        </p>
      </div>
    </div>
  );
}
