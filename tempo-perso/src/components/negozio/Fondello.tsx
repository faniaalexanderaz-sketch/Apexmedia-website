"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/** Anteprima del fondello inciso: le lettere si scrivono come col bulino. */
export function FondelloInciso({ testo, nome, numero }: { testo: string; nome: string; numero: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const taglio = useRef<SVGRectElement>(null);
  const bulino = useRef<SVGGElement>(null);
  const scritta = useRef<SVGTextElement>(null);
  const t = testo.trim();
  const corpo = t.length > 14 ? 17 : t.length > 9 ? 21 : 26;

  useEffect(() => {
    const s = scritta.current, r = taglio.current, b = bulino.current;
    if (!s || !r || !b) return;
    const ridotto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const box = s.getBBox();
    const n = Math.max(1, t.length);
    if (!t || ridotto) {
      gsap.set(r, { attr: { width: 400 } });
      gsap.set(b, { opacity: 0 });
      return;
    }
    gsap.set(r, { attr: { x: box.x - 4, width: 0 } });
    const tl = gsap.timeline({ delay: 0.15 });
    tl.set(b, { opacity: 1, x: box.x, y: box.y + box.height * 0.75 });
    for (let i = 0; i < n; i++) {
      // ogni lettera: il bulino affonda, scava, si rialza
      let fine = box.width;
      try {
        fine = s.getEndPositionOfChar(i).x - box.x;
      } catch {}
      tl.to(r, { attr: { width: fine + 6 }, duration: 0.11, ease: "tp.scatto" }).to(b, { x: box.x + fine, duration: 0.11, ease: "tp.scatto" }, "<").to(b, { y: box.y + box.height * 0.35, duration: 0.05, yoyo: true, repeat: 1, ease: "sine.inOut" }, "<");
    }
    tl.to(b, { opacity: 0, duration: 0.4, ease: "tp.molla" });
    return () => {
      tl.kill();
    };
  }, [t]);

  const anello = `TEMPO PERSO · ${nome.toUpperCase()} · ACCIAIO 316L · N. ${numero} · ALESSANDRIA · `;
  return (
    <svg ref={svg} viewBox="0 0 400 400" className="fondello-inciso" role="img" aria-label={t ? `Anteprima dell'incisione: ${t}` : "Fondello senza incisione"}>
      <defs>
        <radialGradient id="acc" cx="42%" cy="36%" r="70%">
          <stop offset="0" stopColor="#F1ECE2" />
          <stop offset="0.55" stopColor="#8D9096" />
          <stop offset="1" stopColor="#5d6066" />
        </radialGradient>
        <pattern id="spazzolato" width="400" height="400" patternUnits="userSpaceOnUse">
          {Array.from({ length: 40 }, (_, i) => (
            <circle key={i} cx="200" cy="200" r={40 + i * 4} fill="none" stroke="#F1ECE2" strokeOpacity={i % 2 ? 0.05 : 0.09} strokeWidth="1" />
          ))}
        </pattern>
        <path id="anelloF" d="M200,200 m-150,0 a150,150 0 1,1 300,0 a150,150 0 1,1 -300,0" />
        <clipPath id="scavo">
          <rect ref={taglio} x="0" y="120" width="400" height="160" />
        </clipPath>
      </defs>
      <circle cx="200" cy="200" r="196" fill="#3a3c40" />
      <circle cx="200" cy="200" r="188" fill="url(#acc)" />
      <circle cx="200" cy="200" r="188" fill="url(#spazzolato)" />
      <circle cx="200" cy="200" r="132" fill="none" stroke="#121314" strokeOpacity="0.35" />
      <circle cx="200" cy="200" r="133" fill="none" stroke="#F1ECE2" strokeOpacity="0.5" />
      <text fontFamily="var(--f-mono)" fontSize="10.5" letterSpacing="2.4" fill="#121314" fillOpacity="0.6">
        <textPath href="#anelloF">{anello + anello.slice(0, 40)}</textPath>
      </text>
      {t ? (
        <g clipPath="url(#scavo)">
          <text x="200" y="208" textAnchor="middle" fontFamily="var(--f-titolo)" fontSize={corpo * 1.4} fill="#F1ECE2" fillOpacity="0.55" dy="1.2">
            {t}
          </text>
          <text ref={scritta} x="200" y="208" textAnchor="middle" fontFamily="var(--f-titolo)" fontSize={corpo * 1.4} fill="#121314" fillOpacity="0.72">
            {t}
          </text>
        </g>
      ) : (
        <text x="200" y="206" textAnchor="middle" fontFamily="var(--f-mono)" fontSize="11" letterSpacing="2" fill="#121314" fillOpacity="0.5">
          SCRIVI QUI SOTTO: FINO A 20 CARATTERI
        </text>
      )}
      <g ref={bulino} opacity="0">
        <path d="M0 0 L22 -26 L26 -22 Z" fill="#B9A27A" />
        <circle r="1.6" fill="#F1ECE2" />
      </g>
    </svg>
  );
}
