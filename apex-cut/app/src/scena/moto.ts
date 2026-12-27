// Tutti i movimenti della scena, come funzioni pure del tempo: camera, entrate, moti continui, transizioni.
// Regola: almeno un'azione al secondo e mai una scena ferma. La camera non ha mai velocita' zero e
// a ogni secondo la parola riceve un "battito".
import type { Scena } from "../core/schema";
import { caso, expoFuori, limita, mescola, quartoFuori, rimbalzoMorbido, rimbalzoTerra } from "./matematica";

export interface PosaCamera {
  /** Rotazione attorno alla scena, in radianti (positivo = camera verso destra). */
  azimut: number;
  /** Altezza dello sguardo, in radianti. */
  elevazione: number;
  /** Moltiplicatore della distanza di base. */
  distanza: number;
  rollio: number;
  /** Spostamento laterale e verticale, in unita' di scena. */
  dx: number;
  dy: number;
}

export function versoDi(seme: number): 1 | -1 { return caso(seme)() < 0.5 ? -1 : 1; }

/** Posa della camera a un punto u (0 = inizio scena, 1 = fine). */
export function posaCamera(tipo: Scena["camera"], u: number, seme: number, energia: number): PosaCamera {
  const v = versoDi(seme);
  const fase = caso(seme + 17)() * Math.PI * 2;
  const e = energia;
  // un respiro leggero comune a tutte le camere: niente e' mai perfettamente fermo
  const respiro = Math.sin(u * Math.PI * 2 + fase) * 0.012 * e;
  switch (tipo) {
    case "orbita":
      return { azimut: v * mescola(-0.3, 0.3, u) * e, elevazione: 0.1 + 0.05 * Math.sin(u * Math.PI), distanza: 1 - 0.05 * u * e, rollio: respiro * 0.3, dx: 0, dy: 0 };
    case "carrello":
      return { azimut: v * mescola(-0.1, 0.1, u) * e, elevazione: 0.09, distanza: 1 - 0.03 * u, rollio: respiro * 0.3, dx: v * mescola(-2.2, 2.2, u) * e, dy: 0 };
    case "spinta":
      return { azimut: v * mescola(-0.06, 0.06, u) * e, elevazione: 0.1 - 0.03 * u, distanza: 1 + (0.13 - 0.25 * u) * e, rollio: respiro * 0.3, dx: 0, dy: 0 };
    case "gru":
      // la gru parte all'altezza normale e sale: scendendo sotto, gli oggetti in primo piano salirebbero
      // nell'inquadratura fino a coprire la parola
      return { azimut: v * mescola(-0.08, 0.08, u) * e, elevazione: 0.09 + 0.15 * u * e, distanza: 1 - 0.04 * u, rollio: respiro * 0.3, dx: 0, dy: 2.8 * u * e };
    case "dondolo":
      return { azimut: Math.sin(u * Math.PI * 2 + fase) * 0.13 * e + v * mescola(-0.06, 0.06, u), elevazione: 0.1 + Math.sin(u * Math.PI * 3 + fase) * 0.03 * e, distanza: 1 - 0.06 * u * e, rollio: Math.sin(u * Math.PI * 3 + fase) * 0.035 * e, dx: 0, dy: 0 };
  }
}

export interface StatoEntrata { visibile: boolean; dx: number; dy: number; dz: number; scala: number; rotY: number; rotZ: number }

const FERMO: StatoEntrata = { visibile: true, dx: 0, dy: 0, dz: 0, scala: 1, rotY: 0, rotZ: 0 };

/** Come entra un elemento. tau = fotogrammi passati dal suo "ritardo"; lato = -1 se sta a sinistra, 1 a destra. */
export function entrataElemento(tipo: Scena["elementi"][number]["entrata"], tau: number, fps: number, lato: number): StatoEntrata {
  if (tau < 0) return { ...FERMO, visibile: false };
  const t = tau / (0.45 * fps);
  if (t >= 1) return FERMO;
  switch (tipo) {
    case "cade": return { ...FERMO, dy: (1 - rimbalzoTerra(t)) * 16 };
    case "sale": return { ...FERMO, dy: -(1 - rimbalzoMorbido(t, 1.4)) * 12 };
    case "scivola": { const k = 1 - expoFuori(t); return { ...FERMO, dx: lato * k * 13, rotZ: -lato * k * 0.45 }; }
    case "spunta": return { ...FERMO, scala: Math.max(0.001, rimbalzoMorbido(t, 2.4)) };
    case "gira": { const k = 1 - expoFuori(t); return { ...FERMO, rotY: k * Math.PI * 1.5, scala: 1 - k * 0.5 }; }
    case "timbro": { const k = 1 - quartoFuori(t * 1.6); return { ...FERMO, scala: 1 + k * 1.1, dz: k * 4 }; }
  }
}

export interface StatoMoto { dy: number; rotY: number; rotZ: number; scala: number }

/** Movimento continuo di un elemento dopo l'entrata. sec = secondi dall'inizio della scena. */
export function motoElemento(tipo: Scena["elementi"][number]["moto"], sec: number, fase: number): StatoMoto {
  switch (tipo) {
    case "fermo": return { dy: 0, rotY: 0, rotZ: 0, scala: 1 };
    case "ondeggia": return { dy: 0, rotY: 0, rotZ: Math.sin(sec * 3.9 + fase) * 0.08, scala: 1 };
    case "ruota": return { dy: 0, rotY: sec * 1.7 + fase, rotZ: 0, scala: 1 };
    case "galleggia": return { dy: Math.sin(sec * 2.6 + fase) * 0.28, rotY: 0, rotZ: Math.sin(sec * 1.9 + fase) * 0.04, scala: 1 };
    case "pulsa": return { dy: 0, rotY: 0, rotZ: 0, scala: 1 + Math.sin(sec * 6.2 + fase) * 0.06 };
  }
}

/** Colpo che scatta a ogni secondo intero della scena e si spegne in 8 fotogrammi (1 → 0). */
export function battito(fLocale: number, fps: number): number {
  if (fLocale < fps) return 0;
  const tau = fLocale - Math.floor(fLocale / fps) * fps;
  const durata = Math.max(2, Math.round(fps * 0.27));
  return tau < durata ? Math.pow(1 - tau / durata, 2) : 0;
}

/** Quanti fotogrammi di transizione stanno sulla scena che entra (l'altra meta' sta su quella che esce). */
export function metaTransizione(durataEntrata: number, durataScena: number): number {
  return limita(Math.floor(durataEntrata / 2), 0, Math.floor(durataScena / 2));
}
