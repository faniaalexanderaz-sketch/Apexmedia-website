"use client";

// Eventi di conversione per Meta Pixel e Google Ads.
// Partono SOLO se il visitatore ha accettato i cookie (vedi Consenso.tsx)
// e solo se su Vercel ci sono gli ID: NEXT_PUBLIC_META_PIXEL_ID, NEXT_PUBLIC_GOOGLE_ADS_ID.

export type Evento = "VisitaPrezzi" | "InizioCheckout" | "AcquistoProva" | "Abbonamento" | "Contatto";

type Dati = { valore?: number; piano?: string; id?: string };

declare global {
  interface Window {
    fbq?: (...a: unknown[]) => void;
    gtag?: (...a: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export const CHIAVE_CONSENSO = "ybd-consenso";

export function haConsenso(): boolean {
  try {
    return JSON.parse(localStorage.getItem(CHIAVE_CONSENSO) || "{}").marketing === true;
  } catch {
    return false;
  }
}

const META: Record<Evento, string> = {
  VisitaPrezzi: "ViewContent",
  InizioCheckout: "InitiateCheckout",
  AcquistoProva: "Purchase",
  Abbonamento: "Subscribe",
  Contatto: "Lead",
};

const ETICHETTE_GADS: Partial<Record<Evento, string | undefined>> = {
  AcquistoProva: process.env.NEXT_PUBLIC_GADS_LABEL_PROVA,
  Abbonamento: process.env.NEXT_PUBLIC_GADS_LABEL_ABBONAMENTO,
  InizioCheckout: process.env.NEXT_PUBLIC_GADS_LABEL_CHECKOUT,
};

export function traccia(evento: Evento, dati: Dati = {}) {
  if (typeof window === "undefined" || !haConsenso()) return;
  const valore = dati.valore != null ? { value: dati.valore, currency: "EUR" } : {};
  // eventID uguale a quello mandato dal server (Conversions API): Meta non conta due volte
  if (window.fbq) {
    window.fbq("track", META[evento], { ...valore, content_name: dati.piano }, dati.id ? { eventID: dati.id } : undefined);
  }
  if (window.gtag) {
    const adsId = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
    const etichetta = ETICHETTE_GADS[evento];
    if (adsId && etichetta) {
      window.gtag("event", "conversion", { send_to: `${adsId}/${etichetta}`, ...valore, transaction_id: dati.id });
    } else {
      window.gtag("event", evento, { ...valore, piano: dati.piano });
    }
  }
}
