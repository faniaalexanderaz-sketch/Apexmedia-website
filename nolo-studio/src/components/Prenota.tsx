"use client";

import { HERO } from "@/lib/offerta";
import { traccia } from "@/lib/traccia";

/** Apre il modulo da qualsiasi punto del sito. pacchetto: già scelto se il pulsante sta in una scheda prezzi. */
export function apriPrenota(origine: string, pacchetto?: string) {
  window.dispatchEvent(new CustomEvent("nolo-prenota", { detail: { origine, pacchetto } }));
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
      onClick={() => {
        traccia("ClickPrenota", { origine, pacchetto });
        apriPrenota(origine, pacchetto);
      }}
    >
      <Freccia />
      {testo}
    </button>
  );
}

