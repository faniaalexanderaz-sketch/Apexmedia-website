"use client";

import { useEffect, useRef, useState } from "react";
import { caricaGsap, movimentoRidotto, quandoLibero } from "@/lib/gsap";

// L'elemento firma: una ciocca (tre fili) che attraversa la rivista e si disegna mentre scorri,
// cambiando colore pagina dopo pagina: rame → biondo → lavanda.

type Geo = { w: number; h: number; d: string[] };

function traccia(w: number, h: number, sfasa: number, ampiezza: number) {
  const passo = w < 760 ? 520 : 760;
  const punti: [number, number][] = [];
  let i = 0;
  for (let y = 0; y <= h + passo; y += passo, i++) {
    const lato = i % 2 === 0 ? 0.95 : 0.05;
    const x = w * (lato + (Math.sin(i * 1.7 + sfasa) * ampiezza) / w);
    punti.push([x, Math.min(y + Math.cos(i + sfasa) * 40, h)]);
  }
  // Catmull-Rom → curve di Bézier: una linea sola, morbida
  let d = `M${punti[0][0].toFixed(1)} ${punti[0][1].toFixed(1)}`;
  for (let k = 0; k < punti.length - 1; k++) {
    const p0 = punti[k - 1] ?? punti[k];
    const p1 = punti[k];
    const p2 = punti[k + 1];
    const p3 = punti[k + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 5, p1[1] + (p2[1] - p0[1]) / 5];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 5, p2[1] - (p3[1] - p1[1]) / 5];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

export function Ciocca() {
  const box = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);

  useEffect(() => {
    const el = box.current?.parentElement;
    if (!el) return;
    const misura = () => {
      const w = el.clientWidth;
      const h = el.scrollHeight;
      const a = w < 760 ? 20 : 60;
      setGeo({ w, h, d: [traccia(w, h, 0, a), traccia(w, h, 0.35, a + 14), traccia(w, h, -0.3, a - 10)] });
    };
    misura();
    const ro = new ResizeObserver(misura);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!geo || movimentoRidotto()) return;
    let pulisci = () => {};
    let vivo = true;
    quandoLibero(async () => {
      const { gsap } = await caricaGsap();
      if (!vivo || !box.current) return;
      const fili = box.current.querySelectorAll<SVGPathElement>("path");
      const ctx = gsap.context(() => {
        fili.forEach((p, i) => {
          const l = p.getTotalLength();
          gsap.set(p, { strokeDasharray: l, strokeDashoffset: l });
          gsap.to(p, {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: { trigger: box.current!.parentElement, start: `top ${70 - i * 6}%`, end: "bottom bottom", scrub: 0.8 + i * 0.4 },
          });
        });
      });
      pulisci = () => ctx.revert();
    });
    return () => {
      vivo = false;
      pulisci();
    };
  }, [geo]);

  return (
    <div className="ciocca" ref={box} aria-hidden="true">
      {geo && (
        <svg width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`} fill="none">
          <defs>
            <linearGradient id="ciocca-g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={geo.h}>
              <stop offset="0" stopColor="#B5562B" />
              <stop offset="0.3" stopColor="#B5562B" />
              <stop offset="0.5" stopColor="#D2A15A" />
              <stop offset="0.68" stopColor="#D2A15A" />
              <stop offset="0.85" stopColor="#A9A6DA" />
              <stop offset="1" stopColor="#C8C6E8" />
            </linearGradient>
          </defs>
          {geo.d.map((d, i) => (
            <path key={i} d={d} stroke="url(#ciocca-g)" strokeWidth={i === 0 ? 2.6 : 1.1} strokeLinecap="round" opacity={i === 0 ? 0.9 : 0.6} />
          ))}
        </svg>
      )}
    </div>
  );
}
