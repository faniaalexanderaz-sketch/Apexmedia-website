"use client";

import { useSyncExternalStore } from "react";

/** Preferenze di lettura: dimensione testo, alto contrasto, riduci animazioni. Restano nel browser. */
export type Pref = { testo: 0 | 1 | 2; contrasto: boolean; ridotto: boolean };
const CHIAVE = "cc-pref";
const BASE: Pref = { testo: 0, contrasto: false, ridotto: false };
const EVENTO = "cc-pref";

let cache: Pref | null = null;

export function leggiPref(): Pref {
  if (typeof window === "undefined") return BASE;
  if (cache) return cache;
  try {
    cache = { ...BASE, ...JSON.parse(localStorage.getItem(CHIAVE) || "{}") };
  } catch {
    cache = BASE;
  }
  return cache!;
}

export function applica(p: Pref) {
  const h = document.documentElement;
  if (p.testo) h.dataset.testo = String(p.testo);
  else delete h.dataset.testo;
  if (p.contrasto) h.dataset.contrasto = "alto";
  else delete h.dataset.contrasto;
  if (p.ridotto) h.dataset.movimento = "ridotto";
  else delete h.dataset.movimento;
}

export function scriviPref(parz: Partial<Pref>) {
  const p = { ...leggiPref(), ...parz };
  cache = p;
  try {
    localStorage.setItem(CHIAVE, JSON.stringify(p));
  } catch {}
  applica(p);
  window.dispatchEvent(new Event(EVENTO));
}

const iscrivi = (cb: () => void) => {
  window.addEventListener(EVENTO, cb);
  return () => window.removeEventListener(EVENTO, cb);
};

export function usePref() {
  return useSyncExternalStore(iscrivi, leggiPref, () => BASE);
}

/** Vero se l'utente ha chiesto meno movimento (sistema o interruttore del sito). */
export function movimentoRidotto() {
  if (typeof window === "undefined") return true;
  return leggiPref().ridotto || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Eseguito prima del primo disegno: niente lampi di stile, intro solo alla prima visita della home. */
export const SCRIPT_INIZIALE = `(function(){try{var p=JSON.parse(localStorage.getItem('${CHIAVE}')||'{}');var h=document.documentElement;if(p.testo)h.dataset.testo=String(p.testo);if(p.contrasto)h.dataset.contrasto='alto';if(p.ridotto)h.dataset.movimento='ridotto';var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(location.pathname==='/'&&!localStorage.getItem('cc-intro')&&!p.ridotto&&!rm)h.classList.add('con-intro')}catch(e){}})();`;
