"use client";

import { useEffect, useState } from "react";
import { Marchio } from "./Logo";

/** Il logo animato di 1 secondo all'apertura. Una volta per visita, non blocca nulla. */
export default function Apertura() {
  const [vedi, setVedi] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("ybd-intro")) return;
      sessionStorage.setItem("ybd-intro", "1");
    } catch {}
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVedi(true);
    const t = setTimeout(() => setVedi(false), 1300);
    return () => clearTimeout(t);
  }, []);

  if (!vedi) return null;
  return (
    <div aria-hidden="true" className="intro pointer-events-none fixed inset-0 z-[80] grid place-items-center bg-ink">
      <Marchio animato className="w-[min(56vw,320px)] text-panna" />
    </div>
  );
}
