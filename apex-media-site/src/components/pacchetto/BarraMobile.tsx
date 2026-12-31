"use client";

import { useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { site } from "@/data/site";

/**
 * Barra fissa in basso sul telefono: "Prenota la videochiamata" larga e l'icona di WhatsApp.
 * Compare dopo la prima schermata e sparisce quando si vede la sezione di prenotazione o il piè di pagina.
 * Nelle pagine senza apertura (i sitelink) c'è da subito.
 */
export function BarraMobile({ prenota }: { prenota: string }) {
  const [mostra, setMostra] = useState(false);

  useEffect(() => {
    const apertura = document.querySelector("[data-hero]");
    const zone = Array.from(document.querySelectorAll("#prenota, [data-footer]"));
    const visibili = new Set<Element>();
    let aperturaVisibile = Boolean(apertura);
    const aggiorna = () => setMostra(!aperturaVisibile && visibili.size === 0);
    const io = new IntersectionObserver(
      (voci) => {
        for (const v of voci) {
          if (v.target === apertura) aperturaVisibile = v.isIntersecting;
          else if (v.isIntersecting) visibili.add(v.target);
          else visibili.delete(v.target);
        }
        aggiorna();
      },
      { threshold: 0.05 },
    );
    if (apertura) io.observe(apertura);
    zone.forEach((z) => io.observe(z));
    if (!apertura) aggiorna();
    return () => io.disconnect();
  }, []);

  return (
    <div className="p27-barra lg:hidden" data-mostra={mostra ? "true" : "false"} inert={!mostra}>
      <div className="flex items-center gap-3">
        <a href={prenota} className="p27-tasto min-w-0 flex-1" data-stile="pieno" data-misura="piccolo" data-track="click_cta" data-track-posizione="barra-mobile">
          Prenota la videochiamata
        </a>
        <a
          href={site.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Scrivici su WhatsApp"
          className="inline-flex size-12 shrink-0 items-center justify-center border-2 border-ink bg-prato text-ink"
          data-track="click_whatsapp"
          data-track-posizione="barra-mobile"
        >
          <WhatsAppIcon size={24} />
        </a>
      </div>
    </div>
  );
}
