"use client";

import { useEffect, useId, useState } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { CHIAVE_CONSENSO, EVENTO_STRUMENTI, leggiConsenso, scriviConsenso, type Consenso } from "@/lib/consenso";

const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID ?? "";
const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "";
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "";

/** Cosa c'è da accendere, per categoria. Una categoria senza strumenti non viene chiesta. */
const STATISTICHE = [GA4_ID && "Google Analytics"].filter(Boolean) as string[];
const PUBBLICITA = [ADS_ID && "Google Ads", PIXEL_ID && "il pixel di Meta"].filter(Boolean) as string[];
const elenco = (v: string[]) => (v.length < 2 ? v.join("") : `${v.slice(0, -1).join(", ")} e ${v[v.length - 1]}`);

function loadScript(src: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

const configurati = new Set<string>();
let googleCaricato = false;

/**
 * Google Consent Mode v2. Prima di qualsiasi scelta è tutto negato: non si carica nessuno script e non si scrive nessun cookie.
 * gtag deve mettere in coda l'oggetto `arguments` (non un array), altrimenti Google ignora i comandi.
 */
function consensoPredefinito() {
  if (!(GA4_ID || ADS_ID) || window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    wait_for_update: 500,
  });
}

/** Applica la scelta: aggiorna il consenso di Google e carica solo gli strumenti accettati. */
function applica(c: Consenso | null) {
  const analytics = Boolean(GA4_ID) && Boolean(c?.statistiche);
  const ads = Boolean(ADS_ID) && Boolean(c?.pubblicita);
  const meta = Boolean(PIXEL_ID) && Boolean(c?.pubblicita);

  if (GA4_ID || ADS_ID) {
    consensoPredefinito();
    if (c) {
      const p = c.pubblicita ? "granted" : "denied";
      window.gtag?.("consent", "update", {
        analytics_storage: c.statistiche ? "granted" : "denied",
        ad_storage: p,
        ad_user_data: p,
        ad_personalization: p,
      });
    }
    if (analytics || ads) {
      if (!googleCaricato) window.gtag?.("js", new Date());
      if (analytics && !configurati.has(GA4_ID)) {
        configurati.add(GA4_ID);
        window.gtag?.("config", GA4_ID, { anonymize_ip: true });
      }
      if (ads && !configurati.has(ADS_ID)) {
        configurati.add(ADS_ID);
        window.gtag?.("config", ADS_ID);
      }
      if (!googleCaricato) {
        googleCaricato = true;
        loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(analytics ? GA4_ID : ADS_ID)}`);
      }
    }
  }

  if (meta && !window.fbq) {
    type Fbq = ((...args: unknown[]) => void) & {
      queue?: unknown[][];
      loaded?: boolean;
      version?: string;
    };
    const queue: unknown[][] = [];
    const fbq: Fbq = (...args: unknown[]) => {
      queue.push(args);
    };
    fbq.queue = queue;
    fbq.loaded = true;
    fbq.version = "2.0";
    window.fbq = fbq;
    window.fbq("init", PIXEL_ID);
    window.fbq("track", "PageView");
    loadScript("https://connect.facebook.net/en_US/fbevents.js");
  }

  window.__apexStrumenti = { analytics, ads, meta };
  window.dispatchEvent(new Event(EVENTO_STRUMENTI));
}

/**
 * Banner cookie: compare solo se c’è almeno un ID configurato e l’utente non ha ancora scelto.
 * Accetta, Rifiuta e Scegli hanno la stessa evidenza. La scelta si cambia dalla pagina privacy.
 */
export function ConsentBanner() {
  const uid = useId();
  const pathname = usePathname();
  const pannello = /^\/(admin|jenny|login|stampa)(\/|$)/.test(pathname ?? "");
  const enabled = Boolean(GA4_ID || PIXEL_ID || ADS_ID);
  const [choice, setChoice] = useState<Consenso | null | "unknown">("unknown");
  const [scegli, setScegli] = useState(false);
  const [statistiche, setStatistiche] = useState(false);
  const [pubblicita, setPubblicita] = useState(false);

  useEffect(() => {
    const c = enabled ? leggiConsenso() : null;
    applica(c);
    if (!enabled) return;
    // La scelta vive in localStorage: va letta dopo l’idratazione per non creare differenze col server
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setChoice(c);
    const onReset = () => {
      setScegli(false);
      setChoice(null);
    };
    window.addEventListener("apex-consent-reset", onReset);
    return () => window.removeEventListener("apex-consent-reset", onReset);
  }, [enabled]);

  if (!enabled || choice !== null) return null;

  const decide = (c: Consenso) => {
    scriviConsenso(c);
    setChoice(c);
    applica(c);
  };

  if (pannello) return null;
  return (
    <div
      role="dialog"
      aria-labelledby="consent-title"
      className="fixed inset-x-0 bottom-0 z-[60] mx-auto max-h-[calc(100svh-2rem)] overflow-y-auto border-t border-ink/15 bg-surface p-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:inset-x-6 sm:bottom-6 sm:ml-auto sm:mr-0 sm:max-w-[560px] sm:border sm:p-5 lg:right-12"
    >
      {/* Sul telefono il riquadro è basso: non deve coprire il tasto principale della pagina */}
      <p id="consent-title" className="label-mono sr-only text-ink/60 sm:not-sr-only">
        Cookie
      </p>
      <p className="text-[13px] leading-snug text-ink/85 sm:mt-2 sm:text-[15px] sm:leading-relaxed">
        <span className="sm:hidden">
          Se accetti, misuriamo le campagne con{" "}
          {elenco([...STATISTICHE, ...PUBBLICITA])}. Dettagli nella pagina{" "}
        </span>
        <span className="hidden sm:inline">
          Usiamo statistiche senza cookie. Se accetti, attiviamo anche{" "}
          {elenco([...STATISTICHE, ...PUBBLICITA])} per misurare le campagne.
          Puoi cambiare idea dalla pagina{" "}
        </span>
        <a href="/privacy" className="u-link font-medium text-ink">
          privacy
        </a>
        .
      </p>

      {scegli && (
        <fieldset className="mt-3 border-t border-ink/15 pt-1">
          <legend className="sr-only">Scegli cosa attivare</legend>
          {STATISTICHE.length > 0 && (
            <label htmlFor={`${uid}-s`} className="flex min-h-12 cursor-pointer items-center gap-3 border-b border-ink/15 py-2 text-[15px] leading-snug text-ink">
              <input
                id={`${uid}-s`}
                type="checkbox"
                checked={statistiche}
                onChange={(e) => setStatistiche(e.target.checked)}
                className="size-5 shrink-0 accent-[var(--ink)]"
              />
              <span>
                <strong>Statistiche</strong>: {elenco(STATISTICHE)}
              </span>
            </label>
          )}
          {PUBBLICITA.length > 0 && (
            <label htmlFor={`${uid}-p`} className="flex min-h-12 cursor-pointer items-center gap-3 border-b border-ink/15 py-2 text-[15px] leading-snug text-ink">
              <input
                id={`${uid}-p`}
                type="checkbox"
                checked={pubblicita}
                onChange={(e) => setPubblicita(e.target.checked)}
                className="size-5 shrink-0 accent-[var(--ink)]"
              />
              <span>
                <strong>Pubblicità</strong>: {elenco(PUBBLICITA)}
              </span>
            </label>
          )}
        </fieldset>
      )}

      <div className="mt-2.5 flex gap-2 sm:mt-4 sm:gap-3">
        <Button
          variant="secondary"
          size="sm"
          className="flex-1"
          onClick={() => decide({ statistiche: true, pubblicita: true })}
        >
          Accetta
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="flex-1"
          onClick={() => decide({ statistiche: false, pubblicita: false })}
        >
          Rifiuta
        </Button>
        {scegli ? (
          <Button
            variant="secondary"
            size="sm"
            className="flex-1"
            onClick={() => decide({ statistiche, pubblicita })}
          >
            Salva
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            className="flex-1"
            aria-expanded={false}
            onClick={() => setScegli(true)}
          >
            Scegli
          </Button>
        )}
      </div>
    </div>
  );
}

/** Link "Gestisci il consenso" da usare nella pagina privacy. */
export function ConsentReset({ className = "" }: { className?: string }) {
  const [enabled] = useState(() => Boolean(GA4_ID || PIXEL_ID || ADS_ID));
  if (!enabled) return null;
  return (
    <button
      type="button"
      className={`u-link font-semibold text-ink hover:text-viola ${className}`}
      onClick={() => {
        try {
          localStorage.removeItem(CHIAVE_CONSENSO);
        } catch {}
        window.dispatchEvent(new Event("apex-consent-reset"));
        window.scrollTo({
          top: document.body.scrollHeight,
          behavior: "smooth",
        });
      }}
    >
      Gestisci il consenso ai cookie
    </button>
  );
}
