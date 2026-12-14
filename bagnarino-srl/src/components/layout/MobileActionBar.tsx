"use client";

import { SITO, linkTel, linkWhatsApp } from "@/config/site";
import { traccia } from "@/lib/traccia";
import { suona } from "@/components/ui/useSound";
import { Cornetta, Messaggio, Richiamo } from "@/components/ui/Icone";
import { useAncoraModulo } from "@/components/ui/BottoneRichiamami";

/**
 * Sul telefono (< 768 px) tre azioni sempre a portata di pollice.
 * È la parte più importante del sito su mobile: niente da cercare.
 */
export function MobileActionBar() {
  const ancora = useAncoraModulo();
  return (
    <nav className="barra-mobile" aria-label="Contatta Bagnarino">
      <a href={linkTel()} onClick={() => traccia("click_tel", { origine: "barra-mobile", modo: "chiamata" })} aria-label={`Chiama il ${SITO.telefono.visibile}`}>
        <Cornetta />
        Chiama
      </a>
      <a
        href={linkWhatsApp()}
        target="_blank"
        rel="noopener"
        onClick={() => traccia("click_whatsapp", { origine: "barra-mobile" })}
        aria-label="Scrivici su WhatsApp"
      >
        <Messaggio />
        WhatsApp
      </a>
      <a href={ancora} className="principale" onClick={() => suona("tick")}>
        <Richiamo />
        Richiamami
      </a>
    </nav>
  );
}
