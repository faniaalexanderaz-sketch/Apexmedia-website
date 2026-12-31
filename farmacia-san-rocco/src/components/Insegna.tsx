"use client";

import { useEffect, useRef } from "react";
import { adesso, statoApertura } from "@/lib/orari";

/**
 * L'insegna a led della farmacia: una griglia di puntini verdi che lampeggia a scatti.
 * Alterna la croce, la parola APERTA o CHIUSA (dagli orari veri) e l'ora di Alessandria.
 * Cambia solo l'opacità dei puntini. Senza script, o con il movimento ridotto, resta la croce accesa.
 */
const LATO = 25;
const BRACCIO = 9;

// Caratteri 3×5, una stringa per riga.
const LETTERE: Record<string, string[]> = {
  A: ["010", "101", "111", "101", "101"],
  P: ["110", "101", "110", "100", "100"],
  E: ["111", "100", "110", "100", "111"],
  R: ["110", "101", "110", "101", "101"],
  T: ["111", "010", "010", "010", "010"],
  C: ["011", "100", "100", "100", "011"],
  H: ["101", "101", "111", "101", "101"],
  I: ["111", "010", "010", "010", "111"],
  U: ["101", "101", "101", "101", "111"],
  S: ["011", "100", "010", "001", "110"],
  "0": ["111", "101", "101", "101", "111"],
  "1": ["010", "110", "010", "010", "111"],
  "2": ["110", "001", "010", "100", "111"],
  "3": ["110", "001", "010", "001", "110"],
  "4": ["101", "101", "111", "001", "001"],
  "5": ["111", "100", "110", "001", "110"],
  "6": ["011", "100", "111", "101", "111"],
  "7": ["111", "001", "010", "010", "010"],
  "8": ["111", "101", "111", "101", "111"],
  "9": ["111", "101", "111", "001", "110"],
  ":": ["0", "1", "0", "1", "0"],
};

const indice = (x: number, y: number) => y * LATO + x;
const DA = (LATO - BRACCIO) / 2;
const A = DA + BRACCIO;
const CENTRO = (LATO - 1) / 2;
const inCroce = (x: number, y: number) => (x >= DA && x < A) || (y >= DA && y < A);
const distanza = (x: number, y: number) => Math.max(Math.abs(x - CENTRO), Math.abs(y - CENTRO));

function croce(fino = 99, da = 0): Set<number> {
  const s = new Set<number>();
  for (let y = 0; y < LATO; y++)
    for (let x = 0; x < LATO; x++) {
      const d = distanza(x, y);
      if (inCroce(x, y) && d <= fino && d >= da) s.add(indice(x, y));
    }
  return s;
}

function scritta(testo: string): Set<number> {
  const s = new Set<number>();
  const glifi = [...testo].map((c) => LETTERE[c]).filter(Boolean);
  const larga = glifi.reduce((n, g) => n + g[0].length, 0) + glifi.length - 1;
  let x0 = Math.floor((LATO - larga) / 2);
  const y0 = Math.floor((LATO - 5) / 2);
  for (const g of glifi) {
    g.forEach((riga, r) => [...riga].forEach((v, c) => v === "1" && s.add(indice(x0 + c, y0 + r))));
    x0 += g[0].length + 1;
  }
  return s;
}

const VUOTO = new Set<number>();

export function Insegna({ className = "" }: { className?: string }) {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = svg.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const punti = Array.from(el.querySelectorAll("circle"));
    const box = el.parentElement!;
    let passo = 0;
    let visibile = true;

    const sequenza = () => {
      const ora = new Date();
      const s = statoApertura(ora);
      const { minuti } = adesso(ora);
      const orologio = `${Math.floor(minuti / 60)}:${String(minuti % 60).padStart(2, "0")}`;
      const parola = scritta(s.aperta ? "APERTA" : "CHIUSA");
      const cifre = scritta(orologio);
      const piena = croce();
      return [
        croce(1),
        croce(4),
        croce(8),
        piena,
        piena,
        VUOTO,
        piena,
        croce(99, 9),
        piena,
        piena,
        VUOTO,
        parola,
        parola,
        parola,
        parola,
        VUOTO,
        cifre,
        cifre,
        cifre,
        cifre,
        VUOTO,
      ];
    };

    let fotogrammi = sequenza();
    const disegna = () => {
      if (!visibile) return;
      if (passo % fotogrammi.length === 0) fotogrammi = sequenza();
      const acceso = fotogrammi[passo % fotogrammi.length];
      for (let i = 0; i < punti.length; i++) punti[i].classList.toggle("su", acceso.has(i));
      passo++;
    };

    box.classList.add("insegna-viva");
    disegna();
    const id = window.setInterval(disegna, 420);
    const oss = new IntersectionObserver(([e]) => (visibile = e.isIntersecting));
    oss.observe(box);
    return () => {
      window.clearInterval(id);
      oss.disconnect();
      box.classList.remove("insegna-viva");
    };
  }, []);

  const punti = [];
  for (let y = 0; y < LATO; y++)
    for (let x = 0; x < LATO; x++)
      punti.push(
        <circle key={indice(x, y)} cx={x + 0.5} cy={y + 0.5} r={0.36} data-croce={inCroce(x, y) ? "" : undefined} />,
      );

  return (
    <div className={`insegna ${className}`} aria-hidden>
      <svg ref={svg} viewBox={`0 0 ${LATO} ${LATO}`}>
        {punti}
      </svg>
    </div>
  );
}
