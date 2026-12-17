"use client";

import { useDopoHero } from "@/lib/useDopoHero";

/** Da computer: bollino fisso in basso a destra che porta alla prenotazione della videochiamata. */
export function BottoneTest() {
  const show = useDopoHero([
    "#videochiamata",
    "#test",
    "#contatti",
    "[data-footer]",
  ]);

  return (
    <a
      href="#videochiamata"
      inert={!show}
      data-track="click_cta"
      data-track-posizione="bollino-videochiamata"
      className={`fixed bottom-6 right-6 z-40 hidden aspect-square w-[164px] -rotate-[9deg] place-content-center rounded-full border-[3px] border-ink bg-sole text-center text-ink shadow-[6px_6px_0_var(--ink)] transition-all duration-300 hover:rotate-0 lg:grid ${show ? "scale-100 opacity-100" : "pointer-events-none scale-50 opacity-0"}`}
    >
      <span className="font-display text-[15px] leading-none">
        Gratis, 20 minuti
      </span>
      <span className="font-display text-[26px] leading-[0.95]">
        Prenota la
        <br />
        videocall
      </span>
      <span className="font-display text-[15px] leading-none">
        Scegli il giorno →
      </span>
    </a>
  );
}
