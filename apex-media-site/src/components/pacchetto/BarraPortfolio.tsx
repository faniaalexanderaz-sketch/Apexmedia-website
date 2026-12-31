"use client";

import { useEffect, useState } from "react";
import { PERCORSI, euro, offertaAttiva, pacchetto, scadenzaTesto } from "@content/pacchetto-2027";

/**
 * Barra fissa in fondo alla pagina /portfolio: ricorda l'offerta e porta alla prenotazione.
 * La data si controlla nel browser (la pagina resta statica): dopo la scadenza la barra non compare più.
 */
export function BarraPortfolio() {
  const [mostra, setMostra] = useState(false);
  const [inFondo, setInFondo] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMostra(offertaAttiva());
    // In fondo alla pagina la barra si toglie, per non coprire il piè di pagina
    const piede = document.querySelector("[data-footer]");
    if (!piede) return;
    const io = new IntersectionObserver(([v]) => setInFondo(v.isIntersecting), { threshold: 0.35 });
    io.observe(piede);
    return () => io.disconnect();
  }, []);
  if (!mostra || inFondo) return null;
  return (
    <aside aria-label="Offerta Pacchetto Partenza 2027" className="p27-barra-portfolio fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-giallo text-ink">
      <div className="mx-auto flex w-full max-w-[1480px] items-center justify-between gap-3 px-4 py-2.5 pb-[max(10px,env(safe-area-inset-bottom))] sm:px-8 lg:px-12">
        <p className="font-display text-[17px] uppercase leading-[1.05] sm:text-[22px]">
          Sito con CRM a {euro(pacchetto.sitoOfferta)} <span className="whitespace-nowrap">fino al {scadenzaTesto().breve}</span>
        </p>
        <a
          href={PERCORSI.prenota}
          className="inline-flex min-h-12 shrink-0 items-center border-2 border-ink bg-ink px-4 font-display text-[16px] uppercase leading-none text-surface sm:px-6 sm:text-[19px]"
          data-track="click_cta"
          data-track-posizione="barra-portfolio"
        >
          Prenota la videochiamata
        </a>
      </div>
    </aside>
  );
}
