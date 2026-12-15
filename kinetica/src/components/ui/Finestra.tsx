"use client";

// Finestra accessibile basata su <dialog>: focus intrappolato, Esc per chiudere, sfondo inerte.
// "centro" per conferme e dettagli brevi, "lato" per le schede (a destra su desktop, dal basso su telefono).

import { useEffect, useId, useRef } from "react";
import { Icona } from "./Icona";

type Props = {
  aperta: boolean;
  onChiudi: () => void;
  titolo: React.ReactNode;
  sottotitolo?: React.ReactNode;
  children: React.ReactNode;
  tipo?: "centro" | "lato";
  larghezza?: number;
  piede?: React.ReactNode;
};

export function Finestra({ aperta, onChiudi, titolo, sottotitolo, children, tipo = "centro", larghezza = 520, piede }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const idTitolo = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aperta && !d.open) d.showModal();
    if (!aperta && d.open) d.close();
  }, [aperta]);

  return (
    <dialog
      ref={ref}
      onClose={onChiudi}
      onClick={(e) => {
        if (e.target === ref.current) onChiudi();
      }}
      className={`finestra finestra-${tipo}`}
      style={{ ["--larghezza" as string]: `${larghezza}px` }}
      aria-labelledby={idTitolo}
    >
      {aperta && (
        <div className="flex max-h-[inherit] flex-col">
          <header className="flex items-start gap-3 border-b border-linea px-5 pt-5 pb-4 sm:px-6">
            <div className="min-w-0 flex-1">
              <h2 id={idTitolo} className="titolo-m text-[1.35rem]">
                {titolo}
              </h2>
              {sottotitolo && <div className="mt-1 text-[0.9rem] text-grafite-2">{sottotitolo}</div>}
            </div>
            <button className="btn btn-quieto btn-tondo -mr-2 -mt-1" onClick={onChiudi} aria-label="Chiudi">
              <Icona nome="chiudi" />
            </button>
          </header>
          <div className="scorri-sottile min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
          {piede && <footer className="flex flex-wrap justify-end gap-2 border-t border-linea px-5 py-4 sm:px-6">{piede}</footer>}
        </div>
      )}
    </dialog>
  );
}

/** Conferma per le azioni che non si possono annullare. */
export function Conferma({
  aperta,
  titolo,
  testo,
  conferma,
  onConferma,
  onAnnulla,
}: {
  aperta: boolean;
  titolo: string;
  testo: React.ReactNode;
  conferma: string;
  onConferma: () => void;
  onAnnulla: () => void;
}) {
  return (
    <Finestra
      aperta={aperta}
      onChiudi={onAnnulla}
      titolo={titolo}
      larghezza={440}
      piede={
        <>
          <button className="btn btn-quieto" onClick={onAnnulla}>
            Annulla
          </button>
          <button className="btn btn-scuro" onClick={onConferma}>
            {conferma}
          </button>
        </>
      }
    >
      <div className="text-grafite-2">{testo}</div>
    </Finestra>
  );
}
