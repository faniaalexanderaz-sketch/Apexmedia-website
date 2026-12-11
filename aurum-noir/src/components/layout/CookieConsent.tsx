"use client";
// Consenso cookie GDPR: niente tracciamento prima della scelta. "Rifiuta" ha lo stesso peso di "Accetta".
// Google Consent Mode v2 parte da "denied"; GA4 e Meta Pixel si caricano solo dopo il consenso.
import Script from "next/script";
import { useEffect, useState } from "react";
import { CHIAVE_CONSENSO, leggiConsenso, type Consenso } from "@/lib/track";
import { t } from "@/i18n";
import { Link } from "../motion/TransitionLink";

const GA4 = process.env.NEXT_PUBLIC_GA4_ID;
const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const EVENTO = "an-apri-cookie";

export function BottoneCookie() {
  return (
    <button type="button" className="link-oro text-left" onClick={() => window.dispatchEvent(new Event(EVENTO))}>
      Gestisci i cookie
    </button>
  );
}

export function CookieConsent() {
  const [consenso, setConsenso] = useState<Consenso | null>(null);
  const [visibile, setVisibile] = useState(false);
  const [dettagli, setDettagli] = useState(false);
  const [analisi, setAnalisi] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const c = leggiConsenso();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lettura di localStorage al montaggio
    setConsenso(c);
    const apri = () => {
      const x = leggiConsenso();
      setAnalisi(!!x?.analisi);
      setMarketing(!!x?.marketing);
      setDettagli(true);
      setVisibile(true);
    };
    window.addEventListener(EVENTO, apri);
    return () => window.removeEventListener(EVENTO, apri);
  }, []);

  function salva(c: Omit<Consenso, "data">) {
    const nuovo = { ...c, data: new Date().toISOString() };
    localStorage.setItem(CHIAVE_CONSENSO, JSON.stringify(nuovo));
    setConsenso(nuovo);
    setVisibile(false);
    document.documentElement.classList.remove("consenso-chiedi");
    window.gtag?.("consent", "update", {
      analytics_storage: c.analisi ? "granted" : "denied",
      ad_storage: c.marketing ? "granted" : "denied",
      ad_user_data: c.marketing ? "granted" : "denied",
      ad_personalization: c.marketing ? "granted" : "denied",
    });
  }

  return (
    <>
      {GA4 && consenso?.analisi ? (
        <>
          <Script id="ga4-consenso" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;
gtag('consent','default',{analytics_storage:'granted',ad_storage:'${consenso.marketing ? "granted" : "denied"}',ad_user_data:'${consenso.marketing ? "granted" : "denied"}',ad_personalization:'${consenso.marketing ? "granted" : "denied"}'});
gtag('js',new Date());gtag('config','${GA4}',{anonymize_ip:true});`}
          </Script>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA4}`} strategy="afterInteractive" />
        </>
      ) : null}
      {PIXEL && consenso?.marketing ? (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL}');fbq('track','PageView');`}
        </Script>
      ) : null}

      {/* sempre nell'HTML (niente attesa di React): lo mostra la classe consenso-chiedi, messa in <head> */}
      {!consenso || visibile ? (
        <div role="dialog" aria-label="Preferenze cookie" data-aperto={visibile} className="banner-cookie fixed inset-x-3 bottom-3 z-[65] mx-auto max-w-[680px] rounded-2xl border border-filetto bg-velluto/95 p-5 shadow-2xl backdrop-blur-md md:bottom-6 md:p-6 lg:inset-x-0 lg:bottom-0 lg:flex lg:max-w-none lg:items-center lg:justify-between lg:gap-10 lg:rounded-none lg:border-x-0 lg:border-b-0 lg:px-10 lg:py-4">
          <p className="text-[14px] leading-relaxed text-avorio/90 lg:max-w-3xl">
            {t.cookie.testo}{" "}
            <Link href="/legale/cookie" className="text-perla underline underline-offset-2">
              Cookie policy
            </Link>
          </p>
          {dettagli ? (
            <div className="mt-4 space-y-2 text-[14px] lg:mt-0 lg:shrink-0">
              <label className="flex items-center gap-3">
                <input type="checkbox" checked disabled className="h-4 w-4 accent-[#c9a24b]" /> Tecnici (sempre attivi)
              </label>
              <label className="flex items-center gap-3">
                <input type="checkbox" checked={analisi} onChange={(e) => setAnalisi(e.target.checked)} className="h-4 w-4 accent-[#c9a24b]" /> {t.cookie.analisi}
              </label>
              <label className="flex items-center gap-3">
                <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="h-4 w-4 accent-[#c9a24b]" /> {t.cookie.marketing}
              </label>
            </div>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-2 lg:mt-0 lg:shrink-0 lg:flex-nowrap">
            <button type="button" className="cta cta-linea min-h-11 flex-1 px-4 lg:flex-none lg:px-6" onClick={() => salva({ analisi: false, marketing: false })}>
              {t.cookie.rifiuta}
            </button>
            {dettagli ? (
              <button type="button" className="cta cta-linea min-h-11 flex-1 px-4 lg:flex-none lg:px-6" onClick={() => salva({ analisi, marketing })}>
                {t.cookie.salva}
              </button>
            ) : (
              <button type="button" className="cta cta-linea min-h-11 flex-1 px-4 lg:flex-none lg:px-6" onClick={() => setDettagli(true)}>
                {t.cookie.personalizza}
              </button>
            )}
            <button type="button" className="cta cta-linea min-h-11 flex-1 px-4 lg:flex-none lg:px-6" onClick={() => salva({ analisi: true, marketing: true })}>
              {t.cookie.accetta}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
