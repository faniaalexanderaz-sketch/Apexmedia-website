"use client";

import { useEffect, useRef } from "react";

/** Coriandoli rossi una volta sola (canvas, ~2,5 s). Con "riduci movimento" non partono. */
export default function Coriandoli() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const W = innerWidth,
      H = innerHeight;
    c.width = W * dpr;
    c.height = H * dpr;
    ctx.scale(dpr, dpr);
    const colori = ["#E23B33", "#B82A24", "#f0544b", "#ffffff", "#ff8a80"];
    const pezzi = Array.from({ length: Math.min(140, Math.round(W / 6)) }, () => ({
      x: W / 2 + (Math.random() - 0.5) * W * 0.3,
      y: H * 0.35,
      vx: (Math.random() - 0.5) * 14,
      vy: -Math.random() * 14 - 4,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      w: 6 + Math.random() * 6,
      h: 3 + Math.random() * 4,
      c: colori[(Math.random() * colori.length) | 0],
    }));
    let id = 0;
    const inizio = performance.now();
    const passo = (t: number) => {
      const vita = (t - inizio) / 2600;
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, vita - 0.6) / 0.4);
      for (const p of pezzi) {
        p.vy += 0.35;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)));
        ctx.restore();
      }
      if (vita < 1) id = requestAnimationFrame(passo);
      else ctx.clearRect(0, 0, W, H);
    };
    id = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(id);
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] h-full w-full" />;
}
