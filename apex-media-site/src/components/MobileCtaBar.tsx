"use client";

import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { site } from "@/data/site";
import { useDopoHero } from "@/lib/useDopoHero";

/** Barra fissa in basso sul telefono. Appare dopo l'apertura e sparisce su prenotazione, test, contatti e piè di pagina. */
export function MobileCtaBar() {
  const show = useDopoHero(["#videochiamata", "#test", "#contatti", "[data-footer]"]);
  return (
    <div
      data-mobile-cta
      data-show={show ? "true" : "false"}
      inert={!show}
      className="fixed inset-x-0 bottom-0 z-40 flex gap-3 border-t-[1.5px] border-ink bg-carta px-4 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 lg:hidden"
    >
      <Button href="#videochiamata" className="min-w-0 flex-1 px-3!" data-track="click_cta" data-track-posizione="barra-mobile-videochiamata">
        Prenota la videochiamata
      </Button>
      <a
        href={site.whatsappUrl}
        aria-label="Scrivici su WhatsApp o fatti ricontattare"
        data-scelta-contatto
        data-track="click_cta"
        data-track-posizione="barra-mobile"
        className="inline-flex size-13 shrink-0 items-center justify-center rounded-sm border-[1.5px] border-ink"
      >
        <WhatsAppIcon size={24} />
      </a>
    </div>
  );
}
