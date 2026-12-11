"use client";

import { useEffect, useRef, useState } from "react";
import { BottonePrenota } from "../Prenota";
import { BottoneWhatsApp } from "../WhatsApp";
import { Spunta } from "../Spunta";
import Rullo from "../effetti/Rullo";
import Bozza from "../Bozza";
import {
  ANTICIPO,
  GARANZIA,
  OBIEZIONI,
  PACCHETTI,
  PACCHETTI_UI,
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

      <Rassicura />
      <div className="wrap">
        <Confronta />
      </div>

      <div className="wrap mt-12 text-center md:mt-16">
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
        furba ? "riquadro-rosso bordo-gira z-10 md:scale-[1.04] md:py-10" : "riquadro"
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
              <Rullo valore={p.rata} className="titolo largo text-[64px] leading-[0.85] md:text-[72px]" />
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
              <Rullo valore={p.subito} className="titolo largo text-[64px] leading-[0.85] md:text-[72px]" />
              <span className="pb-1 text-[16px] font-bold leading-tight">
                €<span className="block text-[13px] font-medium text-cenere">una volta sola</span>
              </span>
            </p>
            <p key="risparmio" className="mt-3 inline-flex items-center gap-2 self-start rounded-full border border-rosso/60 bg-rosso/15 px-3 py-1.5 text-[14px] font-bold motion-safe:animate-[scoppio_.6s_cubic-bezier(.22,1.6,.36,1)]">
              {PACCHETTI_UI.risparmiSubito} <span className="rosso">{euro(risparmio(p))}</span>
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
      <BottoneWhatsApp
        origine={`scheda-${p.id}`}
        testo={PACCHETTI_UI.domanda}
        messaggio={PACCHETTI_UI.messaggioDomanda(p)}
        className="mt-2.5 w-full !min-h-12 !border-transparent !bg-transparent !text-[15px] !text-cenere"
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

export { Spunta };

/** Tabella "Confronta i pacchetti": si apre con un tocco, una spunta per voce. */
function Confronta() {
  // Ogni voce entra dal pacchetto in cui compare la prima volta e resta in quelli sopra
  const righe = PACCHETTI.flatMap((p, i) => p.voci.map((v) => ({ v, da: i })));
  // La tabella si costruisce solo quando la apri: pagina più leggera all'arrivo
  const [aperta, setAperta] = useState(false);
  return (
    <details className="riquadro group mx-auto mt-10 max-w-[980px] overflow-hidden" onToggle={(e) => setAperta(e.currentTarget.open)}>
      <summary className="flex min-h-[64px] items-center justify-between gap-4 px-5 text-[17px] font-bold md:px-8">
        {PACCHETTI_UI.confronta}
        <span className="piu grid h-9 w-9 flex-none place-items-center rounded-full border border-rosso/70 text-rosso" aria-hidden="true">
          <svg viewBox="0 0 20 20" width="14" height="14">
            <path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </span>
      </summary>
      {aperta && (
      <div className="max-h-[70vh] overflow-auto border-t border-white/10" data-lenis-prevent>
        <table className="w-full border-collapse text-left text-[14px] md:text-[15px]">
          <caption className="sr-only">Cosa c&apos;è in ogni pacchetto</caption>
          <thead className="sticky top-0 bg-notte-2">
            <tr>
              <th className="px-4 py-3 md:px-8" />
              {PACCHETTI.map((p) => (
                <th key={p.id} scope="col" className={`w-[18%] px-1 py-3 text-center text-[11px] font-extrabold uppercase tracking-[0.1em] md:text-[13px] ${p.id === PACCHETTO_CONSIGLIATO ? "text-rosso" : "text-cenere"}`}>
                  {p.nome}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {righe.map((r) => (
              <tr key={r.v} className="border-t border-white/8">
                <th scope="row" className="px-4 py-3 font-medium leading-snug md:px-8">
                  {r.v}
                </th>
                {PACCHETTI.map((p, i) => (
                  <td key={p.id} className="text-center">
                    {i >= r.da ? <Spunta className="!mt-0 inline-block" /> : <span className="text-white/25" aria-label="No">—</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </details>
  );
}

/** Le 3 obiezioni proprio sotto i prezzi, più la garanzia (solo in anteprima finché non è confermata). */
function Rassicura() {
  return (
    <div className="wrap mt-10 grid gap-3 md:grid-cols-3">
      {OBIEZIONI.map((o) => (
        <div key={o.d} className="riquadro p-5" data-sale>
          <p className="text-[17px] font-bold">{o.d}</p>
          <p className="mt-2 text-[15px] leading-relaxed text-cenere">{o.r}</p>
        </div>
      ))}
      {GARANZIA.daConfermare ? (
        <div className="md:col-span-3">
          <Bozza>
            <Garanzia />
          </Bozza>
        </div>
      ) : (
        <div className="md:col-span-3">
          <Garanzia />
        </div>
      )}
    </div>
  );
}

function Garanzia() {
  return (
    <div className="riquadro-rosso flex items-center gap-5 p-6 md:p-8">
      <span className="grid h-16 w-16 flex-none place-items-center rounded-full border-2 border-rosso text-rosso shadow-[0_0_24px_rgb(226_59_51/0.6)]" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
          <path d="m8.5 12 2.5 2.5 4.5-5" />
        </svg>
      </span>
      <span>
        <span className="titolo block text-[clamp(24px,5vw,34px)]">{GARANZIA.titolo}</span>
        <span className="mt-2 block text-[16px] text-cenere">{GARANZIA.testo}</span>
      </span>
    </div>
  );
}
