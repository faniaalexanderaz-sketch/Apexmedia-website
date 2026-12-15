"use client";

// Trascinamento che funziona con mouse, penna e dito.
// Mouse: si parte dopo 5 px di movimento. Dito: si tiene premuto 220 ms (così lo scorrimento
// normale della pagina resta libero), poi la scheda si "stacca" e segue il dito.
// La destinazione è l'elemento sotto il puntatore con l'attributo data-drop.

import { useCallback, useEffect, useRef, useState } from "react";

export type Trascinamento = { id: string; x: number; y: number; dx: number; dy: number; w: number; h: number; sopra: string | null };

/** Scorrimento automatico quando la scheda è vicina ai bordi del contenitore o della finestra. */
function scorriVicinoAiBordi(box: HTMLElement | null, x: number, y: number) {
  if (box) {
    const r = box.getBoundingClientRect();
    if (x < r.left + 56) box.scrollBy({ left: -14 });
    else if (x > r.right - 56) box.scrollBy({ left: 14 });
  }
  if (y < 70) window.scrollBy(0, -12);
  else if (y > window.innerHeight - 70) window.scrollBy(0, 12);
}

export function useTrascina({ onDrop, contenitore }: { onDrop: (id: string, dest: string) => void; contenitore?: React.RefObject<HTMLElement | null> }) {
  const [stato, setStato] = useState<Trascinamento | null>(null);
  const corrente = useRef<Trascinamento | null>(null);
  const ignoraClick = useRef(false);
  const onDropRef = useRef(onDrop);
  useEffect(() => {
    onDropRef.current = onDrop;
  }, [onDrop]);

  const aggiorna = useCallback(
    (x: number, y: number) => {
      const c = corrente.current;
      if (!c) return;
      const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-drop]");
      const nuovo = { ...c, x, y, sopra: el?.dataset.drop ?? null };
      corrente.current = nuovo;
      setStato(nuovo);
      scorriVicinoAiBordi(contenitore ? contenitore.current : null, x, y);
    },
    [contenitore],
  );

  const fine = useCallback(() => {
    const c = corrente.current;
    corrente.current = null;
    setStato(null);
    document.documentElement.classList.remove("trascinando");
    window.setTimeout(() => (ignoraClick.current = false), 60);
    if (c?.sopra) onDropRef.current(c.id, c.sopra);
  }, []);

  const inizia = useCallback((id: string, el: HTMLElement, x: number, y: number) => {
    const r = el.getBoundingClientRect();
    ignoraClick.current = true;
    const s = { id, x, y, dx: x - r.left, dy: y - r.top, w: r.width, h: r.height, sopra: null };
    corrente.current = s;
    setStato(s);
    document.documentElement.classList.add("trascinando");
    navigator.vibrate?.(12);
  }, []);

  /** Props da mettere sull'elemento trascinabile. */
  const maniglia = useCallback(
    (id: string) => ({
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType === "touch" || e.button !== 0) return;
        const el = e.currentTarget;
        const x0 = e.clientX;
        const y0 = e.clientY;
        let partito = false;
        const muovi = (ev: PointerEvent) => {
          if (!partito && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 5) {
            partito = true;
            inizia(id, el, x0, y0);
          }
          if (partito) aggiorna(ev.clientX, ev.clientY);
        };
        const su = () => {
          window.removeEventListener("pointermove", muovi);
          window.removeEventListener("pointerup", su);
          if (partito) fine();
          else ignoraClick.current = false;
        };
        window.addEventListener("pointermove", muovi);
        window.addEventListener("pointerup", su);
      },
      onTouchStart: (e: React.TouchEvent<HTMLElement>) => {
        if (e.touches.length !== 1) return;
        const el = e.currentTarget;
        const t0 = e.touches[0];
        const x0 = t0.clientX;
        const y0 = t0.clientY;
        let partito = false;
        let annullato = false;
        const timer = window.setTimeout(() => {
          if (annullato) return;
          partito = true;
          inizia(id, el, x0, y0);
        }, 220);
        const muovi = (ev: TouchEvent) => {
          const t = ev.touches[0];
          if (!partito) {
            if (Math.hypot(t.clientX - x0, t.clientY - y0) > 10) {
              annullato = true;
              clearTimeout(timer);
              pulisci();
            }
            return;
          }
          ev.preventDefault();
          aggiorna(t.clientX, t.clientY);
        };
        const su = () => {
          clearTimeout(timer);
          pulisci();
          if (partito) fine();
        };
        const pulisci = () => {
          window.removeEventListener("touchmove", muovi);
          window.removeEventListener("touchend", su);
          window.removeEventListener("touchcancel", su);
        };
        window.addEventListener("touchmove", muovi, { passive: false });
        window.addEventListener("touchend", su);
        window.addEventListener("touchcancel", su);
      },
      onContextMenu: (e: React.MouseEvent) => {
        if (corrente.current) e.preventDefault();
      },
    }),
    [aggiorna, fine, inizia],
  );

  /** Da chiamare nel click della scheda: false se il click è la fine di un trascinamento. */
  const clickValido = useCallback(() => {
    if (ignoraClick.current) {
      ignoraClick.current = false;
      return false;
    }
    return true;
  }, []);

  return { stato, maniglia, clickValido };
}
