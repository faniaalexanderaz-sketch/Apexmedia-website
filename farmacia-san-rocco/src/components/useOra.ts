"use client";

import { useSyncExternalStore } from "react";

/** Minuto corrente (timestamp arrotondato) che si aggiorna da solo; null sul server. */
function iscrivi(cb: () => void) {
  const id = window.setInterval(cb, 20000);
  document.addEventListener("visibilitychange", cb);
  return () => {
    window.clearInterval(id);
    document.removeEventListener("visibilitychange", cb);
  };
}

const minutoAttuale = () => Math.floor(Date.now() / 60000) * 60000;

export function useOra(): Date | null {
  const t = useSyncExternalStore(iscrivi, minutoAttuale, () => null);
  return t === null ? null : new Date(t);
}
