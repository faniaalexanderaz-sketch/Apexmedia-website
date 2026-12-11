"use client";
// Intro della prima visita (max 2,2 s, saltabile). L'animazione è tutta CSS (intro.css):
// parte al primo frame, senza aspettare JavaScript. Qui solo il "Salta" e la pulizia.
import { useEffect } from "react";
import { Monogramma } from "../brand/Logo";
import { t } from "@/i18n";

export function Intro() {
  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("intro-on")) return;
    const salta = () => html.classList.add("intro-saltata");
    const tasto = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") salta();
    };
    window.addEventListener("keydown", tasto);
    const fine = setTimeout(() => html.classList.add("intro-finita"), 2250);
    return () => {
      window.removeEventListener("keydown", tasto);
      clearTimeout(fine);
    };
  }, []);

  return (
    <div id="intro" aria-hidden="true" onClick={() => document.documentElement.classList.add("intro-saltata")}>
      <div className="intro-tenda intro-alto" />
      <div className="intro-tenda intro-basso" />
      <svg className="intro-scena" viewBox="0 0 400 400">
        <defs>
          <radialGradient id="intro-perla" cx=".35" cy=".3" r=".8">
            <stop offset="0" stopColor="#fff6dc" />
            <stop offset=".4" stopColor="#e8d3a0" />
            <stop offset="1" stopColor="#7a5e22" />
          </radialGradient>
        </defs>
        <line className="intro-superficie" x1="40" y1="250" x2="360" y2="250" stroke="#c9a24b" strokeOpacity=".5" strokeWidth=".6" />
        {[0, 1, 2].map((i) => (
          <ellipse key={i} className={`intro-onda intro-onda-${i}`} cx="200" cy="250" rx="34" ry="7" fill="none" stroke="#c9a24b" strokeWidth="1.2" />
        ))}
        <circle className="intro-goccia" cx="200" cy="243" r="7" fill="url(#intro-perla)" />
      </svg>
      <div className="intro-mono">
        <Monogramma className="h-20 w-auto md:h-24" titolo="" />
        <span>AURUM NOIR</span>
      </div>
      <button type="button" className="intro-salta" tabIndex={-1}>
        {t.intro.salta}
      </button>
    </div>
  );
}
