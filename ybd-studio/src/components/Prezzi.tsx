"use client";

import { useState } from "react";
import { PIANI, PROVA, equivalenteMese, euro, prezzoAnnuo, type Periodo } from "@/lib/offerta";
import { traccia } from "@/lib/traccia";
import BottoneCheckout from "./BottoneCheckout";

export default function Prezzi({ posti }: { posti: number }) {
  const [periodo, setPeriodo] = useState<Periodo>("mensile");

  return (
    <div>
      <div className="flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
        <div
          role="radiogroup"
          aria-label="Periodo di pagamento"
          className="inline-flex rounded-full bg-ink-2 p-1 ring-1 ring-panna/10"
        >
          {(["mensile", "annuale"] as const).map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={periodo === p}
              onClick={() => setPeriodo(p)}
              className={`min-h-11 rounded-full px-5 text-[15px] font-semibold transition-colors duration-150 ${
                periodo === p ? "bg-panna text-ink" : "text-panna/80 hover:text-panna"
              }`}
            >
              {p === "mensile" ? "Mensile" : "Annuale · 2 mesi gratis"}
            </button>
          ))}
        </div>
        {posti > 0 ? (
          <p className="inline-flex items-center gap-2 rounded-full bg-corallo px-4 py-2 text-[15px] font-semibold text-ink">
            <span className="h-2 w-2 rounded-full bg-ink" aria-hidden />
            Posti fondatori: {posti} su 20 rimasti · prezzo bloccato per sempre
          </p>
        ) : null}
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {PIANI.map((p) => {
          const annuale = periodo === "annuale";
          return (
            <article
              key={p.id}
              className={`relative flex flex-col rounded-[28px] p-7 ${
                p.consigliato ? "bg-lime text-ink" : "bg-ink-2 text-panna ring-1 ring-panna/10"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="titolo text-[32px]">{p.nome}</h3>
                {p.consigliato ? (
                  <span className="rounded-full bg-ink px-3 py-1 text-[13px] font-semibold text-lime">Il più scelto</span>
                ) : null}
              </div>
              <p className="mt-6 flex items-baseline gap-2">
                <span className="titolo text-[56px] tabular-nums">{euro(annuale ? equivalenteMese(p) : p.mensile)}</span>
                <span className={p.consigliato ? "text-ink/75" : "text-fumo"}>/mese</span>
              </p>
              <p className={`mt-1 min-h-6 text-[15px] ${p.consigliato ? "text-ink/75" : "text-fumo"}`}>
                {annuale ? `${euro(prezzoAnnuo(p))} l'anno, invece di ${euro(p.mensile * 12)}` : "Pagamento mensile, disdici quando vuoi"}
              </p>
              <ul className="mt-6 flex flex-col gap-3 text-[16px]">
                {p.punti.map((x) => (
                  <li key={x} className="flex gap-3">
                    <Spunta scura={!!p.consigliato} />
                    {x}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-8">
                <BottoneCheckout
                  piano={p.id}
                  periodo={periodo}
                  className={`btn w-full ${p.consigliato ? "btn-ink" : "btn-linea"}`}
                  onInvio={() => traccia("InizioCheckout", { piano: p.id, valore: annuale ? prezzoAnnuo(p) : p.mensile })}
                >
                  Scegli {p.nome} <span className="freccia" aria-hidden>→</span>
                </BottoneCheckout>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col gap-5 rounded-[28px] bg-panna p-7 text-ink md:flex-row md:items-center md:justify-between">
        <div>
          <p className="titolo text-[28px]">
            Non sai ancora? Parti con la Prova a {euro(PROVA.prezzo)}.
          </p>
          <p className="mt-2 text-grafite">
            {PROVA.cosa}. {PROVA.nota}
          </p>
        </div>
        <BottoneCheckout
          piano="prova"
          className="btn btn-ink shrink-0"
          onInvio={() => traccia("InizioCheckout", { piano: "prova", valore: PROVA.prezzo })}
        >
          Prova il primo video a 49 € <span className="freccia" aria-hidden>→</span>
        </BottoneCheckout>
      </div>
    </div>
  );
}

export function Spunta({ scura = false }: { scura?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className="mt-[3px] h-5 w-5 shrink-0" aria-hidden="true">
      <circle cx="10" cy="10" r="10" fill={scura ? "#16121F" : "#D4FF3A"} />
      <path d="M5.5 10.5l3 3 6-7" fill="none" stroke={scura ? "#D4FF3A" : "#16121F"} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
