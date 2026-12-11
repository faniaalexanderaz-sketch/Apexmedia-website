"use client";
// Regia delle transizioni tra pagine: "colata d'oro" (velo liquido dorato) e volo FLIP card → scheda.
import { gsap, Flip, riduciMovimento } from "@/lib/gsap";

type Router = { push: (href: string) => void };

let inCorso = false;
let attesaRivela: ((v?: unknown) => void) | null = null;
let velo: { copri: () => Promise<void>; svela: () => Promise<void> } | null = null;
let volo: { slug: string; clone: HTMLElement } | null = null;
let timerSicurezza: ReturnType<typeof setTimeout> | undefined;

export function registraVelo(v: typeof velo) {
  velo = v;
}

function stessaPagina(href: string) {
  const u = new URL(href, location.href);
  return u.pathname === location.pathname && u.search === location.search;
}

/** Navigazione con colata d'oro: copre (450 ms), cambia pagina, svela (450 ms). */
export async function vai(href: string, router: Router) {
  if (inCorso) return;
  if (stessaPagina(href) || !velo || riduciMovimento()) {
    router.push(href);
    return;
  }
  inCorso = true;
  await velo.copri();
  router.push(href);
  // se la pagina non cambia entro 2,5 s, svela comunque
  timerSicurezza = setTimeout(() => paginaCambiata(), 2500);
}

/** Chiamata da PageVeil quando cambia il percorso */
export async function paginaCambiata() {
  clearTimeout(timerSicurezza);
  const main = document.getElementById("contenuto");
  if (volo) {
    if (main) gsap.fromTo(main, { opacity: 0 }, { opacity: 1, duration: 0.6, delay: 0.25, ease: "power2.out" });
    return;
  }
  if (main) gsap.set(main, { opacity: 1 });
  if (inCorso && velo) {
    await velo.svela();
    inCorso = false;
  }
  attesaRivela?.();
}

/** Card → scheda: il render del prodotto vola nella sua nuova posizione. */
export function voloVersoScheda(slug: string, sorgente: HTMLElement, href: string, router: Router) {
  if (riduciMovimento() || inCorso) {
    vai(href, router);
    return;
  }
  const r = sorgente.getBoundingClientRect();
  const clone = sorgente.cloneNode(true) as HTMLElement;
  Object.assign(clone.style, {
    position: "fixed",
    left: `${r.left}px`,
    top: `${r.top}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
    margin: "0",
    zIndex: "85",
    pointerEvents: "none",
  });
  clone.setAttribute("aria-hidden", "true");
  document.body.appendChild(clone);
  volo = { slug, clone };
  const main = document.getElementById("contenuto");
  if (main) gsap.to(main, { opacity: 0, duration: 0.3, ease: "power2.in" });
  setTimeout(() => router.push(href), 220);
  // sicurezza: se la scheda non arriva, il clone sparisce
  timerSicurezza = setTimeout(() => chiudiVolo(), 3000);
}

function chiudiVolo() {
  if (!volo) return;
  const c = volo.clone;
  volo = null;
  gsap.to(c, { opacity: 0, duration: 0.3, onComplete: () => c.remove() });
  const main = document.getElementById("contenuto");
  if (main) gsap.to(main, { opacity: 1, duration: 0.3 });
}

/** Chiamata dalla scheda prodotto quando il bersaglio è montato */
export function atterra(slug: string, bersaglio: HTMLElement) {
  if (!volo || volo.slug !== slug) return false;
  clearTimeout(timerSicurezza);
  const { clone } = volo;
  volo = null;
  bersaglio.style.opacity = "0";
  Flip.fit(clone, bersaglio, {
    duration: 0.95,
    ease: "expo.inOut",
    onComplete: () => {
      bersaglio.style.opacity = "";
      clone.remove();
    },
  });
  return true;
}
