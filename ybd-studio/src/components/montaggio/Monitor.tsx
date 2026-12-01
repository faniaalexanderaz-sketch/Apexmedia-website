"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { PORTFOLIO, SETTORI } from "@/lib/portfolio";
import { timecode } from "./Montaggio";

const SCALETTA = ["menu-ristorante", "parrucchiere-prezzi", "black-friday", "tessera-fedelta", "prezzo-ancora"];

/**
 * Il "program monitor": i tuoi video veri in sequenza, con timecode, griglia dei terzi,
 * area di sicurezza dei titoli e un taglio netto quando cambia clip.
 */
export default function Monitor() {
  const video = useRef<HTMLVideoElement>(null);
  const lampo = useRef<HTMLDivElement>(null);
  const tc = useRef<HTMLSpanElement>(null);
  const barra = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const lavoro = PORTFOLIO.find((l) => l.slug === SCALETTA[i])!;
  const settore = SETTORI.find((s) => s.id === lavoro.settore)!;

  // timecode e scrubber seguono il video vero
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let raf = 0;
    const giro = () => {
      if (tc.current) tc.current.textContent = timecode(v.currentTime);
      if (barra.current && v.duration) barra.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
      raf = requestAnimationFrame(giro);
    };
    raf = requestAnimationFrame(giro);
    const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fermo) v.play().catch(() => {});
    return () => cancelAnimationFrame(raf);
  }, [i]);

  // a fine clip: taglio netto (un lampo di un fotogramma) e si passa alla successiva
  function prossima() {
    gsap.fromTo(lampo.current, { opacity: 0.85 }, { opacity: 0, duration: 0.18, ease: "none" });
    setI((n) => (n + 1) % SCALETTA.length);
  }

  return (
    <div className="pannello crocini w-full" data-taglio="subito" data-ritardo="0.35">
      <div className="pannello-testa">
        <span className="pallini" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className="etichetta text-panna/80">Program</span>
        <span className="etichetta truncate text-fumo">{lavoro.slug}.mp4 · 1080×1920 · 25p</span>
        <span className="ml-auto flex items-center gap-2">
          <span className="rec lampeggia" aria-hidden />
          <span className="etichetta text-corallo">Live</span>
        </span>
      </div>

      <div className="griglia relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-[#0d0b12] sm:aspect-[5/5]">
        <div className="relative h-[88%] aspect-[9/16] overflow-hidden bg-ink">
          <video
            key={lavoro.slug}
            ref={video}
            src={`/portfolio/${lavoro.slug}-anteprima.mp4`}
            poster={`/portfolio/${lavoro.slug}.jpg`}
            muted
            playsInline
            autoPlay
            preload="auto"
            onEnded={prossima}
            aria-label={`Video di esempio: ${lavoro.titolo}`}
            className="absolute inset-0 h-full w-full object-cover"
          />
          {/* guide: terzi e area sicura per i titoli */}
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="absolute inset-y-0 left-1/3 w-px bg-panna/15" />
            <div className="absolute inset-y-0 left-2/3 w-px bg-panna/15" />
            <div className="absolute inset-x-0 top-1/3 h-px bg-panna/15" />
            <div className="absolute inset-x-0 top-2/3 h-px bg-panna/15" />
            <div className="absolute inset-[8%] border border-dashed border-lime/40" />
          </div>
          <div ref={lampo} aria-hidden className="absolute inset-0 bg-panna opacity-0" />
        </div>
        <span className="etichetta absolute left-3 top-3 text-panna/60">{settore.nome}</span>
        <span className="etichetta absolute right-3 top-3 text-panna/60">
          Clip {String(i + 1).padStart(2, "0")}/{String(SCALETTA.length).padStart(2, "0")}
        </span>
      </div>

      {/* trasporto */}
      <div className="flex items-center gap-4 border-t border-panna/10 px-3 py-2.5">
        <span ref={tc} className="mono w-[96px] text-[13px] tabular-nums text-lime">
          00:00:00:00
        </span>
        <div className="relative h-[3px] flex-1 bg-panna/12">
          <div ref={barra} className="absolute inset-0 origin-left scale-x-0 bg-lime" />
        </div>
        <button
          type="button"
          onClick={prossima}
          className="etichetta inline-flex min-h-9 items-center gap-1.5 rounded-sm border border-panna/20 px-2.5 text-panna/80 transition-colors hover:border-lime hover:text-lime"
        >
          Clip successiva
          <svg viewBox="0 0 16 16" className="h-3 w-3" aria-hidden>
            <path d="M3 3l7 5-7 5zM11 3h2v10h-2z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </div>
  );
}
