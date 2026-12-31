"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from "react";

/**
 * Segna `data-visto` quando il blocco entra nello schermo, una volta sola: il movimento lo fa il CSS (home.css).
 * Senza JavaScript o con il movimento ridotto tutto è già al suo posto.
 */
export function Visto<T extends ElementType = "div">({
  as,
  children,
  soglia = 0.25,
  ...resto
}: { as?: T; children: ReactNode; soglia?: number } & Omit<ComponentPropsWithoutRef<T>, "as" | "children">) {
  const Tag = (as ?? "div") as ElementType;
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([v]) => {
        if (!v.isIntersecting) return;
        el.setAttribute("data-visto", "");
        io.disconnect();
      },
      { threshold: soglia, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [soglia]);
  return (
    <Tag ref={ref} data-anima="" {...resto}>
      {children}
    </Tag>
  );
}
