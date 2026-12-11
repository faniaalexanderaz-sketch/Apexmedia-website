"use client";
// Eventi e-commerce verso GA4 (gtag) e Meta (Pixel + Conversions API dal server).
// Partono solo con il consenso: analisi per GA4, marketing per Meta (vedi CookieConsent).

export type EventoEcommerce = "view_item" | "add_to_cart" | "begin_checkout" | "purchase" | "generate_lead";

export interface Articolo {
  item_id: string;
  item_name: string;
  item_category?: string;
  item_variant?: string;
  price: number; // euro
  quantity: number;
}

declare global {
  interface Window {
    gtag?: (...a: unknown[]) => void;
    fbq?: (...a: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export const CHIAVE_CONSENSO = "an-consenso-v1";
export interface Consenso {
  analisi: boolean;
  marketing: boolean;
  data: string;
}

export function leggiConsenso(): Consenso | null {
  try {
    const c = JSON.parse(localStorage.getItem(CHIAVE_CONSENSO) || "null");
    return c && typeof c === "object" ? c : null;
  } catch {
    return null;
  }
}

const META: Record<EventoEcommerce, string> = {
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  begin_checkout: "InitiateCheckout",
  purchase: "Purchase",
  generate_lead: "Lead",
};

function idEvento() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
}

function cookie(nome: string) {
  return document.cookie.split("; ").find((c) => c.startsWith(nome + "="))?.split("=")[1];
}

export function traccia(
  evento: EventoEcommerce,
  dati: { valore?: number; articoli?: Articolo[]; transazione?: string; email?: string; tipoLead?: string } = {},
) {
  if (typeof window === "undefined") return;
  const c = leggiConsenso();
  if (!c) return;
  const valore = dati.valore ?? dati.articoli?.reduce((s, a) => s + a.price * a.quantity, 0);

  if (c.analisi && window.gtag) {
    window.gtag("event", evento, {
      currency: "EUR",
      value: valore,
      items: dati.articoli,
      ...(dati.transazione ? { transaction_id: dati.transazione } : {}),
      ...(dati.tipoLead ? { lead_type: dati.tipoLead } : {}),
    });
  }

  if (c.marketing) {
    const eventId = idEvento();
    const custom = {
      currency: "EUR",
      value: valore,
      content_ids: dati.articoli?.map((a) => a.item_id),
      content_type: "product",
      contents: dati.articoli?.map((a) => ({ id: a.item_id, quantity: a.quantity, item_price: a.price })),
    };
    window.fbq?.("track", META[evento], custom, { eventID: eventId });
    // Conversions API: stesso event_id, Meta deduplica
    const corpo = JSON.stringify({
      evento: META[evento],
      eventId,
      url: location.href,
      custom,
      email: dati.email,
      fbp: cookie("_fbp"),
      fbc: cookie("_fbc"),
    });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/capi", new Blob([corpo], { type: "application/json" }));
    else fetch("/api/capi", { method: "POST", body: corpo, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
  }
}

export function articoloDa(r: { slug: string; nome: string; categoria?: string; variante?: string; prezzo: number; qta?: number }): Articolo {
  return {
    item_id: r.slug,
    item_name: r.nome,
    item_category: r.categoria,
    item_variant: r.variante,
    price: r.prezzo / 100,
    quantity: r.qta ?? 1,
  };
}
