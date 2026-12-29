"use client";

import { useEffect } from "react";
import { EVENTO_STRUMENTI } from "@/lib/consenso";
import { ricordaOrigine, varianteCorrente } from "@/lib/pacchetto/invio";

/**
 * Tiene insieme le pagine del Pacchetto Partenza 2027:
 * - la versione dell'annuncio (?v=) segue la persona da una pagina all'altra, aggiunta ai link interni;
 * - i parametri della campagna (utm, gclid, fbclid) si ricordano solo dopo il consenso ai cookie.
 */
export function Attribuzione() {
  useEffect(() => {
    ricordaOrigine();
    window.addEventListener(EVENTO_STRUMENTI, ricordaOrigine);

    const v = varianteCorrente();
    if (v !== "prezzo") {
      for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href^="/pacchetto-2027"]')) {
        const u = new URL(a.href, window.location.href);
        if (u.pathname.endsWith(".ics") || u.searchParams.has("v")) continue;
        u.searchParams.set("v", v);
        a.href = `${u.pathname}${u.search}${u.hash}`;
      }
    }
    return () => window.removeEventListener(EVENTO_STRUMENTI, ricordaOrigine);
  }, []);
  return null;
}
