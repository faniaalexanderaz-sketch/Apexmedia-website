"use client";

import { track } from "@vercel/analytics";

/**
 * Eventi personalizzati su Vercel Analytics (senza cookie: niente banner).
 * Nota: su Vercel gli eventi personalizzati si vedono con il piano Pro; sul piano
 * gratuito le visite si contano lo stesso, gli eventi no.
 */
export type Evento = "form_submit" | "click_tel" | "click_whatsapp" | "click_coworking" | "promemoria_submit" | "click_prodotto";

export function traccia(evento: Evento, dati?: Record<string, string | number | boolean | null>) {
  try {
    track(evento, dati);
  } catch {
    /* le statistiche non devono mai bloccare un'azione */
  }
}
