"use client";

import { CHIAVE_CONSENSO } from "@/lib/consenso";

const ATTIVO = Boolean(process.env.NEXT_PUBLIC_GA4_ID || process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID);

/** "Cookie" nel piè di pagina: riapre la scelta (Accetta, Rifiuta, Scegli). Senza JavaScript porta alla pagina privacy. */
export function CookieLink() {
  return (
    <a
      href="/privacy"
      className="inline-flex min-h-12 items-center underline underline-offset-4"
      onClick={(e) => {
        if (!ATTIVO) return;
        e.preventDefault();
        try {
          localStorage.removeItem(CHIAVE_CONSENSO);
        } catch {}
        window.dispatchEvent(new Event("apex-consent-reset"));
      }}
    >
      Cookie
    </a>
  );
}
