"use client";
import { useEffect, useState } from "react";

export function useMedia(query: string, initial = false): boolean {
  const [v, setV] = useState(initial);
  useEffect(() => {
    const m = window.matchMedia(query);
    setV(m.matches);
    const on = () => setV(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [query]);
  return v;
}

export const useDesktop = () => useMedia("(min-width: 900px)", true);
export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");
