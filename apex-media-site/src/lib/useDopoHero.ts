"use client";

import { useEffect, useState } from "react";

/**
 * Vero quando l’hero è uscito dallo schermo e nessuna delle zone indicate è visibile
 * (per esempio il test stesso, i contatti, il footer): lì il pulsante fisso darebbe solo fastidio.
 */
export function useDopoHero(zone: string[]) {
  const [show, setShow] = useState(false);
  const chiave = zone.join(",");

  useEffect(() => {
    const hero = document.querySelector("[data-hero]");
    const hide = chiave
      .split(",")
      .map((s) => document.querySelector(s))
      .filter(Boolean) as Element[];
    if (!hero) return;
    const visibili = new Set<Element>();
    let heroVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.target === hero) heroVisible = en.isIntersecting;
          else if (en.isIntersecting) visibili.add(en.target);
          else visibili.delete(en.target);
        }
        setShow(!heroVisible && visibili.size === 0);
      },
      { threshold: 0.05 },
    );
    io.observe(hero);
    hide.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [chiave]);

  return show;
}
