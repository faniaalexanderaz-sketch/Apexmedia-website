"use client";

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

type Ctx = {
  aperto: boolean;
  apri: (origine?: HTMLElement | null) => void;
  chiudi: () => void;
  origine: React.RefObject<HTMLElement | null>;
  /** Messaggio breve letto dagli screen reader e mostrato nel fumetto "Aggiunto". */
  avviso: { testo: string; n: number } | null;
  segnala: (testo: string) => void;
};

const Contesto = createContext<Ctx | null>(null);

// Il cassetto del carrello si scarica al primo clic: la pagina resta leggera.
const CassettoCarrello = dynamic(() => import("./CassettoCarrello").then((m) => m.CassettoCarrello), {
  ssr: false,
});

export function NegozioProvider({ children }: { children: React.ReactNode }) {
  const [aperto, setAperto] = useState(false);
  const [usato, setUsato] = useState(false);
  const [avviso, setAvviso] = useState<Ctx["avviso"]>(null);
  const origine = useRef<HTMLElement | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const apri = useCallback((da?: HTMLElement | null) => {
    origine.current = da ?? (document.activeElement as HTMLElement | null);
    setUsato(true);
    setAperto(true);
  }, []);
  const chiudi = useCallback(() => setAperto(false), []);

  const segnala = useCallback((testo: string) => {
    setAvviso((a) => ({ testo, n: (a?.n ?? 0) + 1 }));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAvviso(null), 2600);
  }, []);

  const valore = useMemo(
    () => ({ aperto, apri, chiudi, origine, avviso, segnala }),
    [aperto, apri, chiudi, avviso, segnala],
  );

  return (
    <Contesto.Provider value={valore}>
      {children}
      <p className="sr-only" aria-live="polite">
        {avviso?.testo ?? ""}
      </p>
      {usato && <CassettoCarrello />}
    </Contesto.Provider>
  );
}

export function useNegozio() {
  const c = useContext(Contesto);
  if (!c) throw new Error("useNegozio fuori dal provider");
  return c;
}
