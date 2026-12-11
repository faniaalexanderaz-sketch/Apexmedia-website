"use client";

import { useSyncExternalStore } from "react";

const nessuno = () => () => {};
/** true solo se l'indirizzo ha ?bozze=1: serve ad Alex per vedere i testi "da confermare" prima di pubblicarli. */
export function useBozze() {
  return useSyncExternalStore(
    nessuno,
    () => new URLSearchParams(location.search).get("bozze") === "1",
    () => false,
  );
}

/** Mostra il contenuto solo in anteprima (?bozze=1), con un bordo tratteggiato che lo segnala. */
export default function Bozza({ children }: { children: React.ReactNode }) {
  const bozze = useBozze();
  if (!bozze) return null;
  return (
    <div className="relative rounded-[30px] outline-dashed outline-2 outline-offset-4 outline-yellow-400/70">
      <span className="absolute -top-3 right-4 z-10 rounded-full bg-yellow-400 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-black">
        Bozza: da confermare
      </span>
      {children}
    </div>
  );
}
