"use client";

import { HERO } from "@/lib/offerta";
import { traccia } from "@/lib/traccia";

export type DettaglioPrenota = { origine: string; pacchetto?: string; tipo?: string; scelte?: string };

/**
 * Apre il modulo da qualsiasi punto del sito. pacchetto: già scelto se il pulsante sta in una scheda prezzi;
 * tipo e scelte arrivano dal calcolatore (il modulo parte già compilato).
 */
export function apriPrenota(origine: string, pacchetto?: string, extra: { tipo?: string; scelte?: string } = {}) {
  window.dispatchEvent(new CustomEvent<DettaglioPrenota>("nolo-prenota", { detail: { origine, pacchetto, ...extra } }));
}

export function Freccia({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" className={`freccia ${className}`} aria-hidden="true">
      <path d="M3 10h13M11 4.5 16.5 10 11 15.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BottonePrenota({
  origine,
  pacchetto,
  testo = HERO.cta,
  className = "",
  id,
}: {
  origine: string;
  pacchetto?: string;
  testo?: string;
  className?: string;
  id?: string;
}) {
  return (
    <button
      type="button"
      id={id}
      className={`btn btn-rosso ${className}`}
      data-cursore="Prenota"
      data-magnete
      onClick={() => {
        traccia("ClickPrenota", { origine, pacchetto });
        if (pacchetto) traccia("PacchettoScelto", { origine, pacchetto });
        apriPrenota(origine, pacchetto);
      }}
    >
      <Freccia />
      {testo}
    </button>
  );
}

