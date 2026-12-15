"use client";

import { useDopoHero } from "@/lib/useDopoHero";

/** Da computer: bollino fisso in basso a destra che riporta al test mentre si scorre. */
export function BottoneTest() {
  const show = useDopoHero(["#test", "#contatti", "[data-footer]"]);

  return (
    <a
      href="#test"
      inert={!show}
      data-track="click_cta"
      data-track-posizione="bottone-test"
      className={`fixed bottom-6 right-6 z-40 hidden aspect-square w-[164px] -rotate-[9deg] place-content-center rounded-full border-[3px] border-ink bg-sole text-center text-ink shadow-[6px_6px_0_var(--ink)] transition-all duration-300 hover:rotate-0 lg:grid ${show ? "scale-100 opacity-100" : "pointer-events-none scale-50 opacity-0"}`}
    >
      <span className="font-display text-[15px] leading-none">Quale pacchetto?</span>
      <span className="font-display text-[30px] leading-[0.95]">Fai il test</span>
      <span className="font-display text-[15px] leading-none">1 minuto →</span>
    </a>
  );
}
