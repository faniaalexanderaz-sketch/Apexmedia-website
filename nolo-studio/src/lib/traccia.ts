"use client";

// Eventi per Meta Pixel e Google (gtag). Partono SOLO dopo il sì ai cookie (Consenso.tsx)
// e solo se su Vercel c'è NEXT_PUBLIC_META_PIXEL_ID (e/o NEXT_PUBLIC_GOOGLE_ADS_ID).

export type Evento =
  | "ClickPrenota" // ogni pulsante "Prenota il tuo sito" (dati.origine dice quale)
  | "AperturaModulo"
  | "PassoModulo" // dati.passo = 1..4
  | "Lead" // invio del modulo
  | "ClickWhatsApp"
  | "CambioPagamento" // dati.modo = "rate" | "subito"
  | "UsoCalcolatore" // prima scelta nel calcolatore (dati.scelta)
  | "PacchettoScelto" // dati.pacchetto + dati.origine (scheda, calcolatore, modulo)
  | "AbbandonoModulo" // modulo chiuso senza invio (dati.passo = dove si è fermato)
  | "FiltroLavori" // dati.filtro
  | "RicercaFAQ"; // dati.testo

type Dati = {
  origine?: string; // sezione da cui parte il clic
  passo?: number;
  pacchetto?: string;
  modo?: string;
  id?: string;
  valore?: number;
  scelta?: string;
  filtro?: string;
  testo?: string;
};

declare global {
  interface Window {
    fbq?: (...a: unknown[]) => void;
    gtag?: (...a: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export const CHIAVE_CONSENSO = "nolo-consenso";

export function haConsenso(): boolean {
  try {
    return JSON.parse(localStorage.getItem(CHIAVE_CONSENSO) || "{}").marketing === true;
  } catch {
    return false;
  }
}

export function traccia(evento: Evento, dati: Dati = {}) {
  if (typeof window === "undefined" || !haConsenso()) return;
  const valore = dati.valore != null ? { value: dati.valore, currency: "EUR" } : {};
  if (window.fbq) {
    if (evento === "Lead") {
      window.fbq("track", "Lead", { ...valore, content_name: dati.pacchetto }, dati.id ? { eventID: dati.id } : undefined);
    } else if (evento === "AperturaModulo") {
      window.fbq("track", "InitiateCheckout", { content_name: dati.pacchetto });
      window.fbq("trackCustom", evento, dati);
    } else if (evento === "ClickWhatsApp") {
      window.fbq("track", "Contact");
    } else {
      window.fbq("trackCustom", evento, dati);
    }
  }
  if (window.gtag) {
    const ads = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
    const etichetta = process.env.NEXT_PUBLIC_GADS_LABEL_LEAD;
    if (evento === "Lead" && ads && etichetta) {
      window.gtag("event", "conversion", { send_to: `${ads}/${etichetta}`, ...valore, transaction_id: dati.id });
    } else {
      window.gtag("event", evento, dati);
    }
  }
}
