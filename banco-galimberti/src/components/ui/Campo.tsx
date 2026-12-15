"use client";

import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

type Base = { etichetta: string; errore?: string | null; aiuto?: ReactNode; mono?: boolean; className?: string };

const stileInput = (errore?: string | null, mono?: boolean) =>
  `w-full h-11 rounded-m bg-bianco px-3 text-[15px] ring-1 ring-inset outline-none transition-shadow placeholder:text-matita focus:ring-2 ${
    errore ? "ring-rosso focus:ring-rosso" : "ring-riga-forte focus:ring-inchiostro"
  } ${mono ? "mono uppercase" : ""}`;

function Cornice({ id, etichetta, errore, aiuto, className = "", children }: Base & { id: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-nero">
        {etichetta}
      </label>
      {children}
      {errore ? (
        <p id={`${id}-err`} className="mt-1.5 flex gap-1.5 text-[13px] leading-snug text-rosso-testo" role="alert">
          <span aria-hidden className="mt-[5px] inline-block h-1.5 w-1.5 shrink-0 rotate-45 bg-rosso" />
          {errore}
        </p>
      ) : aiuto ? (
        <p id={`${id}-aiuto`} className="mt-1.5 text-[12.5px] leading-snug text-grafite">
          {aiuto}
        </p>
      ) : null}
    </div>
  );
}

export function Campo({ etichetta, errore, aiuto, mono, className, ...p }: Base & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Cornice id={id} etichetta={etichetta} errore={errore} aiuto={aiuto} className={className}>
      <input id={id} aria-invalid={!!errore} aria-describedby={errore ? `${id}-err` : aiuto ? `${id}-aiuto` : undefined} className={stileInput(errore, mono)} {...p} />
    </Cornice>
  );
}

const FRECCIA = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%231D2E6B' stroke-width='1.6'/%3E%3C/svg%3E")`;

export function Scelta({ etichetta, errore, aiuto, className, children, ...p }: Base & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <Cornice id={id} etichetta={etichetta} errore={errore} aiuto={aiuto} className={className}>
      <select id={id} aria-invalid={!!errore} className={`${stileInput(errore)} appearance-none pr-9`} style={{ backgroundImage: FRECCIA, backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center", backgroundSize: 12 }} {...p}>
        {children}
      </select>
    </Cornice>
  );
}

export function Testo({ etichetta, errore, aiuto, className, ...p }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Cornice id={id} etichetta={etichetta} errore={errore} aiuto={aiuto} className={className}>
      <textarea id={id} className={`${stileInput(errore)} h-auto min-h-20 py-2.5`} {...p} />
    </Cornice>
  );
}
