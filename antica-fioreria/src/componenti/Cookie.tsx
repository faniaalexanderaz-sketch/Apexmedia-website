"use client";

/* Avviso cookie con «Rifiuta» e «Accetta» di pari evidenza, e Consent Mode v2 di Google.
   - Prima della scelta: tutto negato, nessuno script di terze parti caricato.
   - «Accetta»: consenso aggiornato e Google Tag Manager caricato.
   - Google Tag Manager parte solo sul dominio vero: dalle anteprime non arriva nessun dato a Google.
   La scelta si salva con la stessa chiave del sito precedente, così chi ha già risposto non viene richiesto. */
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { CHIAVE_COOKIE } from "@/lib/cookie";

const CHIAVE = CHIAVE_COOKIE;
const GTM_ID = "GTM-5JS4GCQ9";
const DOMINI_VERI = ["anticafioreriadelcentro.it", "www.anticafioreriadelcentro.it"];
const EVENTO = "afc:cookie";

type Scelta = "accettato" | "rifiutato" | null;

function gtag(...args: unknown[]) {
  window.dataLayer = window.dataLayer || [];
  // Consent Mode vuole l'oggetto "arguments", non un array
  // eslint-disable-next-line prefer-rest-params, @typescript-eslint/no-unused-vars
  (function (..._a: unknown[]) { window.dataLayer!.push(arguments); })(...args);
}
function consenso(v: "granted" | "denied", tipo: "default" | "update") {
  gtag("consent", tipo, {
    ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v,
    ...(tipo === "default" ? { wait_for_update: 500 } : {}),
  });
}
let gtmCaricato = false;
function caricaGTM() {
  if (gtmCaricato || !DOMINI_VERI.includes(location.hostname)) return;
  gtmCaricato = true;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM_ID;
  document.head.appendChild(s);
}

function segna(deciso: boolean) {
  if (deciso) document.documentElement.dataset.cookie = "deciso";
  else delete document.documentElement.dataset.cookie;
}

export function AvvisoCookie() {
  const [aperto, setAperto] = useState(true);
  const percorso = usePathname();

  useEffect(() => {
    let scelta: Scelta = null;
    try { const v = localStorage.getItem(CHIAVE); scelta = v === "accettato" || v === "rifiutato" ? v : null; } catch { /* niente */ }
    consenso("denied", "default");
    if (scelta === "accettato") { consenso("granted", "update"); caricaGTM(); }
    if (scelta) setAperto(false);
    const riapri = () => { segna(false); setAperto(true); };
    window.addEventListener(EVENTO, riapri);
    return () => window.removeEventListener(EVENTO, riapri);
  }, []);

  // conteggio visite interno, senza cookie e senza dati personali (lo legge il pannello della bottega)
  useEffect(() => {
    try { navigator.sendBeacon?.("/api/track", JSON.stringify({ percorso })); } catch { /* niente */ }
  }, [percorso]);

  function scegli(v: Exclude<Scelta, null>) {
    try { localStorage.setItem(CHIAVE, v); } catch { /* niente */ }
    consenso(v === "accettato" ? "granted" : "denied", "update");
    if (v === "accettato") caricaGTM();
    segna(true);
    setAperto(false);
  }

  if (!aperto) return null;
  return (
    <section className="cookie" role="region" aria-label="Preferenze sui cookie">
      <p>Usiamo cookie tecnici per far funzionare carrello e ordini. Solo se accetti, usiamo anche quelli di Google per misurare le visite e le campagne. <a href="/cookie">Leggi la pagina sui cookie</a>.</p>
      <div className="cookie__azioni">
        <button type="button" className="pulsante pulsante--linea" onClick={() => scegli("rifiutato")}>Rifiuta</button>
        <button type="button" className="pulsante pulsante--linea" onClick={() => scegli("accettato")}>Accetta</button>
      </div>
    </section>
  );
}

export function PreferenzeCookie() {
  return <button type="button" className="piede__bottone" onClick={() => window.dispatchEvent(new Event(EVENTO))}>Preferenze sui cookie</button>;
}
