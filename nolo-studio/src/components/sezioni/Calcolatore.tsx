"use client";

import { useMemo, useRef, useState } from "react";
import Rullo from "../effetti/Rullo";
import { Freccia, apriPrenota } from "../Prenota";
import { BottoneWhatsApp } from "../WhatsApp";
import { useBozze } from "../Bozza";
import { ANTICIPO, CALCOLATORE as C, PACCHETTI, PACCHETTO_CONSIGLIATO, euro, messaggioPreventivo } from "@/lib/offerta";
import { traccia } from "@/lib/traccia";

const ICONE: Record<string, React.ReactNode> = {
  landing: <path d="M4 5h16v14H4zM4 9h16M8 13h8M8 16h5" />,
  vetrina: <path d="M3 9l2-5h14l2 5M3 9v11h18V9M3 9h18M9 20v-6h6v6" />,
  prenotazioni: <path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h3v3H8z" />,
  ecommerce: <path d="M5 7h14l-1.5 9h-11zM5 7 4 4H2M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM16 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" />,
  app: <path d="M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM11 18h2" />,
};

export default function Calcolatore() {
  const bozze = useBozze();
  const [tipo, setTipo] = useState("vetrina");
  const [extra, setExtra] = useState<string[]>([]);
  const usato = useRef(false);

  // Gli extra "da confermare" si vedono solo in anteprima (?bozze=1)
  const extraVisibili = C.extra.filter((e) => !("daConfermare" in e && e.daConfermare) || bozze);

  const t = C.tipi.find((x) => x.id === tipo) ?? C.tipi[1];
  const livello = Math.max(t.livello, ...extra.map((id) => C.extra.find((e) => e.id === id)?.livello ?? 0));
  const p = PACCHETTI[livello];
  const scelte = useMemo(() => {
    const nomi = extra.map((id) => C.extra.find((e) => e.id === id)?.t.toLowerCase()).filter(Boolean);
    return [t.t, ...nomi].join(" + ");
  }, [t, extra]);

  function primaVolta(scelta: string) {
    if (usato.current) return;
    usato.current = true;
    traccia("UsoCalcolatore", { scelta });
  }

  function scegliTipo(id: string) {
    setTipo(id);
    primaVolta(id);
  }
  function cambiaExtra(id: string) {
    setExtra((x) => (x.includes(id) ? x.filter((v) => v !== id) : [...x, id]));
    primaVolta(id);
  }

  function blocca() {
    traccia("ClickPrenota", { origine: "calcolatore", pacchetto: p.id });
    traccia("PacchettoScelto", { origine: "calcolatore", pacchetto: p.id });
    apriPrenota("calcolatore", p.id, { tipo: t.tipoModulo, scelte });
  }

  return (
    <div className="grid gap-6 md:grid-cols-[1.25fr_1fr] md:gap-10">
      <div>
        <p className="text-[13px] font-bold uppercase tracking-[0.2em] text-cenere">{C.domandaTipo}</p>
        <div role="radiogroup" aria-label={C.domandaTipo} className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
          {C.tipi.map((x) => {
            const attivo = x.id === tipo;
            return (
              <button
                key={x.id}
                type="button"
                role="radio"
                aria-checked={attivo}
                onClick={() => scegliTipo(x.id)}
                className={`tessera group flex min-h-[112px] flex-col items-start justify-between rounded-2xl border p-4 text-left transition md:min-h-[128px] ${
                  attivo ? "border-rosso bg-rosso/12 shadow-[0_0_30px_-6px_rgb(226_59_51/0.7)]" : "border-white/12 bg-white/[0.03] hover:border-white/30"
                } ${x.id === "landing" ? "col-span-2 md:col-span-1" : ""}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="28"
                  height="28"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`transition-transform duration-300 group-hover:-translate-y-0.5 ${attivo ? "text-rosso" : "text-white/70"}`}
                  aria-hidden="true"
                >
                  {ICONE[x.id]}
                </svg>
                <span>
                  <span className="block text-[17px] font-bold leading-tight">{x.t}</span>
                  <span className="mt-0.5 block text-[13px] text-cenere">{x.d}</span>
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-8 text-[13px] font-bold uppercase tracking-[0.2em] text-cenere">{C.domandaExtra}</p>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {extraVisibili.map((e) => {
            const on = extra.includes(e.id);
            return (
              <li key={e.id}>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  onClick={() => cambiaExtra(e.id)}
                  className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border px-4 text-left text-[16px] font-bold transition ${
                    on ? "border-rosso/80 bg-rosso/10" : "border-white/12 bg-white/[0.03]"
                  }`}
                >
                  {e.t}
                  <span className={`interruttore ${on ? "acceso" : ""}`} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Risultato: sempre visibile accanto alle scelte su computer */}
      <div className="md:sticky md:top-[calc(var(--barra)+24px)] md:self-start">
        <div className="riquadro-rosso relative overflow-hidden p-6 md:p-8" aria-live="polite">
          <div className="bagliore right-[-30%] top-[-30%] h-[260px] w-[260px] opacity-60" />
          <div className="relative flex gap-1.5" aria-label="Pacchetto">
            {PACCHETTI.map((x, i) => (
              <span
                key={x.id}
                className={`flex-1 rounded-full px-2 py-1.5 text-center text-[11px] font-extrabold uppercase tracking-[0.12em] transition-all duration-500 ${
                  i === livello ? "bg-gradient-to-b from-[#f0544b] to-rosso-scuro text-white shadow-[0_0_18px_rgb(226_59_51/0.8)]" : "bg-white/[0.06] text-white/45"
                }`}
              >
                {x.nome}
              </span>
            ))}
          </div>

          <p className="relative mt-7 text-[15px] font-bold text-cenere">
            <span className="text-white">{euro(ANTICIPO)}</span> {C.oggi}, {C.poi}
          </p>
          <p className="relative mt-1 flex items-end gap-2">
            <Rullo valore={p.rata} className="titolo largo text-[88px] leading-[0.85] md:text-[104px]" />
            <span className="pb-2 text-[17px] font-bold leading-tight">
              {C.alMese}
              <span className="block text-[13px] font-medium text-cenere">{C.perMesi}</span>
            </span>
          </p>
          <p className="relative mt-4 text-[16px]">
            {C.oppure} <b className="text-white">{euro(p.subito)}</b> {C.unaVolta}
          </p>
          <p className="relative mt-4 border-t border-white/10 pt-4 text-[14px] leading-snug text-cenere">
            <span className="font-bold text-white">{p.nome}</span>
            {p.id === PACCHETTO_CONSIGLIATO && p.etichetta ? ` · ${p.etichetta}` : ""} · {scelte}
          </p>

          <button type="button" onClick={blocca} className="btn btn-rosso relative mt-6 w-full" data-cursore="Prenota" data-magnete>
            <Freccia />
            {C.blocca}
          </button>
          <BottoneWhatsApp
            origine="calcolatore"
            testo={C.preventivoWhatsApp}
            messaggio={messaggioPreventivo(scelte, p)}
            className="relative mt-3 w-full !whitespace-normal !px-4 !text-[15px]"
          />
          <p className="relative mt-4 text-center text-[13px] text-cenere">{C.nota}</p>
        </div>
      </div>
    </div>
  );
}
