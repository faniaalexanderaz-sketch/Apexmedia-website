"use client";

import { useEffect, useRef, useState } from "react";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { Ricontatto } from "@/components/Ricontatto";
import { site } from "@/data/site";

/**
 * Chi tocca un link WhatsApp con data-scelta-contatto sceglie: scriverci su WhatsApp o lasciare nome e numero.
 * I link restano veri link a wa.me: senza JavaScript (o aprendoli in un'altra scheda) vanno dritti a WhatsApp.
 */
export function SceltaContatto() {
  const finestra = useRef<HTMLDialogElement>(null);
  const [scelta, setScelta] = useState({ n: 0, href: site.whatsappUrl as string, posizione: "", messaggio: "" });

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>("a[data-scelta-contatto]");
      const d = finestra.current;
      if (!a || !d?.showModal) return;
      e.preventDefault();
      setScelta((s) => ({
        n: s.n + 1,
        href: a.href,
        posizione: a.dataset.trackPosizione ?? "",
        messaggio: new URL(a.href).searchParams.get("text") ?? "",
      }));
      if (!d.open) d.showModal();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const chiudi = () => finestra.current?.close();

  return (
    <dialog
      ref={finestra}
      aria-labelledby="scelta-titolo"
      data-lenis-prevent
      onClick={(e) => e.target === e.currentTarget && chiudi()}
      className="m-auto max-h-[92dvh] w-[min(30rem,calc(100vw-24px))] overflow-y-auto border-2 border-ink bg-crema p-0 text-ink shadow-[8px_8px_0_var(--ink)] backdrop:bg-ink/60"
    >
      <div className="p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <h2 id="scelta-titolo" className="font-display text-[clamp(1.75rem,1.2rem+2vw,2.5rem)] uppercase leading-[0.95]">
            Come vuoi sentirci?
          </h2>
          <button type="button" onClick={chiudi} aria-label="Chiudi" className="-mr-2 -mt-2 grid size-11 shrink-0 place-content-center text-[26px] leading-none">
            ×
          </button>
        </div>
        <a
          href={scelta.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => window.setTimeout(chiudi, 300)}
          data-track="click_whatsapp"
          data-track-posizione={scelta.posizione}
          className="mt-5 flex min-h-14 items-center justify-center gap-3 border-2 border-ink bg-lime px-5 font-display text-[20px] uppercase leading-none text-ink"
        >
          <WhatsAppIcon size={22} /> Scrivici su WhatsApp
        </a>
        <h3 className="mt-7 border-t-2 border-ink pt-5 text-[19px] font-semibold leading-tight">Oppure ti ricontattiamo noi</h3>
        <p className="mb-4 mt-1 text-[15px] text-ink/70">Lascia nome e numero, ti chiamiamo entro 24 ore.</p>
        <Ricontatto key={scelta.n} posizione={scelta.posizione} messaggio={scelta.messaggio} />
      </div>
    </dialog>
  );
}
