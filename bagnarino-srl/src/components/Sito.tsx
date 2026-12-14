"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { ChiaveComune } from "@/content/modello";
import { riempi } from "@/content/riempi";
import type { DatiBrowser, Numero } from "@/lib/contenuti";

/**
 * I dati che servono ai componenti del browser (numero di telefono, WhatsApp, testi delle
 * parti comuni: menu, modulo, barra in basso…). Li prepara il server in `Guscio` leggendo i
 * contenuti della titolare, e arrivano qui: così nessun componente li scrive a mano.
 *
 *   const { t, telefono, linkWhatsApp } = useSito();
 */
type Sito = Omit<DatiBrowser, "testi"> & {
  t: (chiave: ChiaveComune, valori?: Record<string, string | number>) => string;
  linkTel: (n?: Numero) => string;
  linkWhatsApp: (testo?: string) => string;
};

const Contesto = createContext<Sito | null>(null);

export function DatiSito({ dati, children }: { dati: DatiBrowser; children: ReactNode }) {
  const valore = useMemo<Sito>(() => {
    const { testi, ...resto } = dati;
    const t: Sito["t"] = (chiave, valori) => (valori ? riempi(testi[chiave] ?? "", valori) : (testi[chiave] ?? ""));
    return {
      ...resto,
      t,
      linkTel: (n = dati.telefono) => `tel:${n.e164}`,
      linkWhatsApp: (testo) => `https://wa.me/${dati.whatsapp}?text=${encodeURIComponent(testo ?? t("tutte.whatsapp.messaggio"))}`,
    };
  }, [dati]);
  return <Contesto.Provider value={valore}>{children}</Contesto.Provider>;
}

export function useSito(): Sito {
  const sito = useContext(Contesto);
  if (!sito) throw new Error("useSito() va usato dentro <DatiSito> (lo mette Guscio attorno a ogni pagina)");
  return sito;
}
