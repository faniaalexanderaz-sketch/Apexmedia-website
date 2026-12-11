"use client";
// Caviale: perle in particelle che reagiscono al cursore. Dimezzate su mobile, ferme con movimento ridotto.
import { useEffect, useRef } from "react";
import { riduciMovimento } from "@/lib/gsap";

export function Perle({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current!;
    const g = c.getContext("2d")!;
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const N = mobile ? 70 : 140;
    const dpr = Math.min(window.devicePixelRatio, 2);
    let w = 0, h = 0;

    // sprite della perla disegnato una volta sola
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const s = sprite.getContext("2d")!;
    const rg = s.createRadialGradient(24, 22, 2, 32, 32, 31);
    rg.addColorStop(0, "#6f6a5e");
    rg.addColorStop(0.18, "#2b2c2a");
    rg.addColorStop(0.75, "#0f1112");
    rg.addColorStop(1, "rgba(10,12,14,0)");
    s.fillStyle = rg;
    s.beginPath();
    s.arc(32, 32, 31, 0, Math.PI * 2);
    s.fill();
    s.fillStyle = "rgba(232,211,160,.85)";
    s.beginPath();
    s.ellipse(23, 21, 6, 4, -0.6, 0, Math.PI * 2);
    s.fill();

    const p = Array.from({ length: N }, () => ({ x: 0, y: 0, ox: 0, oy: 0, vx: 0, vy: 0, r: 0, f: Math.random() * Math.PI * 2 }));
    function disponi() {
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      p.forEach((q) => {
        q.ox = q.x = Math.random() * w;
        q.oy = q.y = Math.random() * h;
        q.r = 4 + Math.random() ** 2 * 12;
      });
    }
    disponi();

    const mouse = { x: -9999, y: -9999 };
    const muovi = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const esci = () => ((mouse.x = -9999), (mouse.y = -9999));

    function disegna(t: number) {
      g.clearRect(0, 0, w, h);
      for (const q of p) {
        q.f += 0.004;
        const tx = q.ox + Math.sin(q.f + t * 0.0002) * 18;
        const ty = q.oy + Math.cos(q.f * 1.3 + t * 0.00017) * 14;
        const dx = q.x - mouse.x, dy = q.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 150 * 150) {
          const d = Math.sqrt(d2) || 1;
          const forza = (1 - d / 150) * 2.4;
          q.vx += (dx / d) * forza;
          q.vy += (dy / d) * forza;
        }
        q.vx += (tx - q.x) * 0.012;
        q.vy += (ty - q.y) * 0.012;
        q.vx *= 0.9;
        q.vy *= 0.9;
        q.x += q.vx;
        q.y += q.vy;
        g.globalAlpha = 0.35 + (q.r / 16) * 0.6;
        g.drawImage(sprite, q.x - q.r, q.y - q.r, q.r * 2, q.r * 2);
      }
      g.globalAlpha = 1;
    }

    if (riduciMovimento()) {
      disegna(0);
      return;
    }
    let raf = 0;
    const ciclo = (t: number) => {
      disegna(t);
      raf = requestAnimationFrame(ciclo);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(ciclo);
    });
    io.observe(c);
    const sezione = c.parentElement!;
    sezione.addEventListener("pointermove", muovi, { passive: true });
    sezione.addEventListener("pointerleave", esci);
    window.addEventListener("resize", disponi);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      sezione.removeEventListener("pointermove", muovi);
      sezione.removeEventListener("pointerleave", esci);
      window.removeEventListener("resize", disponi);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`absolute inset-0 h-full w-full ${className}`} />;
}
