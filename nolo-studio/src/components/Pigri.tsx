"use client";

import dynamic from "next/dynamic";

// Caricati dopo: il modulo di prenotazione e il banner dei cookie non servono per disegnare la pagina
const ModuloPrenota = dynamic(() => import("./Modulo"), { ssr: false });
const Consenso = dynamic(() => import("./Consenso"), { ssr: false });

export function ModuloPigro() {
  return <ModuloPrenota />;
}
export function ConsensoPigro() {
  return <Consenso />;
}

// Effetti premium (scorrimento morbido, cursore, pulsanti magnetici): arrivano dopo, non servono a disegnare
const Premium = dynamic(() => import("./effetti/Premium"), { ssr: false });
// (il componente è piccolo: Lenis e GSAP li scarica solo al primo gesto)
export function PremiumPigro() {
  return <Premium />;
}
