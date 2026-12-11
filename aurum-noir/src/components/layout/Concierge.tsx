"use client";
import { useEffect, useState } from "react";
import { SITO } from "@/lib/site";
import { t } from "@/i18n";
import { IconaChat, IconaChiudi, IconaWhatsapp } from "../ui/Icone";
import { LeadForm } from "../forms/LeadForm";

/** Pulsante fisso e discreto: WhatsApp o messaggio scritto, per lotti rari, grandi formati, eventi, aziende. */
export function Concierge() {
  const [aperto, setAperto] = useState(false);
  useEffect(() => {
    const apri = () => setAperto(true);
    window.addEventListener("an-concierge", apri);
    return () => window.removeEventListener("an-concierge", apri);
  }, []);
  useEffect(() => {
    if (!aperto) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAperto(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [aperto]);

  const testo = encodeURIComponent("Buongiorno, vorrei parlare con il Concierge di Aurum Noir.");
  return (
    <div className="concierge fixed bottom-4 left-4 z-[45] md:bottom-6 md:left-6">
      {aperto ? (
        <div role="dialog" aria-label={t.concierge.bottone} className="mb-3 w-[min(92vw,360px)] rounded-2xl border border-filetto bg-velluto p-5 shadow-2xl" data-lenis-prevent>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="etichetta text-aurum">Concierge</p>
              <p className="titolo mt-2 text-[26px]">Lotti rari, grandi formati, eventi.</p>
              <p className="mt-2 text-[13px] text-fumo">{SITO.orariConcierge}. Rispondiamo entro un&apos;ora negli orari di apertura.</p>
            </div>
            <button type="button" onClick={() => setAperto(false)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-avorio/15" aria-label="Chiudi il concierge">
              <IconaChiudi className="h-4 w-4" />
            </button>
          </div>
          <a href={`https://wa.me/${SITO.whatsapp}?text=${testo}`} target="_blank" rel="noopener noreferrer" className="cta cta-oro cta-piena mt-4">
            <IconaWhatsapp className="h-5 w-5" /> Scrivici su WhatsApp
          </a>
          <div className="filetto my-4" />
          <LeadForm tipo="concierge" compatto />
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => setAperto((a) => !a)}
        aria-expanded={aperto}
        className="flex h-12 items-center gap-2.5 rounded-full border border-aurum/50 bg-noir/80 pr-5 pl-4 text-[11px] font-medium tracking-[0.18em] text-perla uppercase shadow-lg backdrop-blur-md transition-colors hover:border-perla"
      >
        <IconaChat className="h-5 w-5 text-aurum" />
        <span className="hidden sm:inline">{t.concierge.bottone}</span>
        <span className="sm:hidden">{t.concierge.breve}</span>
      </button>
    </div>
  );
}
