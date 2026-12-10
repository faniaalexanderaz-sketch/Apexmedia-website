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
