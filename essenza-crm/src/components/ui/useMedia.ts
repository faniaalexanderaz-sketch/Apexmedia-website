"use client";
import { useCallback, useSyncExternalStore } from "react";

/** Media query letta subito (anche per i pannelli aperti dopo il caricamento), `initial` solo durante il rendering sul server. */
export function useMedia(query: string, initial = false): boolean {
  const subscribe = useCallback(
    (cb: () => void) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => initial);
}

export const useDesktop = () => useMedia("(min-width: 900px)", true);
export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");
