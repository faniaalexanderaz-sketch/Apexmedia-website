"use client";

import { useId } from "react";

/** Numero da scrivere + cursore: lo stesso campo dei calcolatori, per importi o mesi. */
export function CampoCursore({
  etichetta,
  aiuto,
  valore,
  min,
  max,
  passo,
  unita = "€",
  arrotonda = passo,
  testoValore,
  onChange,
}: {
  etichetta: string;
  aiuto?: string;
  valore: number;
  min: number;
  max: number;
  passo: number;
  unita?: string;
  arrotonda?: number;
  testoValore?: (v: number) => string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  const v = Math.min(max, Math.max(min, valore));
  const pieno = max > min ? `${((v - min) / (max - min)) * 100}%` : "100%";
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor={`${id}-n`} className="etichetta mb-0">
          {etichetta}
        </label>
        {aiuto && (
          <span className="aiuto" id={`${id}-a`}>
            {aiuto}
          </span>
        )}
      </div>
      <div className="mt-2 flex items-center gap-4">
        <div className="relative w-40 shrink-0">
          <input
            id={`${id}-n`}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            className="campo cifre pr-14 text-right font-semibold"
            value={valore.toLocaleString("it-IT", { useGrouping: "always" })}
            aria-describedby={aiuto ? `${id}-a` : undefined}
            onChange={(e) => {
              const n = Number(e.target.value.replace(/\D/g, ""));
              if (!Number.isNaN(n)) onChange(Math.min(max * 10, n));
            }}
            onBlur={() => onChange(Math.min(max, Math.max(min, Math.round(valore / arrotonda) * arrotonda)))}
          />
          <span aria-hidden className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-muto">
            {unita}
          </span>
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={passo}
          value={v}
          disabled={max === min}
          onChange={(e) => onChange(+e.target.value)}
          aria-label={`${etichetta}, cursore`}
          aria-valuetext={testoValore ? testoValore(v) : `${v} ${unita}`}
          className="cursore min-w-0 flex-1"
          style={{ ["--pieno" as string]: pieno }}
        />
      </div>
    </div>
  );
}
