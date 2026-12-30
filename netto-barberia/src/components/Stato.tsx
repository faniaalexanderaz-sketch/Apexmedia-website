"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { prossimoPosto, statoBottega, type IdBarbiere, type Posto, type Prenotazione, type StatoBottega } from "@/lib/agenda";
import { oraRoma, type Ora } from "@/lib/tempo";
import { vaiA } from "@/lib/gsap";

const CHIAVE = "netto-prenotazioni";

type Preset = { servizio?: string; barbiere?: IdBarbiere; n: number };

type Valore = {
  ora: Ora | null;
  mie: Prenotazione[];
  aggiungi: (p: Prenotazione) => void;
  preset: Preset;
  prenota: (p?: { servizio?: string; barbiere?: IdBarbiere }) => void;
};

const Ctx = createContext<Valore | null>(null);

export function StatoProvider({ children }: { children: React.ReactNode }) {
  const [ora, setOra] = useState<Ora | null>(null);
  const [tutte, setTutte] = useState<Prenotazione[]>([]);
  const [preset, setPreset] = useState<Preset>({ n: 0 });

  useEffect(() => {
    const leggi = () => setOra(oraRoma());
    leggi();
    try {
      const s = localStorage.getItem(CHIAVE);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- lettura una tantum dopo il montaggio
      if (s) setTutte(JSON.parse(s));
    } catch {}
    const t = setInterval(leggi, 30_000);
    return () => clearInterval(t);
  }, []);

  const mie = useMemo(() => (ora ? tutte.filter((p) => p.data >= ora.data) : []), [tutte, ora]);

  const aggiungi = useCallback((p: Prenotazione) => {
    setTutte((v) => {
      const nuove = [...v, p];
      try {
        localStorage.setItem(CHIAVE, JSON.stringify(nuove));
      } catch {}
      return nuove;
    });
  }, []);

  const prenota = useCallback((p?: { servizio?: string; barbiere?: IdBarbiere }) => {
    setPreset((v) => ({ ...p, n: v.n + 1 }));
    vaiA("prenota");
  }, []);

  return <Ctx.Provider value={{ ora, mie, aggiungi, preset, prenota }}>{children}</Ctx.Provider>;
}

export function useStato() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStato fuori da StatoProvider");
  return v;
}

/** Stato della bottega e prossimo posto (per un taglio da 40 minuti, o per un barbiere). */
export function useDisponibilita(barbiere?: IdBarbiere, durata = 40): { stato: StatoBottega | null; posto: Posto | null } {
  const { ora, mie } = useStato();
  return useMemo(() => {
    if (!ora) return { stato: null, posto: null };
    return { stato: statoBottega(ora), posto: prossimoPosto(barbiere ?? "primo", durata, mie, ora) };
  }, [ora, mie, barbiere, durata]);
}

/** Porta alla prenotazione, già compilata se si parte da un servizio o da un barbiere. Senza script resta un link. */
export function TastoPrenota({
  servizio,
  barbiere,
  ...resto
}: { servizio?: string; barbiere?: IdBarbiere } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "onClick">) {
  const { prenota } = useStato();
  return (
    <a
      {...resto}
      href="#prenota"
      onClick={(e) => {
        e.preventDefault();
        prenota({ servizio, barbiere });
      }}
    />
  );
}
