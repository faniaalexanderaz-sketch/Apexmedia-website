"use client";

import { useSyncExternalStore } from "react";
import { caricaGsap, movimentoRidotto } from "./gsap";
import { oraRoma, type Ora } from "./tempo";

export type Modo = "giorno" | "notte";

export const COLORI_MODO: Record<Modo, { sfondo: string; bordo: string }> = {
  giorno: { sfondo: "#F6EFE4", bordo: "#C65D3B" },
  notte: { sfondo: "#0B0B12", bordo: "#FF2E88" },
};

/** Script che gira prima del primo disegno: sceglie la modalità senza lampi. */
export const SCRIPT_MODO = `(function(){try{var d=document.documentElement,q=new URLSearchParams(location.search).get('modo'),s=sessionStorage.getItem('vetro-modo'),m=(q==='notte'||q==='giorno')?q:s;if(m!=='notte'&&m!=='giorno'){var h=+new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Rome',hour:'2-digit',hourCycle:'h23'}).format(new Date());m=(h>=7&&h<21)?'giorno':'notte'}d.dataset.modo=m;var t=document.querySelector('meta[name=theme-color]');if(t)t.setAttribute('content',m==='notte'?'#0B0B12':'#F6EFE4')}catch(e){}})();`;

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
 * Il cambio Giorno/Notte: un'onda circolare parte dall'interruttore e copre la pagina,
 * sotto l'onda cambia tutto, poi l'onda si dissolve e i titoli rientrano. Circa 1 secondo.
 */
export async function cambiaModo(nuovo: Modo, da?: { x: number; y: number }) {
  if (inCorso || nuovo === leggi()) return;
  if (movimentoRidotto()) {
    applica(nuovo);
    window.dispatchEvent(new CustomEvent("vetro:modo", { detail: { modo: nuovo, istantaneo: true } }));
    return;
  }
  inCorso = true;
  const { gsap } = await caricaGsap();
  const x = da?.x ?? window.innerWidth - 60;
  const y = da?.y ?? 40;
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 40;

  const onda = document.createElement("div");
  onda.className = "onda";
  onda.setAttribute("aria-hidden", "true");
  onda.style.cssText = `left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px;--onda-sfondo:${COLORI_MODO[nuovo].sfondo};--onda-bordo:${COLORI_MODO[nuovo].bordo}`;
  onda.innerHTML = '<span class="onda-pieno"></span><span class="onda-anello"></span><span class="onda-anello onda-anello-2"></span>';
  document.body.appendChild(onda);
  const pieno = onda.querySelector(".onda-pieno")!;
  const anelli = onda.querySelectorAll(".onda-anello");

  const tl = gsap.timeline({
    onComplete: () => {
      onda.remove();
      inCorso = false;
    },
  });
  tl.fromTo(anelli, { scale: 0, opacity: 1 }, { scale: 1.02, duration: 0.62, ease: "power2.in", stagger: 0.06 }, 0)
    .fromTo(pieno, { scale: 0 }, { scale: 1, duration: 0.55, ease: "power2.in" }, 0.05)
    .add(() => {
      applica(nuovo);
      window.dispatchEvent(new CustomEvent("vetro:modo", { detail: { modo: nuovo } }));
    }, 0.6)
    .to(anelli, { opacity: 0, duration: 0.2 }, 0.6)
    .to(pieno, { opacity: 0, duration: 0.4, ease: "power1.out" }, 0.66);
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
