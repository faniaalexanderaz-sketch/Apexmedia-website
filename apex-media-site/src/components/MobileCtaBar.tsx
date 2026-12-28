"use client";

import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { site } from "@/data/site";
import { useDopoHero } from "@/lib/useDopoHero";

/** Barra fissa in basso su mobile: porta alla prenotazione della videochiamata. Appare dopo l’hero, sparisce su test, contatti e footer. */
export function MobileCtaBar() {
  const show = useDopoHero([
    "#videochiamata",
    "#test",
    "#contatti",
    "[data-footer]",
  ]);

  return (
    <div
      data-mobile-cta
      data-show={show ? "true" : "false"}
      inert={!show}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-paper px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 lg:hidden"
    >
      <div className="flex items-center gap-3">
        <Button
          href="#videochiamata"
          className="flex-1"
          data-track="click_cta"
          data-track-posizione="barra-mobile-videochiamata"
        >
          Prenota la videochiamata gratis
        </Button>
        <a
          href={site.whatsappUrl}
          aria-label="Scrivici su WhatsApp o fatti ricontattare"
          data-scelta-contatto
          data-track="click_cta"
          data-track-posizione="barra-mobile"
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-sm border border-ink text-ink"
        >
          <WhatsAppIcon size={22} />
        </a>
      </div>
    </div>
  );
}
