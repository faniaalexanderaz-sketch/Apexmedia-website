import type { Zona } from "@/lib/tipi";

// Mappa stilizzata di Alessandria (non in scala): 1000 × 700.
// Il Tanaro passa a nord-ovest del centro e sale verso nord-est, la Bormida chiude la città a est.
export const MAPPA = { w: 1000, h: 700 };

export const QUARTIERI: Record<Zona, { centro: [number, number]; poligono: string; raggio: number }> = {
  "Valle San Bartolomeo": { centro: [480, 105], raggio: 60, poligono: "M360 40 L600 30 L640 120 L560 175 L400 170 L340 110 Z" },
  Orti: { centro: [625, 250], raggio: 55, poligono: "M560 190 L690 165 L760 230 L720 320 L600 320 L560 260 Z" },
  Centro: { centro: [470, 340], raggio: 70, poligono: "M390 250 L555 235 L600 320 L585 420 L470 445 L380 415 L360 330 Z" },
  "Pista Vecchia": { centro: [305, 345], raggio: 45, poligono: "M250 280 L365 265 L360 330 L375 410 L285 420 L240 350 Z" },
  Pista: { centro: [165, 410], raggio: 60, poligono: "M70 330 L240 300 L240 350 L285 420 L250 500 L120 510 L60 430 Z" },
  Galimberti: { centro: [340, 510], raggio: 50, poligono: "M285 420 L380 415 L420 470 L400 580 L290 590 L250 500 Z" },
  Cristo: { centro: [520, 540], raggio: 65, poligono: "M420 470 L470 445 L585 420 L650 500 L630 620 L480 650 L400 580 Z" },
  Spinetta: { centro: [870, 480], raggio: 55, poligono: "M800 400 L940 380 L970 500 L920 590 L810 580 L780 480 Z" },
};

// Fiumi come tracciati morbidi.
export const TANARO = "M0 300 C 120 260, 210 250, 300 225 S 420 185, 520 180 S 700 150, 800 110 S 940 60, 1000 50";
export const BORMIDA = "M700 700 C 720 620, 740 560, 760 500 S 790 380, 790 300 S 820 160, 850 95";
