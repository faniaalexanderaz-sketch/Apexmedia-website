"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/* Conta le visite al sito Apex senza cookie: alla prima pagina della visita capisce da
   dove arriva (Google, annunci, social, diretto) e lo tiene solo finché la scheda è aperta.
   Non conta lo Studio e non conta il titolare (lo Studio lo segna su questo browser). */

const CHIAVE = "apex-visita";
type Visita = { sorgente: string };

function sorgente(): string {
  const q = new URLSearchParams(window.location.search);
  const src = (q.get("utm_source") ?? "").toLowerCase(), med = (q.get("utm_medium") ?? "").toLowerCase();
  if (q.has("gclid") || q.has("gbraid") || q.has("wbraid") || (src === "google" && /cpc|ppc|paid|ads/.test(med))) return "google_ads";
  if (/instagram|ig|facebook|fb|meta|tiktok|linkedin/.test(src) || q.has("fbclid")) return "social";
  if (src) return "altro";
  let ref = "";
  try { ref = document.referrer ? new URL(document.referrer).hostname : ""; } catch { /* niente */ }
  if (!ref || ref === window.location.hostname) return "diretto";
  if (/google\.|bing\.|duckduckgo\.|yahoo\.|ecosia\./.test(ref)) return "google";
  if (/instagram|facebook|fb\.|tiktok|linkedin|t\.co|x\.com|whatsapp/.test(ref)) return "social";
  return "altro";
}

function escluso(): boolean {
  try { return localStorage.getItem("apex-titolare") === "1"; } catch { return false; }
}

/** Manda un evento al contatore del sito (pagina vista o contatto). */
export function contaSulSito(evento: string, nuova = false) {
  if (typeof window === "undefined" || escluso()) return;
  if (/^\/(studio|admin|jenny)(\/|$)/.test(window.location.pathname)) return;
  let v: Visita | null = null;
  try { v = JSON.parse(sessionStorage.getItem(CHIAVE) ?? "null"); } catch { /* niente */ }
  const corpo = JSON.stringify({
    evento, pagina: window.location.pathname, nuova, sorgente: v?.sorgente ?? sorgente(),
    dispositivo: window.matchMedia("(pointer: coarse)").matches ? "mobile" : "desktop",
  });
  try {
    if (!navigator.sendBeacon?.("/api/track/sito", new Blob([corpo], { type: "text/plain" }))) void fetch("/api/track/sito", { method: "POST", body: corpo, keepalive: true });
  } catch { /* il conteggio non deve mai rompere il sito */ }
}

export function VisiteSito() {
  const pagina = usePathname();
  useEffect(() => {
    if (escluso() || /^\/(studio|admin|jenny)(\/|$)/.test(pagina)) return;
    let nuova = false;
    try {
      if (!sessionStorage.getItem(CHIAVE)) { sessionStorage.setItem(CHIAVE, JSON.stringify({ sorgente: sorgente() })); nuova = true; }
    } catch { nuova = true; }
    contaSulSito("pagina", nuova);
  }, [pagina]);
  return null;
}
