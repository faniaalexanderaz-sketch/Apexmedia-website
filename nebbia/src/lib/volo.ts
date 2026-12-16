"use client";
// Aggiunta al carrello: il flacone si rimpicciolisce e scivola nel carrello, lasciando una piccola nuvola.
import { gsap, menoMovimento } from "./movimento";

export function vola(sorgente: HTMLElement | null) {
  const meta = document.querySelector<HTMLElement>("[data-carrello]");
  if (!sorgente || !meta || menoMovimento()) return;
  const a = sorgente.getBoundingClientRect();
  const b = meta.getBoundingClientRect();
  if (a.width === 0) return;
  const bersaglioVisibile = b.width > 0;

  const copia = sorgente.cloneNode(true) as HTMLElement;
  copia.className = "volo";
  copia.removeAttribute("id");
  Object.assign(copia.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, margin: "0", transform: "none" });
  document.body.appendChild(copia);

  const nuvola = document.createElement("div");
  nuvola.className = "sbuffo";
  Object.assign(nuvola.style, { left: `${a.left + a.width / 2}px`, top: `${a.top + a.height * 0.6}px` });
  document.body.appendChild(nuvola);

  if (!bersaglioVisibile) {
    // il carrello è nascosto (cassetto o foglio aperto): resta solo la nuvola, il flacone sfuma sul posto
    copia.remove();
    gsap.timeline({ onComplete: () => nuvola.remove() })
      .fromTo(nuvola, { scale: 0.3, opacity: 0 }, { scale: 1.4, opacity: 1, duration: 0.45, ease: "nebbia" })
      .to(nuvola, { scale: 2.2, opacity: 0, duration: 0.9, ease: "vapore" });
    return;
  }
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const scala = Math.min(0.14, 28 / a.height);

  const tl = gsap.timeline({ onComplete: () => (copia.remove(), nuvola.remove()) });
  tl.fromTo(nuvola, { scale: 0.3, opacity: 0 }, { scale: 1.5, opacity: 1, duration: 0.5, ease: "nebbia" }, 0)
    .to(nuvola, { scale: 2.3, opacity: 0, duration: 1.1, ease: "vapore" }, 0.45)
    .to(copia, { scale: 0.82, duration: 0.25, ease: "nebbia" }, 0)
    // arco: prima sale un poco, poi scende nel carrello
    .to(copia, { x: dx, duration: 0.85, ease: "power2.inOut" }, 0.2)
    .to(copia, { y: dy - 60, duration: 0.42, ease: "power2.out" }, 0.2)
    .to(copia, { y: dy, duration: 0.43, ease: "power2.in" }, 0.62)
    .to(copia, { scale: scala, duration: 0.85, ease: "power3.in" }, 0.2)
    .to(copia, { opacity: 0, duration: 0.15 }, 0.95)
    .fromTo(meta, { scale: 1 }, { scale: 1.12, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" }, 1.0);
}
