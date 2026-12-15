"use client";

import { create } from "zustand";
import { caricaGsap, movimentoRidotto } from "./gsap";
import { useNegozio } from "./store";
import { vinoDa } from "@data/vini";

/** Messaggio breve dopo un'aggiunta al carrello (letto anche dagli screen reader). */
export const useAvviso = create<{ testo: string; n: number; mostra: (t: string) => void }>((set) => ({
  testo: "",
  n: 0,
  mostra: (testo) => set((s) => ({ testo, n: s.n + 1 })),
}));

/** La bottiglia vola nell'icona del carrello lungo una curva, poi l'icona fa un piccolo salto. */
export async function volaNelCarrello(origine: Element | null) {
  const meta = document.getElementById("icona-carrello");
  if (!origine || !meta || movimentoRidotto()) return;
  const { gsap } = await caricaGsap();
  const a = origine.getBoundingClientRect();
  const b = meta.getBoundingClientRect();
  if (a.width === 0) return;
  const clone = origine.cloneNode(true) as HTMLElement;
  clone.removeAttribute("id");
  clone.setAttribute("aria-hidden", "true");
  Object.assign(clone.style, {
    position: "fixed",
    left: `${a.left}px`,
    top: `${a.top}px`,
    width: `${a.width}px`,
    height: `${a.height}px`,
    margin: "0",
    zIndex: "80",
    pointerEvents: "none",
    transformOrigin: "50% 50%",
  });
  document.body.appendChild(clone);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const scala = Math.min(0.9, 30 / a.height);
  await gsap
    .to(clone, {
      duration: 0.95,
      ease: "power2.in",
      motionPath: { path: [{ x: 0, y: 0 }, { x: dx * 0.35, y: Math.min(dy, 0) - 140 }, { x: dx, y: dy }], curviness: 1.4 },
      scale: scala,
      rotation: 18,
      opacity: 0.85,
    })
    .then();
  clone.remove();
  gsap.fromTo(meta, { scale: 1 }, { scale: 1.18, duration: 0.16, yoyo: true, repeat: 1, ease: "power1.out" });
}

export function aggiungiBottiglia(slug: string, origine?: Element | null, qta = 1) {
  useNegozio.getState().aggiungi(slug, qta);
  const v = vinoDa(slug);
  useAvviso.getState().mostra(`${qta > 1 ? `${qta} × ` : ""}${v?.breve ?? "Bottiglia"} ${v?.annata ?? ""} nel carrello`);
  volaNelCarrello(origine ?? null);
}
