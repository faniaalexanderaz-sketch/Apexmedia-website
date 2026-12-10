"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CHIAVE_CONSENSO } from "@/lib/traccia";

const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const GADS = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;

/** Carica Meta Pixel e Google Ads, solo dopo il sì. */
function caricaTracciamenti() {
  if (PIXEL && !window.fbq) {
    /* eslint-disable */
    // Codice base del Meta Pixel (riscritto in forma leggibile)
    const f = window as any;
    const n: any = function (...args: unknown[]) {
      n.callMethod ? n.callMethod.apply(n, args) : n.queue.push(args);
    };
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    f.fbq = n;
    f._fbq = n;
    /* eslint-enable */
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(s);
    window.fbq!("init", PIXEL);
    window.fbq!("track", "PageView");
  }
  if (GADS && !window.gtag) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", GADS);
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GADS}`;
    document.head.appendChild(s);
  }
}

export default function Consenso() {
  const [aperto, setAperto] = useState(false);

  useEffect(() => {
    let scelta: { marketing?: boolean } | null = null;
    try {
      scelta = JSON.parse(localStorage.getItem(CHIAVE_CONSENSO) || "null");
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!scelta) setAperto(true);
    else if (scelta.marketing) caricaTracciamenti();
    const riapri = () => setAperto(true);
    window.addEventListener("nolo-cookie", riapri);
    return () => window.removeEventListener("nolo-cookie", riapri);
  }, []);

  function scegli(marketing: boolean) {
    try {
      localStorage.setItem(CHIAVE_CONSENSO, JSON.stringify({ marketing, quando: new Date().toISOString() }));
    } catch {}
    // Il server lo legge per mandare a Meta l'acquisto (Conversions API) solo con il consenso
    document.cookie = `nolo-mkt=${marketing ? "1" : "0"}; path=/; max-age=${180 * 86400}; samesite=lax`;
    setAperto(false);
    if (marketing) caricaTracciamenti();
    else if (window.fbq || window.gtag) location.reload(); // revoca: ricarica senza tracciamenti
  }

  if (!aperto) return null;
  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-titolo"
      className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-[520px] rounded-[24px] border border-white/12 bg-notte-3/95 p-5 shadow-[0_20px_60px_-10px_rgb(0_0_0/0.9)] backdrop-blur-xl md:inset-x-auto md:right-6 md:bottom-6 md:p-6"
    >
      <p id="cookie-titolo" className="titolo text-[22px]">
        Cookie, in breve
      </p>
      <p className="mt-2 text-[15px] leading-relaxed text-cenere">
        Usiamo cookie tecnici per far funzionare il sito. Con il tuo sì attiviamo anche quelli di Meta e Google, che
        misurano le nostre pubblicità. Puoi cambiare idea quando vuoi.{" "}
        <Link href="/cookie" className="text-white underline underline-offset-2">
          Cookie policy
        </Link>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" className="btn btn-scuro !min-h-12 !text-[15px]" onClick={() => scegli(false)}>
          Rifiuta
        </button>
        <button type="button" className="btn btn-rosso !min-h-12 !text-[15px]" onClick={() => scegli(true)}>
          Accetta
        </button>
      </div>
    </div>
  );
}
