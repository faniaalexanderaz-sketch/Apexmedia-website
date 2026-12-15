"use client";

import { useRef, useState } from "react";
import { codice } from "@/lib/ics";

const TIPI = ["Matrimonio", "Compleanno o anniversario", "Evento aziendale", "Altro"] as const;

export function Eventi() {
  const [tipo, setTipo] = useState<(typeof TIPI)[number]>("Matrimonio");
  const [v, setV] = useState({ nome: "", email: "", periodo: "", ospiti: "", messaggio: "" });
  const [errori, setErrori] = useState<Record<string, string>>({});
  const [inviata, setInviata] = useState<string | null>(null);
  const ok = useRef<HTMLParagraphElement>(null);

  const invia = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (v.nome.trim().length < 2) er.nome = "Scrivi il tuo nome.";
    if (!/^\S+@\S+\.\S+$/.test(v.email)) er.email = "Controlla l'email: ti rispondiamo lì.";
    const n = Number(v.ospiti);
    if (!Number.isInteger(n) || n < 10 || n > 120) er.ospiti = "Tra 10 e 120 ospiti.";
    setErrori(er);
    if (Object.keys(er).length) {
      requestAnimationFrame(() => document.getElementById(`ev-${Object.keys(er)[0]}`)?.focus());
      return;
    }
    setInviata(codice("EV"));
    requestAnimationFrame(() => ok.current?.focus());
  };

  if (inviata)
    return (
      <div className="cornice bg-carta p-8">
        <p ref={ok} tabIndex={-1} className="titolo t-m outline-none">
          Richiesta ricevuta, <span className="corsivo">{v.nome.split(" ")[0]}.</span>
        </p>
        <p className="mt-3">
          {tipo}, circa {v.ospiti} ospiti{v.periodo ? `, ${v.periodo}` : ""}. Codice <strong className="num">{inviata}</strong>.
        </p>
        <p className="mt-5 rounded-md border border-rosso/40 bg-rosso/5 p-4 text-[0.9375rem]">
          <strong>Demo: nessuna richiesta è stata inviata.</strong> In un sito vero arriverebbe un&apos;email alla cantina e una a te.
        </p>
      </div>
    );

  const campo = (k: keyof typeof v, etichetta: string, opz: { tipo?: string; auto?: string; facoltativo?: boolean; aiuto?: string; area?: boolean; classe?: string } = {}) => (
    <label className={`campo ${opz.classe ?? ""}`}>
      <span>
        {etichetta}
        {opz.facoltativo && <span className="font-normal text-inchiostro-2"> (facoltativo)</span>}
      </span>
      {opz.area ? (
        <textarea id={`ev-${k}`} className="input" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
      ) : (
        <input
          id={`ev-${k}`}
          className="input"
          type={opz.tipo ?? "text"}
          inputMode={opz.tipo === "number" ? "numeric" : undefined}
          autoComplete={opz.auto}
          value={v[k]}
          aria-invalid={!!errori[k]}
          aria-describedby={errori[k] ? `everr-${k}` : undefined}
          onChange={(e) => setV({ ...v, [k]: e.target.value })}
        />
      )}
      {opz.aiuto && !errori[k] && <span className="text-[0.8125rem] text-inchiostro-2">{opz.aiuto}</span>}
      {errori[k] && (
        <span id={`everr-${k}`} className="errore">
          {errori[k]}
        </span>
      )}
    </label>
  );

  return (
    <form onSubmit={invia} noValidate className="grid gap-5 sm:grid-cols-2">
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-[0.875rem] font-medium">Che evento è</legend>
        <div className="grid grid-cols-2 gap-2">
          {TIPI.map((t) => (
            <label key={t} className="pillola">
              <input type="radio" name="tipo" checked={tipo === t} onChange={() => setTipo(t)} />
              <span>{t}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {campo("nome", "Nome e cognome", { auto: "name" })}
      {campo("email", "Email", { tipo: "email", auto: "email" })}
      {campo("periodo", "Periodo", { facoltativo: true, aiuto: "Anche solo il mese: es. settembre 2027" })}
      {campo("ospiti", "Ospiti, circa", { tipo: "number", aiuto: "Da 10 a 120" })}
      {campo("messaggio", "Raccontaci cosa avete in mente", { facoltativo: true, area: true, classe: "sm:col-span-2" })}
      <div className="sm:col-span-2">
        <button type="submit" className="btn btn-rosso">
          Chiedi date e preventivo
        </button>
      </div>
    </form>
  );
}
