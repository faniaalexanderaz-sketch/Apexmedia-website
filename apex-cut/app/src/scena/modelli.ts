// Valori di partenza delle scene: tavolozze piene e vive, camere e transizioni che non si ripetono.
// Funzioni pure: stesso seme, stessa scena.
import type { ColoriScena, ElementoScena, Scena } from "../core/schema";
import { AMBIENTI, CAMERE } from "../core/schema";
import { coperture } from "./disposizione";
import { caso } from "./matematica";
import { TRANSIZIONI } from "./transizioni";

/** `aMano`: non viene mai proposta in automatico a una scena nuova (la sceglie chi fa il video, o uno stile). */
export interface Tavolozza { id: string; nome: string; colori: ColoriScena; accenti: string[]; aMano?: boolean }

/** Colori pieni. La prima e' quella di Apex Media. Il bianco e nero esiste solo se lo si chiede. */
export const TAVOLOZZE: ReadonlyArray<Tavolozza> = [
  { id: "apex", nome: "Apex", colori: { parete: "#5B2EFF", pavimento: "#3D17C9", parola: "#FFD84D", fianco: "#F29B1D", carta: "#F6F5F1", inchiostro: "#111111" }, accenti: ["#FFD84D", "#F6F5F1", "#FF5A4E"] },
  { id: "corallo", nome: "Corallo", colori: { parete: "#FF5A4E", pavimento: "#D93A2F", parola: "#FFF3D6", fianco: "#FFC53D", carta: "#FFF8EC", inchiostro: "#1A1210" }, accenti: ["#FFC53D", "#2B3FBF", "#FFF8EC"] },
  { id: "menta", nome: "Menta", colori: { parete: "#16C79A", pavimento: "#0E9A78", parola: "#11243B", fianco: "#F6416C", carta: "#FBFFF4", inchiostro: "#11243B" }, accenti: ["#F6416C", "#FFDE59", "#FBFFF4"] },
  { id: "sole", nome: "Sole", colori: { parete: "#FFC400", pavimento: "#F29B1D", parola: "#1F1FFF", fianco: "#0B0B9E", carta: "#FFFDF2", inchiostro: "#14142B" }, accenti: ["#FF4F79", "#1F1FFF", "#FFFDF2"] },
  { id: "cielo", nome: "Cielo", colori: { parete: "#2D7FF9", pavimento: "#1859C9", parola: "#FFFFFF", fianco: "#FF7A1A", carta: "#F4F8FF", inchiostro: "#0D1B33" }, accenti: ["#FF7A1A", "#FFE14D", "#F4F8FF"] },
  { id: "fucsia", nome: "Fucsia", colori: { parete: "#F0288C", pavimento: "#BF1A6B", parola: "#C8FF3D", fianco: "#62B800", carta: "#FFF5FA", inchiostro: "#240A1A" }, accenti: ["#C8FF3D", "#31D0FF", "#FFF5FA"] },
  { id: "notte", nome: "Notte", colori: { parete: "#1B1464", pavimento: "#100B45", parola: "#FF5A4E", fianco: "#B82A24", carta: "#F6F5F1", inchiostro: "#111111" }, accenti: ["#FFD84D", "#31D0FF", "#F6F5F1"] },
  { id: "terracotta", nome: "Terracotta", colori: { parete: "#C8643C", pavimento: "#8E4326", parola: "#F6E7CF", fianco: "#E0B46A", carta: "#FBF3E4", inchiostro: "#2A1A12" }, accenti: ["#E0B46A", "#5F6F3A", "#FBF3E4"] },
  { id: "oliva", nome: "Oliva", colori: { parete: "#66773A", pavimento: "#47552A", parola: "#F6E7CF", fianco: "#D98A3D", carta: "#FBF3E4", inchiostro: "#1F2414" }, accenti: ["#D98A3D", "#F6E7CF", "#B5482E"] },
  { id: "bianco_nero", nome: "Bianco e nero", colori: { parete: "#E9E7E1", pavimento: "#C9C6BE", parola: "#111111", fianco: "#4A4A4A", carta: "#FFFFFF", inchiostro: "#111111" }, accenti: ["#111111", "#FFFFFF", "#8A8A85"], aMano: true },
  // le tavolozze degli stili: chiare o scure, con un solo accento
  { id: "manifesto", nome: "Manifesto", colori: { parete: "#F6F5F1", pavimento: "#E6E3DA", parola: "#111111", fianco: "#5B2EFF", carta: "#FFFFFF", inchiostro: "#111111" }, accenti: ["#5B2EFF", "#111111", "#5B2EFF"], aMano: true },
  { id: "buio", nome: "Buio", colori: { parete: "#08080B", pavimento: "#15151B", parola: "#FFFFFF", fianco: "#9C9CA8", carta: "#F6F5F1", inchiostro: "#111111" }, accenti: ["#FFFFFF", "#9C9CA8", "#FFD84D"], aMano: true },
  { id: "rivista", nome: "Rivista", colori: { parete: "#F3EEE4", pavimento: "#E2DACB", parola: "#D2261C", fianco: "#111111", carta: "#FFFFFF", inchiostro: "#111111" }, accenti: ["#111111", "#D2261C", "#FFFFFF"], aMano: true },
  { id: "prova", nome: "Prova", colori: { parete: "#0E2A47", pavimento: "#0A1F36", parola: "#3DF5A6", fianco: "#17A974", carta: "#F4F8FF", inchiostro: "#0D1B33" }, accenti: ["#3DF5A6", "#FFD84D", "#F4F8FF"], aMano: true },
  { id: "studio", nome: "Studio", colori: { parete: "#ECEEF2", pavimento: "#D6DAE2", parola: "#14161C", fianco: "#5B2EFF", carta: "#FFFFFF", inchiostro: "#14161C" }, accenti: ["#5B2EFF", "#14161C", "#FFFFFF"], aMano: true },
  { id: "diretto", nome: "Diretto", colori: { parete: "#111111", pavimento: "#000000", parola: "#FFD84D", fianco: "#F29B1D", carta: "#FFFFFF", inchiostro: "#111111" }, accenti: ["#FFD84D", "#FFFFFF", "#FF5A4E"], aMano: true },
];

/** Tavolozze proposte in automatico: il bianco e nero e quelle degli stili restano fuori, si scelgono a mano. */
const A_COLORI = TAVOLOZZE.filter((t) => !t.aMano);

const scegli = <T,>(lista: ReadonlyArray<T>, r: () => number, evita: ReadonlyArray<T> = []): T => {
  const buone = lista.filter((x) => !evita.includes(x));
  const da = buone.length > 0 ? buone : lista;
  return da[Math.floor(r() * da.length)]!;
};

export interface Precedente { camera: Scena["camera"]; entrata: string; tavolozza: string; ambiente: Scena["ambiente"] }

/**
 * Una scena pronta a partire da parola e frase.
 * `prima` sono le scene che la precedono (l'ultima e' la piu' vicina): servono a non ripetersi.
 */
export function scenaPredefinita(seme: number, parola: string, frase: string, prima: ReadonlyArray<Precedente> = [], fps = 30): Scena {
  const r = caso(seme);
  const ultima = prima[prima.length - 1];
  const penultima = prima[prima.length - 2];
  const tav = scegli(A_COLORI, r, A_COLORI.filter((t) => t.id === ultima?.tavolozza));
  const cam = scegli(CAMERE, r, ultima ? [ultima.camera] : []);
  // mai la stessa transizione due volte di fila (la regola chiede "mai tre": qui si sta larghi)
  const usabili = TRANSIZIONI.filter((t) => t.id !== "taglio").map((t) => t.id);
  const entrata = scegli(usabili, r, [ultima?.entrata, penultima?.entrata].filter((x): x is string => !!x));
  // il buio non viene mai proposto da solo: lo sceglie chi fa il video, o uno stile
  const ambiente = scegli(AMBIENTI.filter((a) => a !== "buio"), r, ultima ? [ultima.ambiente] : []);
  return liberaLaParola({
    modello: "collage", seme, ambiente, trama: "liscia", colori: { ...tav.colori },
    parola: { testo: parola.slice(0, 24), spessore: 0.45 + r() * 0.35, materiale: "opaco", conta: false },
    frase: frase.slice(0, 120), camera: cam, energia: 1, entrata, durataEntrata: Math.round(fps * 0.4),
    elementi: elementiDiContorno(seme, tav, fps),
  });
}

const FORMATI_DI_CONTROLLO: ReadonlyArray<readonly [number, number]> = [[1080, 1920], [1080, 1350], [1080, 1080], [1920, 1080]];

/**
 * Gli oggetti di contorno non devono mai passare davanti a parola e frase, in nessun formato e in nessun
 * momento del movimento di camera. Chi ci passa viene allontanato e rimpicciolito; se non basta, tolto.
 */
export function liberaLaParola(scena: Scena): Scena {
  const elementi = scena.elementi.map((e) => ({ ...e }));
  const s = { ...scena, elementi };
  const copre = (): Set<string> => new Set(FORMATI_DI_CONTROLLO.flatMap(([l, a]) => coperture(s, l, a)));
  for (let giro = 0; giro < 5; giro++) {
    const c = copre();
    if (!c.size) return s;
    for (const e of elementi) if (c.has(e.id)) { e.z = Math.max(0.6, e.z - 0.07); e.scala = Math.max(0.4, e.scala * 0.9); e.x = e.x < 0 ? Math.max(-1, e.x - 0.1) : Math.min(1, e.x + 0.1); }
  }
  const c = copre();
  return { ...s, elementi: elementi.filter((e) => !c.has(e.id)) };
}

export function tavolozzaDi(colori: ColoriScena): Tavolozza | undefined {
  return TAVOLOZZE.find((t) => t.colori.parete === colori.parete && t.colori.parola === colori.parola);
}

/**
 * Oggetti con volume attorno alla parola: entrano uno alla volta, cosi' ogni secondo succede qualcosa.
 * Stanno ai lati e in alto: mai davanti alla parola.
 */
export function elementiDiContorno(seme: number, tav: Tavolozza, fps: number): ElementoScena[] {
  const r = caso(seme + 900);
  const solidi = ["sfera", "cubo", "anello", "cono", "moneta", "pillola", "cilindro"] as const;
  const entrate = ["cade", "sale", "spunta", "gira", "scivola"] as const;
  // in primo piano niente caduta dall'alto: passerebbe davanti alla parola e alla frase mentre entra
  const entrateDavanti = ["sale", "spunta", "gira", "scivola"] as const;
  const moti = ["galleggia", "ruota", "ondeggia", "pulsa"] as const;
  // posti fissi ai bordi dell'inquadratura, mescolati dal seme
  // primo piano in basso (passano vicini alla camera), poi in alto contro la parete e ai lati: mai sulla parola
  const davanti = [{ x: -0.72, y: -1, z: 0.92 }, { x: 0.6, y: -1, z: 0.95 }, { x: -0.05, y: -1, z: 0.98 }].sort(() => r() - 0.5);
  const dietro = [{ x: -0.92, y: 0.5, z: 0.12 }, { x: 0.9, y: 0.62, z: 0.08 }, { x: -0.3, y: 1, z: 0.04 }, { x: 0.45, y: 1, z: 0.1 }].sort(() => r() - 0.5);
  const posti = [davanti[0]!, dietro[0]!, davanti[1]!, dietro[1]!, davanti[2]!];
  const quanti = 4 + Math.floor(r() * 2);
  const out: ElementoScena[] = [];
  for (let i = 0; i < quanti; i++) {
    const p = posti[i]!;
    out.push({
      id: `p${i + 1}`, tipo: "solido", media: null, solido: scegli(solidi, r, out.map((e) => e.solido!)), testo: null,
      colore: tav.accenti[i % tav.accenti.length]!, x: p.x, y: p.y, z: p.z, scala: p.z > 0.5 ? 0.9 + r() * 0.45 : 1.2 + r() * 1.1, rotazione: Math.round((r() - 0.5) * 40),
      entrata: scegli(p.z > 0.5 ? entrateDavanti : entrate, r), ritardo: Math.round(fps * (0.25 + i * 0.55)), moto: p.y <= -1 ? scegli(["ruota", "pulsa", "ondeggia"] as const, r) : scegli(moti, r),
    });
  }
  return out;
}
