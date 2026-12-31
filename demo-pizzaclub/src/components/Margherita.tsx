"use client";
import { useEffect, useId, useRef } from "react";
import { CENTRO, CUORE, FOGLIA, GAMBO, PETALI_PRONTI } from "@/lib/fiore";

/* Il colore parte dal cuore e riempie il petalo come una macchia che si allarga, il petalo si tende e il gambo
   accusa il colpo. Tutto con un solo requestAnimationFrame: niente librerie. */
const DURATA = 1500; // un petalo, dondolio compreso
const PASSO = 260; // distanza tra un petalo e il successivo

const fuori = (x: number) => 1 - Math.pow(1 - x, 3);
/** macchia dal bordo mosso, centrata nel fiore */
function macchia(r: number, onda: number, fase: number): string {
  let d = "";
  for (let i = 0; i < 40; i++) {
    const t = (i / 40) * Math.PI * 2;
    const q = r + onda * (Math.sin(t * 9 + fase) + 0.6 * Math.sin(t * 14 - fase * 1.4));
    d += `${i ? "L" : "M"}${(CENTRO.x + q * Math.cos(t)).toFixed(1)} ${(CENTRO.y + q * Math.sin(t)).toFixed(1)}`;
  }
  return d + "Z";
}
const PIENO = macchia(120, 0, 0);
const VUOTO = "M0 0Z";
const giro = (i: number) => (i * 45 * Math.PI) / 180;

export function Margherita({ petali, da, tono = "nero", disegna = false, className, etichetta, ritardo = 0 }: {
  petali: number; da?: number; tono?: "nero" | "bianco"; disegna?: boolean; className?: string; etichetta?: string; ritardo?: number;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const svg = useRef<SVGSVGElement>(null);
  const primaDi = useRef(da ?? petali);
  const n = Math.max(0, Math.min(8, petali));

  useEffect(() => {
    const s = svg.current;
    if (!s) return;
    const clip = [...s.querySelectorAll<SVGPathElement>("[data-macchia]")];
    const pet = [...s.querySelectorAll<SVGGElement>("[data-petalo]")];
    const tutto = s.querySelector<SVGGElement>("[data-fiore]")!;
    const cuore = s.querySelector<SVGPathElement>("[data-cuore]")!;
    const ferma = () => {
      clip.forEach((c, i) => c.setAttribute("d", i < n ? PIENO : VUOTO));
      pet.forEach((p) => p.removeAttribute("transform"));
      tutto.removeAttribute("transform");
      cuore.style.fill = n === 8 ? "var(--giallo)" : "";
      cuore.removeAttribute("transform");
    };
    const prima = primaDi.current;
    primaDi.current = n;
    if (n <= prima || matchMedia("(prefers-reduced-motion: reduce)").matches) return ferma();

    clip.forEach((c, i) => c.setAttribute("d", i < prima ? PIENO : VUOTO));
    const nuovi = n - prima, inizio = performance.now() + ritardo;
    const fine = DURATA + (nuovi - 1) * PASSO + (n === 8 ? 900 : 0);
    let r = 0;
    const passo = (ora: number) => {
      const t = ora - inizio;
      if (t < 0) return void (r = requestAnimationFrame(passo));
      let angolo = 0;
      for (let k = 0; k < nuovi; k++) {
        const i = prima + k, q = t - k * PASSO;
        if (q <= 0) continue;
        const versa = Math.min(1, q / 620);
        clip[i].setAttribute("d", versa >= 1 ? PIENO : macchia(24 + 68 * fuori(versa), 3.4 * (1 - versa), q / 70));
        // il petalo si tende mentre il colore arriva in punta, poi torna con due oscillazioni
        const m = Math.max(0, q - 180) / 1000;
        const tende = m > 0 ? Math.exp(-5.2 * m) * Math.sin(m * 17) * 0.17 : 0;
        const a = giro(i) * (180 / Math.PI);
        pet[i].setAttribute("transform", `rotate(${a} ${CENTRO.x} ${CENTRO.y}) translate(${CENTRO.x} ${CENTRO.y}) scale(${1 - tende * 0.45} ${1 + tende}) translate(${-CENTRO.x} ${-CENTRO.y}) rotate(${-a} ${CENTRO.x} ${CENTRO.y})`);
        const lato = Math.sin(giro(i)) || 0.55;
        angolo += lato * 5 * Math.exp(-2.9 * m) * Math.sin(m * 9.5);
      }
      if (n === 8) {
        // ottavo petalo: il cuore si accende e i petali fanno un'onda in giro
        const z = t - (nuovi - 1) * PASSO - 560;
        if (z > 0) {
          const m = z / 1000;
          cuore.style.fill = "var(--giallo)";
          const g = 1 + Math.exp(-4.4 * m) * Math.sin(m * 14) * 0.16;
          cuore.setAttribute("transform", `translate(${CENTRO.x} ${CENTRO.y}) scale(${g}) translate(${-CENTRO.x} ${-CENTRO.y})`);
          for (let i = 0; i < 8; i++) {
            const w = m - i * 0.05;
            if (w <= 0) continue;
            const e = Math.exp(-4.6 * w) * Math.sin(w * 13) * 0.12, a = i * 45;
            pet[i].setAttribute("transform", `rotate(${a} ${CENTRO.x} ${CENTRO.y}) translate(${CENTRO.x} ${CENTRO.y}) scale(${1 - e * 0.3} ${1 + e}) translate(${-CENTRO.x} ${-CENTRO.y}) rotate(${-a} ${CENTRO.x} ${CENTRO.y})`);
          }
        }
      }
      tutto.setAttribute("transform", `rotate(${angolo.toFixed(2)} 106 232)`);
      if (t < fine) r = requestAnimationFrame(passo);
      else ferma();
    };
    r = requestAnimationFrame(passo);
    return () => {
      cancelAnimationFrame(r);
      ferma();
    };
  }, [n, ritardo]);

  return (
    <svg ref={svg} viewBox="-6 -4 212 244" className={`margherita su-${tono}${disegna ? " disegna" : ""}${className ? " " + className : ""}`} role="img" aria-label={etichetta ?? `Tessera: ${n} petali colorati su 8`}>
      <defs>
        {PETALI_PRONTI.map((_, i) => (
          <clipPath key={i} id={`${id}m${i}`}><path data-macchia d={i < (da ?? n) ? PIENO : VUOTO} /></clipPath>
        ))}
      </defs>
      <g data-fiore>
        <path className="tratto" d={GAMBO} pathLength={1} />
        <path className="tratto foglia" d={FOGLIA} pathLength={1} />
        {PETALI_PRONTI.map((d, i) => (
          <g key={i} data-petalo>
            <path className="fondo" d={d} />
            <path className="colore" d={d} clipPath={`url(#${id}m${i})`} />
            <path className="tratto" d={d} pathLength={1} style={{ animationDelay: `${i * 70}ms` }} />
          </g>
        ))}
        <path data-cuore className="tratto cuore" d={CUORE} pathLength={1} style={(da ?? n) === 8 ? { fill: "var(--giallo)" } : undefined} />
      </g>
    </svg>
  );
}
/** Versione ferma e muta, usata come disegno sul fondo delle testate */
export function MargheritaTratto({ className }: { className?: string }) {
  return (
    <svg viewBox="-6 -4 212 244" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
      <path d={GAMBO} /><path d={FOGLIA} fill="currentColor" />
      {PETALI_PRONTI.map((d, i) => <path key={i} d={d} />)}
      <path d={CUORE} />
    </svg>
  );
}
