"use client";

import { useEffect } from "react";
import { quandoLibero } from "@/lib/gsap";
import { avviaStore, useKinetica } from "@/lib/store";

/**
 * Carica i dati della demo dal browser. Sul sito pubblico (`differito`) aspetta che il
 * browser sia libero: prima si disegna la pagina, poi arrivano posti liberi e badge live.
 */
export function Avvio({ differito = false }: { differito?: boolean }) {
  useEffect(() => {
    if (differito) quandoLibero(avviaStore);
    else avviaStore();
  }, [differito]);
  return null;
}

/** I dati, o null finché non sono pronti (il server non li ha: vivono nel browser). */
export function useDati() {
  return useKinetica((s) => s.dati);
}
