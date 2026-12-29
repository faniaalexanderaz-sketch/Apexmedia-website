/* Misurazione: eventi e-commerce nel formato GA4, messi nel dataLayer.
   Google Tag Manager si carica solo dopo «Accetta» e solo sul dominio vero (vedi Cookie.tsx):
   prima di allora gli eventi restano in coda nel browser e non partono verso nessuno. */

export interface Articolo { item_id: string; item_name: string; item_variant?: string; price: number; quantity: number }

declare global {
  interface Window { dataLayer?: unknown[] }
}

export function evento(nome: string, ecommerce?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  if (ecommerce) window.dataLayer.push({ ecommerce: null }); // azzera l'oggetto precedente, come chiede GA4
  window.dataLayer.push(ecommerce ? { event: nome, ecommerce: { currency: "EUR", ...ecommerce } } : { event: nome });
}
