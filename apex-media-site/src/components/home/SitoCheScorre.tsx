"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

/**
 * Il sito nel telefono davanti: si vede subito la prima schermata, poi, a pagina caricata,
 * arriva la pagina intera e scorre piano (CSS, .tel-lunga). Con il movimento ridotto resta ferma.
 */
export function SitoCheScorre({ src, width, height }: { src: string; width: number; height: number }) {
  const [carica, setCarica] = useState(false);
  const [pronta, setPronta] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t: number;
    const parti = () => {
      t = window.setTimeout(() => setCarica(true), 1200);
    };
    if (document.readyState === "complete") parti();
    else window.addEventListener("load", parti, { once: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("load", parti);
    };
  }, []);
  if (!carica) return null;
  return <Image src={src} width={width} height={height} alt="" sizes="(min-width: 1024px) 320px, 190px" className="tel-lunga" data-pronta={pronta || undefined} onLoad={() => setPronta(true)} />;
}
