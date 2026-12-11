"use client";

import { useState } from "react";
import { PROBLEMA_PLUS as P } from "@/lib/offerta";

/**
 * Cursore prima/dopo: a sinistra il sito vecchio, a destra un sito Nolo. Tutto disegnato in CSS, nessun nome vero.
 * Il cursore è un vero <input type="range">: funziona col dito, col mouse e con la tastiera.
 */
export default function PrimaDopo() {
  const [v, setV] = useState(52);
  return (
    <figure className="relative mx-auto w-full max-w-[560px] select-none">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-white/12 bg-notte-2 md:aspect-[5/5]">
        {/* DOPO: sito Nolo */}
        <div className="absolute inset-0 flex flex-col bg-[radial-gradient(ellipse_at_70%_0%,rgb(226_59_51/0.35),transparent_60%),#0b0708] p-[7%]">
          <div className="flex items-center justify-between">
            <span className="titolo largo text-[18px]">BRAND</span>
            <span className="rounded-full bg-rosso px-3 py-1.5 text-[11px] font-extrabold">Prenota</span>
          </div>
          <p className="titolo mt-[12%] text-[clamp(30px,9vw,52px)]">
            Il tuo posto,
            <span className="corsivo rosso block">in 1 tocco.</span>
          </p>
          <p className="mt-3 text-[13px] text-cenere">Chiaro, veloce, fatto per il telefono.</p>
          <div className="mt-auto flex gap-2">
            <span className="flex-1 rounded-full bg-gradient-to-b from-[#f0544b] to-rosso-scuro py-3 text-center text-[13px] font-extrabold">Prenota ora</span>
            <span className="grid w-11 place-items-center rounded-full border border-white/20 text-[11px] font-bold">WA</span>
          </div>
          <ul className="mt-4 flex flex-col gap-1.5 text-[12px] font-bold">
            {P.dopo.righe.map((r) => (
              <li key={r} className="flex items-center gap-2">
                <span className="text-rosso">✓</span>
                {r}
              </li>
            ))}
          </ul>
        </div>

        {/* PRIMA: sito vecchio, ritagliato dal cursore */}
        <div className="absolute inset-0 flex flex-col bg-[#d8d6cf] p-[5%] font-serif text-[#222]" style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }}>
          <div className="border-b-2 border-[#3355aa] pb-1 text-[10px] text-[#3355aa] underline">Home | Chi siamo | Servizi | Contatti | Dove siamo | News</div>
          <p className="mt-3 text-center text-[15px] font-bold text-[#880000]">BENVENUTI NEL NOSTRO SITO INTERNET</p>
          <div className="mx-auto mt-3 grid h-[22%] w-[70%] place-items-center border border-dashed border-[#999] bg-[#eee] text-[10px] text-[#888]">
            immagine non disponibile
          </div>
          <p className="mt-3 text-[8px] leading-tight">
            La nostra azienda opera nel settore da molti anni offrendo alla clientela un servizio di qualità con professionalità e
            cortesia. Per maggiori informazioni contattateci al numero indicato nella pagina contatti oppure inviate un fax.
          </p>
          <p className="mt-2 text-[8px] leading-tight">Sito ottimizzato per una risoluzione di 1024×768. Ultimo aggiornamento: anni fa.</p>
          <div className="mt-auto flex items-center gap-2 text-[11px] text-[#555]">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#999] border-t-transparent motion-reduce:animate-none" />
            Caricamento in corso...
          </div>
          <ul className="mt-3 flex flex-col gap-1 font-sans text-[12px] font-bold text-[#880000]">
            {P.prima.righe.map((r) => (
              <li key={r}>✕ {r}</li>
            ))}
          </ul>
        </div>

        {/* etichette */}
        <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white" style={{ opacity: v > 18 ? 1 : 0 }}>
          {P.prima.etichetta}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-rosso px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em]" style={{ opacity: v < 82 ? 1 : 0 }}>
          {P.dopo.etichetta}
        </span>

        {/* maniglia */}
        <div className="pointer-events-none absolute inset-y-0 w-[2px] bg-white shadow-[0_0_14px_#E23B33]" style={{ left: `${v}%` }}>
          <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-rosso text-[13px] font-extrabold shadow-[0_0_24px_rgb(226_59_51/0.9)]">
            ‹ ›
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={v}
          onChange={(e) => setV(Number(e.target.value))}
          aria-label={`${P.trascina}: ${P.prima.etichetta} / ${P.dopo.etichetta}`}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0 [touch-action:pan-y]"
        />
      </div>
      <figcaption className="mt-3 text-center text-[13px] font-bold uppercase tracking-[0.2em] text-cenere">← {P.trascina} →</figcaption>
    </figure>
  );
}
