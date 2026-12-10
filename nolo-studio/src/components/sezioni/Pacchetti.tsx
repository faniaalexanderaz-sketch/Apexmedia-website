"use client";

import { useEffect, useRef, useState } from "react";
import { BottonePrenota } from "../Prenota";
import {
  ANTICIPO,
  PACCHETTI,
  PACCHETTO_CONSIGLIATO,
  RATE,
  SEMPRE_INCLUSI,
  SPINTA_CRESCITA,
  euro,
  risparmio,
  totaleRate,
  type Pacchetto,
} from "@/lib/offerta";
import { traccia } from "@/lib/traccia";

type Modo = "rate" | "subito";

export default function Pacchetti() {
  const [modo, setModo] = useState<Modo>("rate");
  const scorri = useRef<HTMLDivElement>(null);

  // Sul telefono la scheda del mezzo (Crescita) parte al centro dello scorrimento
  useEffect(() => {
    const s = scorri.current;
    const centro = s?.querySelector<HTMLElement>(`[data-id="${PACCHETTO_CONSIGLIATO}"]`);
    if (s && centro && s.scrollWidth > s.clientWidth) {
      s.scrollLeft = centro.offsetLeft - (s.clientWidth - centro.offsetWidth) / 2;
    }
  }, []);

  function cambia(m: Modo) {
    if (m === modo) return;
    setModo(m);
    document.documentElement.setAttribute("data-pagamento", m);
    traccia("CambioPagamento", { modo: m });
  }

  return (
    <>
      <div className="wrap flex justify-center">
        <div role="radiogroup" aria-label="Come vuoi pagare" className="relative grid grid-cols-2 rounded-full border border-white/12 bg-white/[0.04] p-1.5">
          <span
            aria-hidden="true"
            className="absolute inset-y-1.5 left-1.5 w-[calc(50%-6px)] rounded-full bg-gradient-to-b from-rosso to-rosso-scuro shadow-[0_6px_20px_-4px_rgb(226_59_51/0.8)] transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)]"
            style={{ transform: modo === "subito" ? "translateX(100%)" : "none" }}
          />
          {(["rate", "subito"] as Modo[]).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={modo === m}
              onClick={() => cambia(m)}
              className={`relative min-h-12 rounded-full px-6 text-[15px] font-bold transition-colors md:px-9 ${modo === m ? "text-white" : "text-cenere"}`}
            >
              {m === "rate" ? "A rate" : "Pago subito"}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={scorri}
        className="scorri mt-10 gap-4 px-[max(16px,calc((100vw-var(--wrap))/2))] pb-6 pt-8 md:mx-auto md:grid md:max-w-[1280px] md:grid-cols-3 md:items-center md:gap-5 md:overflow-visible md:px-10"
      >
        {PACCHETTI.map((p) => (
          <Scheda key={p.id} p={p} modo={modo} />
        ))}
      </div>

      <div className="wrap mt-8 text-center md:mt-12">
        <p className="titolo text-[clamp(26px,5.4vw,40px)]">{SEMPRE_INCLUSI.titolo}</p>
        <p className="mt-3 text-[17px] text-cenere">
          <span className="rosso font-bold">{SEMPRE_INCLUSI.testo.split(":")[0]}:</span>
          {SEMPRE_INCLUSI.testo.split(":").slice(1).join(":")}
        </p>
      </div>
    </>
  );
}

function Scheda({ p, modo }: { p: Pacchetto; modo: Modo }) {
  const furba = p.id === PACCHETTO_CONSIGLIATO;
  const [tutti, setTutti] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const visibili = tutti || !p.visibili ? p.voci : p.voci.slice(0, p.visibili);

  // Leggero inclinamento 3D sotto il dito o il mouse
  function muovi(e: React.PointerEvent) {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(1000px) rotateY(${x * 6}deg) rotateX(${-y * 5}deg)${furba ? " scale(1.04)" : ""}`;
    el.style.setProperty("--lx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--ly", `${(y + 0.5) * 100}%`);
  }
  function lascia() {
    if (ref.current) ref.current.style.transform = "";
  }

  return (
    <article
      ref={ref}
      data-id={p.id}
      onPointerMove={muovi}
      onPointerLeave={lascia}
      onPointerCancel={lascia}
      className={`relative flex w-[86vw] max-w-[400px] flex-col rounded-[28px] p-6 transition-transform duration-300 ease-out [transform-style:preserve-3d] md:w-auto md:max-w-none md:p-8 ${
        furba ? "riquadro-rosso z-10 md:scale-[1.04] md:py-10" : "riquadro"
      }`}
    >
      {/* luce che segue il dito */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-60 [background:radial-gradient(400px_circle_at_var(--lx,50%)_var(--ly,0%),rgb(255_255_255/0.06),transparent_40%)]"
      />
      {furba && (
        <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-b from-[#f0544b] to-rosso-scuro px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.25em] shadow-[0_6px_20px_-4px_rgb(226_59_51/0.9)]">
          {p.etichetta}
        </span>
      )}
      <h3 className={`titolo largo text-[34px] md:text-[38px] ${furba ? "rosso" : ""}`}>{p.nome}</h3>
      <p className="mt-3 min-h-[3.1em] text-[16px] leading-snug text-cenere">{p.perChi}</p>

      <div className="mt-6 border-t border-white/10 pt-6">
        {furba && <p className="mb-3 text-[14px] font-bold text-white">{SPINTA_CRESCITA}.</p>}
        {modo === "rate" ? (
          <>
            <p className="flex items-end gap-2">
              <span className="titolo largo text-[64px] leading-[0.85] md:text-[72px]">{p.rata}</span>
              <span className="pb-1 text-[16px] font-bold leading-tight">
                €/mese
                <span className="block text-[13px] font-medium text-cenere">per {RATE} mesi</span>
              </span>
            </p>
            <p className="mt-3 text-[15px] text-cenere">
              + {euro(ANTICIPO)} per partire · totale {euro(totaleRate(p))}
            </p>
            <p className="mt-1 text-[15px]">
              oppure <b>{euro(p.subito)} subito</b> e risparmi <span className="rosso font-bold">{euro(risparmio(p))}</span>
            </p>
          </>
        ) : (
          <>
            <p className="flex items-end gap-2">
              <span className="titolo largo text-[64px] leading-[0.85] md:text-[72px]">{p.subito}</span>
              <span className="pb-1 text-[16px] font-bold leading-tight">
                €<span className="block text-[13px] font-medium text-cenere">una volta sola</span>
              </span>
            </p>
            <p className="mt-3 text-[15px] text-cenere">
              Risparmi <span className="rosso font-bold">{euro(risparmio(p))}</span> rispetto alle rate
            </p>
            <p className="mt-1 text-[15px] text-cenere">
              oppure {euro(ANTICIPO)} + {RATE} rate da {euro(p.rata)}
            </p>
          </>
        )}
      </div>

      <BottonePrenota
        origine={`scheda-${p.id}`}
        pacchetto={p.id}
        testo={`Prenota ${p.nome}`}
        className={`mt-6 w-full ${furba ? "" : "!bg-none !bg-white/[0.06] !shadow-none border border-white/15"}`}
      />

      <div className="mt-7 flex-1">
        {p.base && <p className="mb-3 text-[13px] font-bold uppercase tracking-[0.18em] text-rosso">{p.base}</p>}
        <ul className="flex flex-col gap-2.5 text-[15px] leading-snug">
          {visibili.map((v) => (
            <li key={v} className="flex gap-3">
              <Spunta />
              <span>{v}</span>
            </li>
          ))}
        </ul>
        {p.visibili && p.voci.length > p.visibili && (
          <button
            type="button"
            aria-expanded={tutti}
            onClick={() => setTutti((t) => !t)}
            className="mt-4 flex min-h-11 items-center gap-2 text-[15px] font-bold text-rosso"
          >
            {tutti ? "Mostra meno" : `Vedi tutti i ${p.voci.length} servizi`}
            <span className={`transition-transform ${tutti ? "rotate-180" : ""}`} aria-hidden="true">
              ↓
            </span>
          </button>
        )}
      </div>
    </article>
  );
}

export function Spunta({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" className={`mt-0.5 flex-none text-rosso drop-shadow-[0_0_6px_rgb(226_59_51/0.6)] ${className}`} aria-hidden="true">
      <path d="m4 10.5 4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
