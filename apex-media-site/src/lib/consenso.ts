/* La scelta sui cookie, letta e scritta in un solo punto.
   Vive in localStorage con la chiave "apex-consent":
   "granted" (tutto), "denied" (niente) oppure {"s":true,"p":false} quando si sceglie voce per voce. */

export const CHIAVE_CONSENSO = "apex-consent";

export type Consenso = {
  /** Google Analytics */
  statistiche: boolean;
  /** Google Ads e pixel di Meta */
  pubblicita: boolean;
};

export function leggiConsenso(): Consenso | null {
  try {
    const v = localStorage.getItem(CHIAVE_CONSENSO);
    if (v === "granted") return { statistiche: true, pubblicita: true };
    if (v === "denied") return { statistiche: false, pubblicita: false };
    if (v && v.startsWith("{")) {
      const o = JSON.parse(v) as { s?: unknown; p?: unknown };
      return { statistiche: o.s === true, pubblicita: o.p === true };
    }
  } catch {
    /* niente scelta leggibile: si richiede */
  }
  return null;
}

export function scriviConsenso(c: Consenso) {
  const v = c.statistiche && c.pubblicita ? "granted" : !c.statistiche && !c.pubblicita ? "denied" : JSON.stringify({ s: c.statistiche, p: c.pubblicita });
  try {
    localStorage.setItem(CHIAVE_CONSENSO, v);
  } catch {
    /* navigazione privata: la scelta vale per questa pagina */
  }
}

/** Quali strumenti sono stati davvero accesi dopo la scelta. Lo scrive il banner, lo legge track(). */
export type Strumenti = { analytics: boolean; ads: boolean; meta: boolean };

declare global {
  interface Window {
    __apexStrumenti?: Strumenti;
  }
}

/** Evento lanciato dal banner quando ha finito: la scelta è stata applicata (o non c'è nulla da accendere). */
export const EVENTO_STRUMENTI = "apex-strumenti";
