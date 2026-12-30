"use client";

import { useSyncExternalStore } from "react";
import { caricaGsap, movimentoRidotto } from "./gsap";
import { oraRoma, type Ora } from "./tempo";

export type Modo = "giorno" | "notte";

export const COLORI_MODO: Record<Modo, { sfondo: string; bordo: string }> = {
  giorno: { sfondo: "#EEF1EA", bordo: "#F0641E" },
  notte: { sfondo: "#0B1F19", bordo: "#F2A93B" },
};

/** Script che gira prima del primo disegno: sceglie la modalità senza lampi. */
export const SCRIPT_MODO = `(function(){try{var d=document.documentElement,q=new URLSearchParams(location.search).get('modo'),s=sessionStorage.getItem('vetro-modo'),m=(q==='notte'||q==='giorno')?q:s;if(m!=='notte'&&m!=='giorno'){var h=+new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Rome',hour:'2-digit',hourCycle:'h23'}).format(new Date());m=(h>=7&&h<21)?'giorno':'notte'}d.dataset.modo=m;var t=document.querySelector('meta[name=theme-color]');if(t)t.setAttribute('content',m==='notte'?'#0B1F19':'#EEF1EA')}catch(e){}})();`;

const leggi = (): Modo => (document.documentElement.dataset.modo === "notte" ? "notte" : "giorno");

function iscriviModo(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-modo"] });
  return () => mo.disconnect();
}

/** La modalità corrente. Sul server (e durante l'idratazione) vale "giorno". */
export function useModo(): Modo {
  return useSyncExternalStore(iscriviModo, leggi, () => "giorno");
}

function applica(m: Modo) {
  document.documentElement.dataset.modo = m;
  try {
    sessionStorage.setItem("vetro-modo", m);
  } catch {}
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", COLORI_MODO[m].sfondo);
}

let inCorso = false;

/**
 * Il cambio Giorno/Notte: una tendina del colore nuovo sale dal basso e copre la pagina, sotto la tendina
 * cambia tutto, poi la tendina esce in alto. Bicchiere e disco dell'apertura rientrano da soli (animazione
 * CSS che riparte quando diventano visibili). Solo transform, circa 1 secondo.
 */
export async function cambiaModo(nuovo: Modo) {
  if (inCorso || nuovo === leggi()) return;
  if (movimentoRidotto()) {
    applica(nuovo);
    window.dispatchEvent(new CustomEvent("vetro:modo", { detail: { modo: nuovo, istantaneo: true } }));
    return;
  }
  inCorso = true;
  const { gsap } = await caricaGsap();

  const tendina = document.createElement("div");
  tendina.className = "tendina";
  tendina.setAttribute("aria-hidden", "true");
  tendina.style.cssText = `--tendina-sfondo:${COLORI_MODO[nuovo].sfondo};--tendina-bordo:${COLORI_MODO[nuovo].bordo}`;
  document.body.appendChild(tendina);

  gsap
    .timeline({
      onComplete: () => {
        tendina.remove();
        inCorso = false;
      },
    })
    .fromTo(tendina, { yPercent: 104 }, { yPercent: 0, duration: 0.46, ease: "power3.inOut" })
    .add(() => {
      applica(nuovo);
      window.dispatchEvent(new CustomEvent("vetro:modo", { detail: { modo: nuovo } }));
    })
    .to(tendina, { yPercent: -104, duration: 0.52, ease: "power3.inOut" }, "+=0.06");
}

// ---- Orologio di Alessandria condiviso: uno per i secondi, uno per i minuti ----

function orologio(passo: number) {
  let valore: Ora | null = null;
  const ascolti = new Set<() => void>();
  let timer: ReturnType<typeof setInterval> | null = null;
  const aggiorna = () => {
    const o = oraRoma();
    if (!valore || passo === 1000 || o.minuti !== valore.minuti || o.data !== valore.data) {
      valore = o;
      ascolti.forEach((f) => f());
    }
  };
  return {
    subscribe(cb: () => void) {
      ascolti.add(cb);
      if (!timer) {
        aggiorna();
        timer = setInterval(aggiorna, passo);
      }
      return () => {
        ascolti.delete(cb);
        if (!ascolti.size && timer) {
          clearInterval(timer);
          timer = null;
        }
      };
    },
    get: () => valore ?? (valore = oraRoma()),
  };
}

const alSecondo = orologio(1000);
const alMinuto = orologio(5000);

/** Ora di Alessandria; null sul server, così nulla dipende dall'orario del build. */
export function useOra(secondi = false): Ora | null {
  const o = secondi ? alSecondo : alMinuto;
  return useSyncExternalStore(o.subscribe, o.get, () => null);
}
