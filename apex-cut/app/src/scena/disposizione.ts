// Misure del set e camera: funzioni pure, usate uguali dal disegno, dai test e dai controlli di qualita'.
// Unita' di scena: il basamento e' largo circa 10, la camera sta a circa 40 dal centro (formato verticale).
import { Matrix4, PerspectiveCamera, Vector3 } from "three";
import type { ElementoScena, Scena } from "../core/schema";
import { caso, limita, mescola } from "./matematica";
import { metaTransizione, posaCamera, versoDi, type PosaCamera } from "./moto";
import { proporzioneBarre } from "./numeri";
import { RIPOSO, transizione, type StatoTransizione } from "./transizioni";

export const FOV = 35;
export const BASAMENTO = { larghezza: 10, altezza: 2.5, profondita: 2.6 };
export const PAROLA = { larghezzaMax: 9.9, altezzaMax: 4.6, spessoreMin: 0.35, spessoreMax: 2.4 };
export const STANZA = { parete: -8, lato: 15, altezza: 60, davanti: 70 };

export interface Margini { alto: number; basso: number; sinistra: number; destra: number }

/** Zone coperte dall'interfaccia di TikTok e Instagram (frazioni del fotogramma): li' non va niente di importante. */
export function zonaSicura(larghezza: number, altezza: number): Margini {
  const r = larghezza / altezza;
  if (r < 0.7) return { alto: 0.12, basso: 0.22, sinistra: 0.06, destra: 0.14 }; // 9:16: didascalia sotto, pulsanti a destra
  if (r < 1.2) return { alto: 0.06, basso: 0.1, sinistra: 0.06, destra: 0.06 }; // 4:5 e 1:1
  return { alto: 0.07, basso: 0.12, sinistra: 0.05, destra: 0.05 }; // 16:9
}

/**
 * Dove sta il blocco parola + frase. In verticale sta nella meta' alta, sopra la colonna dei pulsanti:
 * cosi' puo' essere largo quasi quanto lo schermo. Sotto resta il pavimento per gli oggetti in primo piano.
 */
export function zonaBlocco(larghezza: number, altezza: number): Margini {
  const r = larghezza / altezza;
  if (r < 0.7) return { alto: 0.14, basso: 0.4, sinistra: 0.06, destra: 0.1 };
  if (r < 1.2) return { alto: 0.1, basso: 0.24, sinistra: 0.07, destra: 0.07 };
  return { alto: 0.1, basso: 0.2, sinistra: 0.05, destra: 0.05 };
}

export interface Geometria {
  larghezza: number;
  altezza: number;
  aspetto: number;
  tv: number;
  th: number;
  /** Distanza di base della camera dal centro del blocco. */
  distanza: number;
  /** Punto guardato. */
  mira: Vector3;
  /** Spostamento dell'ottica (in coordinate -1..1) per centrare il blocco nella zona sicura. */
  otticaX: number;
  otticaY: number;
  /** Zone dell'interfaccia: valgono per tutto. */
  sicura: Margini;
  /** Riquadro riservato a parola e frase. */
  blocco: Margini;
}

export function geometria(larghezza: number, altezza: number): Geometria {
  const aspetto = larghezza / altezza;
  const tv = Math.tan((FOV * Math.PI) / 360);
  const th = tv * aspetto;
  const sicura = zonaSicura(larghezza, altezza);
  const blocco = zonaBlocco(larghezza, altezza);
  const lw = 1 - blocco.sinistra - blocco.destra;
  const lh = 1 - blocco.alto - blocco.basso;
  const altoBlocco = BASAMENTO.altezza + PAROLA.altezzaMax;
  const davanti = BASAMENTO.profondita / 2;
  // margine: la camera gira e si avvicina, il blocco deve restare dentro anche allora
  const dW = davanti + (BASAMENTO.larghezza * 1.09) / (lw * 2 * th);
  const dH = davanti + (altoBlocco * 1.12) / (lh * 2 * tv);
  return {
    larghezza, altezza, aspetto, tv, th, sicura, blocco,
    distanza: Math.max(dW, dH),
    mira: new Vector3(0, altoBlocco / 2, 0),
    otticaX: (blocco.sinistra + lw / 2 - 0.5) * 2,
    otticaY: (0.5 - (blocco.alto + lh / 2)) * 2,
  };
}

/** Dove si trova la scena nel tempo: fotogramma locale e stato della transizione. */
export interface Vicina { entrata: string; durataEntrata: number; seme: number; durata: number }

export function statoTransizione(scena: Scena, durata: number, fLocale: number, prima: boolean, dopo: Vicina | null): StatoTransizione {
  // meta' in entrata (solo se prima c'e' un'altra scena attaccata)
  const mIn = prima ? metaTransizione(scena.durataEntrata, durata) : 0;
  if (mIn > 0 && fLocale < mIn) return transizione(scena.entrata, fLocale / mIn, versoDi(scena.seme));
  // meta' in uscita: la decide la scena che arriva dopo
  if (dopo) {
    const mOut = Math.min(metaTransizione(dopo.durataEntrata, dopo.durata), Math.floor(durata / 2));
    if (mOut > 0 && fLocale > durata - mOut) return transizione(dopo.entrata, (fLocale - durata) / mOut, versoDi(dopo.seme));
  }
  return RIPOSO;
}

function metti(cam: PerspectiveCamera, g: Geometria, posa: PosaCamera, t: StatoTransizione, dist: number): void {
  const az = posa.azimut + t.azimut;
  const el = limita(posa.elevazione + t.elevazione, -0.2, 1.3);
  const dir = new Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const destra = new Vector3(Math.cos(az), 0, -Math.sin(az));
  const mira = g.mira.clone().addScaledVector(destra, posa.dx * 0.8).add(new Vector3(0, posa.dy * 0.8, 0));
  cam.position.copy(g.mira).addScaledVector(dir, dist).addScaledVector(destra, posa.dx).add(new Vector3(0, posa.dy, 0));
  cam.position.y = Math.max(0.6, cam.position.y); // mai sotto il pavimento
  cam.up.set(0, 1, 0);
  cam.lookAt(mira);
  cam.rotateZ(posa.rollio + t.rollio);
  cam.updateMatrixWorld(true);
}

/** Quanto il blocco esce dal suo riquadro: 1 = tocca il bordo, piu' di 1 = fuori. */
function ingombro(cam: PerspectiveCamera, g: Geometria): number {
  const x0 = g.sicura.sinistra, x1 = 1 - Math.min(g.sicura.destra, g.blocco.destra);
  const y0 = g.sicura.alto, y1 = 1 - g.blocco.basso + 0.02;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, mx = (x1 - x0) / 2, my = (y1 - y0) / 2;
  let s = 0;
  for (const a of angoliBlocco()) {
    const p = proietta(cam, a);
    if (!p.davanti) return 3;
    s = Math.max(s, Math.abs(p.x - cx) / mx, Math.abs(p.y - cy) / my);
  }
  return s;
}

/** Camera completa per un fotogramma locale (anche con la virgola: serve alla sfocatura di movimento). */
export function camera(g: Geometria, scena: Scena, durata: number, fLocale: number, t: StatoTransizione, fps: number, bersaglio?: PerspectiveCamera): PerspectiveCamera {
  const cam = bersaglio ?? new PerspectiveCamera(FOV, g.aspetto, 0.5, 400);
  cam.fov = FOV; cam.aspect = g.aspetto; cam.near = 0.5; cam.far = 400;
  cam.updateProjectionMatrix();
  cam.projectionMatrix.elements[8] = -g.otticaX;
  cam.projectionMatrix.elements[9] = -g.otticaY;
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  const u = limita(fLocale / Math.max(1, durata), 0, 1);
  const posa: PosaCamera = posaCamera(scena.camera, u, scena.seme, scena.energia);
  // piccolo colpo a ogni secondo: la camera "sente" il battito
  const sec = fLocale / fps;
  const colpo = sec >= 1 ? Math.max(0, 1 - (sec - Math.floor(sec)) / 0.27) : 0;
  let dist = g.distanza * posa.distanza * (1 - colpo * colpo * 0.018 * scena.energia);
  // Guardia: qualunque sia il movimento, parola e frase non escono dal loro riquadro. Se stanno per
  // uscire la camera arretra quanto basta (in modo continuo, senza scatti). Nelle transizioni no: li' si corre.
  const fermo: StatoTransizione = RIPOSO;
  for (let giro = 0; giro < 3; giro++) {
    metti(cam, g, posa, fermo, dist);
    const s = ingombro(cam, g);
    if (s <= 1) break;
    dist *= Math.min(2, s) * 1.002;
  }
  metti(cam, g, posa, t, dist * t.distanza);
  return cam;
}

/** Matrice del set durante una transizione (girata, caduta, spinta). */
export function matriceMondo(g: Geometria, t: StatoTransizione): Matrix4 {
  const m = new Matrix4().makeTranslation(t.xMondo, t.yMondo, 0);
  if (t.rotMondo !== 0) m.multiply(new Matrix4().makeRotationY(t.rotMondo));
  if (t.scalaMondo !== 1) m.multiply(new Matrix4().makeScale(t.scalaMondo, t.scalaMondo, t.scalaMondo));
  void g;
  return m;
}

/** Punto del set → posizione nel fotogramma (0..1, origine in alto a sinistra). */
export function proietta(cam: PerspectiveCamera, punto: Vector3): { x: number; y: number; davanti: boolean } {
  const v = punto.clone().applyMatrix4(cam.matrixWorldInverse);
  const davanti = v.z < 0;
  v.applyMatrix4(cam.projectionMatrix);
  return { x: (v.x + 1) / 2, y: (1 - v.y) / 2, davanti };
}

/** Gli otto angoli del blocco parola + basamento. */
export function angoliBlocco(): Vector3[] {
  const x = BASAMENTO.larghezza / 2, z = BASAMENTO.profondita / 2, y = BASAMENTO.altezza + PAROLA.altezzaMax;
  const out: Vector3[] = [];
  for (const sx of [-x, x]) for (const sy of [0, y]) for (const sz of [-z, z]) out.push(new Vector3(sx, sy, sz));
  return out;
}

export interface PostoElemento { x: number; y: number; z: number; altezza: number; larghezza: number; fase: number }

/** Misure di base di un elemento con scala 1. */
export const MISURA = { ritaglio: 4.6, solido: 2.2, etichetta: 1.5, contatore: 1.9, barre: 4.2, telefono: 5.6 };
/** Profondita' del primo piano: li' gli oggetti passano vicini alla camera e scorrono piu' veloci del fondo. */
export const PRIMO_PIANO = 20;

/** Aria attorno a un logo sul suo cartellino, rispetto all'altezza del logo (i manuali dei marchi chiedono spazio libero). */
export const ARIA_LOGO = 0.22;

/** Proporzione (larghezza / altezza) con cui un'immagine entra in scena: un logo occupa il suo cartellino, aria compresa. */
export function proporzioneImmagine(larghezza: number, altezza: number, logo = false): number {
  const r = larghezza / Math.max(1, altezza);
  return logo ? (r + 2 * ARIA_LOGO) / (1 + 2 * ARIA_LOGO) : r;
}

/** Proporzione (larghezza / altezza) di un elemento quando non dipende da un'immagine. Il contatore e' una stima: quella vera dipende dalle cifre. */
export function proporzioneElemento(e: ElementoScena): number {
  switch (e.tipo) {
    case "etichetta": return 2.6;
    case "contatore": return 2.4;
    case "barre": return proporzioneBarre(e.valori?.length ?? 3);
    case "telefono": return 0.49;
    default: return 1;
  }
}

/** Le proporzioni vere dei ritagli di una scena, per i controlli di copertura. */
export function proporzioniElementi(scena: Scena, media: Record<string, { larghezza: number; altezza: number; logo?: boolean } | undefined>): Record<string, number> {
  const p: Record<string, number> = {};
  for (const e of scena.elementi) { const m = e.media ? media[e.media] : undefined; if (m && e.tipo !== "telefono") p[e.id] = proporzioneImmagine(m.larghezza, m.altezza, m.logo); }
  return p;
}

/**
 * Posto di un elemento nel set. x e y sono relativi all'inquadratura a quella profondita',
 * cosi' cambiando formato gli elementi si ridispongono invece di finire fuori.
 * proporzione = larghezza / altezza dell'elemento.
 */
export function postoElemento(g: Geometria, e: ElementoScena, proporzione: number, indice: number, seme: number): PostoElemento {
  const z = mescola(STANZA.parete + 1.2, PRIMO_PIANO, e.z);
  const lontano = g.distanza - z;
  let altezza = MISURA[e.tipo] * e.scala;
  let larghezza = altezza * proporzione;
  // in orizzontale: da un bordo all'altro della zona libera dall'interfaccia, senza uscire
  let mezza = larghezza / 2 / (lontano * g.th);
  // un elemento piu' largo della zona libera (un logo lungo, una foto panoramica in primo piano) si rimpicciolisce: mai tagliato dai bordi
  const massima = (1 - g.sicura.destra - g.sicura.sinistra) * 0.94;
  if (mezza > massima) { const k = massima / mezza; altezza *= k; larghezza *= k; mezza = massima; }
  const sx = 2 * g.sicura.sinistra - 1 + mezza, dx = 1 - 2 * g.sicura.destra - mezza;
  const nx = sx < dx ? mescola(sx, dx, (limita(e.x, -1, 1) + 1) / 2) : (sx + dx) / 2;
  // in verticale: -1 appoggiato al pavimento, 1 con la cima al limite alto della zona libera
  const tetto = g.mira.y + lontano * g.tv * (1 - 2 * g.sicura.alto - g.otticaY);
  const y01 = (limita(e.y, -1, 1) + 1) / 2;
  const fase = caso(seme * 31 + indice * 7 + 3)() * Math.PI * 2;
  return { x: (nx - g.otticaX) * lontano * g.th, y: mescola(altezza / 2, Math.max(altezza / 2, tetto - altezza / 2), y01), z, altezza, larghezza, fase };
}

/**
 * Controllo di qualita': elementi che coprono la parola o la frase a meta' scena.
 * Restituisce gli identificativi degli elementi da spostare.
 */
export function coperture(scena: Scena, larghezza: number, altezza: number, proporzioni: Record<string, number> = {}): string[] {
  const g = geometria(larghezza, altezza);
  const fuori = new Set<string>();
  // la camera si muove: un elemento vicino puo' passare davanti alla parola solo all'inizio o alla fine
  for (const istante of [4, 25, 50, 75, 96]) {
    const cam = camera(g, scena, 100, istante, RIPOSO, 30);
    const pts = angoliBlocco().filter((p) => p.z > 0).map((p) => proietta(cam, p));
    const bx0 = Math.min(...pts.map((p) => p.x)), bx1 = Math.max(...pts.map((p) => p.x));
    const by0 = Math.min(...pts.map((p) => p.y)), by1 = Math.max(...pts.map((p) => p.y));
    scena.elementi.forEach((e, i) => {
      const prop = proporzioni[e.id] ?? proporzioneElemento(e);
      const p = postoElemento(g, e, prop, i, scena.seme);
      if (p.z < BASAMENTO.profondita / 2) return; // dietro il blocco: non lo copre
      const a = proietta(cam, new Vector3(p.x - p.larghezza / 2, p.y + p.altezza / 2, p.z));
      const b = proietta(cam, new Vector3(p.x + p.larghezza / 2, p.y - p.altezza / 2, p.z));
      const ix = Math.min(b.x, bx1) - Math.max(a.x, bx0), iy = Math.min(b.y, by1) - Math.max(a.y, by0);
      if (ix > 0 && iy > 0 && ix * iy > (bx1 - bx0) * (by1 - by0) * 0.04) fuori.add(e.id);
    });
  }
  return scena.elementi.filter((e) => fuori.has(e.id)).map((e) => e.id);
}

/**
 * Contenuti (immagini, etichette, numeri, grafici, telefoni) che escono dai bordi del video dopo essere entrati:
 * la camera si muove, e quello che sta vicino a un bordo puo' finire tagliato. Gli oggetti di contorno possono uscire, i contenuti no.
 */
export function tagliati(scena: Scena, larghezza: number, altezza: number, proporzioni: Record<string, number> = {}): string[] {
  const g = geometria(larghezza, altezza);
  const fuori = new Set<string>();
  for (const istante of [25, 50, 75, 96]) {
    const cam = camera(g, scena, 100, istante, RIPOSO, 30);
    scena.elementi.forEach((e, i) => {
      if (e.tipo === "solido") return;
      const p = postoElemento(g, e, proporzioni[e.id] ?? proporzioneElemento(e), i, scena.seme);
      const a = proietta(cam, new Vector3(p.x - p.larghezza / 2, p.y + p.altezza / 2, p.z));
      const b = proietta(cam, new Vector3(p.x + p.larghezza / 2, p.y - p.altezza / 2, p.z));
      if (!a.davanti || !b.davanti) { fuori.add(e.id); return; }
      const w = Math.abs(b.x - a.x), h = Math.abs(b.y - a.y);
      // fuori anche di poco (il 3% della sua misura) si vede che e' tagliato
      const perso = Math.max(-Math.min(a.x, b.x) / w, (Math.max(a.x, b.x) - 1) / w, -Math.min(a.y, b.y) / h, (Math.max(a.y, b.y) - 1) / h);
      if (perso > 0.03) fuori.add(e.id);
    });
  }
  return scena.elementi.filter((e) => fuori.has(e.id)).map((e) => e.id);
}

/**
 * Oggetti di contorno che passano davanti a un contenuto (immagine, etichetta, numero, grafico, telefono):
 * il contenuto conta, il contorno no. Restituisce gli oggetti da togliere.
 */
export function ingombri(scena: Scena, larghezza: number, altezza: number, proporzioni: Record<string, number> = {}): string[] {
  const g = geometria(larghezza, altezza);
  const via = new Set<string>();
  const posti = scena.elementi.map((e, i) => ({ e, p: postoElemento(g, e, proporzioni[e.id] ?? proporzioneElemento(e), i, scena.seme) }));
  const contenuti = posti.filter((x) => x.e.tipo !== "solido"), contorno = posti.filter((x) => x.e.tipo === "solido");
  if (!contenuti.length || !contorno.length) return [];
  for (const istante of [25, 50, 75, 96]) {
    const cam = camera(g, scena, 100, istante, RIPOSO, 30);
    const riquadro = (p: PostoElemento): { x0: number; x1: number; y0: number; y1: number } | null => {
      const a = proietta(cam, new Vector3(p.x - p.larghezza / 2, p.y + p.altezza / 2, p.z)), b = proietta(cam, new Vector3(p.x + p.larghezza / 2, p.y - p.altezza / 2, p.z));
      return a.davanti && b.davanti ? { x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y) } : null;
    };
    for (const c of contenuti) {
      const rc = riquadro(c.p);
      if (!rc) continue;
      for (const o of contorno) {
        if (o.p.z <= c.p.z) continue; // dietro al contenuto: non lo copre
        const ro = riquadro(o.p);
        if (!ro) continue;
        const ix = Math.min(rc.x1, ro.x1) - Math.max(rc.x0, ro.x0), iy = Math.min(rc.y1, ro.y1) - Math.max(rc.y0, ro.y0);
        if (ix > 0 && iy > 0 && ix * iy > 0.08 * (rc.x1 - rc.x0) * (rc.y1 - rc.y0)) via.add(o.e.id);
      }
    }
  }
  return scena.elementi.filter((e) => via.has(e.id)).map((e) => e.id);
}

/** Le camere che restano davanti alla scena: non girano attorno e non salgono, quindi non portano fuori chi sta in primo piano. */
const CAMERE_FERME = ["spinta", "carrello", "dondolo"] as const;

/**
 * Se un contenuto (grafico, telefono, immagine...) esce dai bordi per colpa della camera, la camera da usare al suo posto:
 * la prima, tra quelle preferite e poi tra quelle che restano davanti, con cui niente esce. null = va bene cosi', o nessuna camera basta.
 */
export function cameraPerContenuti(scena: Scena, larghezza: number, altezza: number, proporzioni: Record<string, number> = {}, preferite: readonly Scena["camera"][] = []): Scena["camera"] | null {
  if (!tagliati(scena, larghezza, altezza, proporzioni).length) return null;
  for (const c of [...preferite, ...CAMERE_FERME]) {
    if (c === scena.camera) continue;
    if (!tagliati({ ...scena, camera: c }, larghezza, altezza, proporzioni).length) return c;
  }
  return null;
}
