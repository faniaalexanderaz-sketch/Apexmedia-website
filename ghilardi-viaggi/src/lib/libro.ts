"use client";
/* Il passaporto come macchina: in che fase è, a che pagina, e le animazioni di apertura e di sfogliata.
   La scena 3D legge `anim` a ogni fotogramma; le pagine HTML leggono `usaLibro`. */
import { create } from "zustand";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { PAGINE, indiceDi, type IdPagina } from "@data/pagine";
import { VIAGGI } from "@data/viaggi";
import { altezze, calcolaLayout, facce, nPosizioni, posDiPagina, scegliModo, type Formato, type Modo } from "./misure";
import { usaArchivio } from "./archivio";
import { rendiTraccia, suona } from "./suoni";

gsap.registerPlugin(CustomEase);
/* Un solo linguaggio di movimento: carta che parte piano, accelera e si posa. */
export const EASE_CARTA = CustomEase.create("carta", "M0,0 C0.38,0 0.22,1 1,1");
export const EASE_POSA = CustomEase.create("posa", "M0,0 C0.16,0.84 0.3,1 1,1");

export type Fase = "ingresso" | "chiuso" | "aperto";

type Libro = {
  pronto: boolean;
  fase: Fase;
  statico: boolean;
  treD: boolean;
  vw: number;
  vh: number;
  modo: Modo;
  formato: Formato;
  pos: number;
  sel: { a: string; b: string };
  inVolo: boolean;
  /* con lo zoom forte o una finestra bassissima il libro diventerebbe minuscolo: le pagine passano in colonna */
  colonna: boolean;
};

export const usaLibro = create<Libro>(() => ({
  pronto: false,
  fase: "ingresso",
  statico: false,
  treD: false,
  vw: 1440,
  vh: 900,
  modo: "doppia",
  formato: "d",
  pos: 0,
  sel: { a: "giappone", b: "marocco" },
  inVolo: false,
  colonna: false,
}));

/* Sotto questa misura (px per unità di pagina) il testo del libro non si legge più: vale per lo zoom dal 175% in su. */
const U_MINIMA = 5.5;

/* ---------- stato letto dalla scena ---------- */
export type Volo = { t: number; fronte: number | null; retro: number | null; yDx: number; ySx: number };

export const anim = {
  apertura: 0,
  elastico: 0,
  camera: 0,
  pos: 0,
  mix: 0, // 0 = pagine ferme bianche con l'HTML sopra; 1 = pagine ferme con la loro istantanea
  fermaSx: null as number | null,
  fermaDx: null as number | null,
  voli: [] as Volo[],
  vista: null as { pos: [number, number, number]; mira: [number, number, number] } | null,
  timbri: {} as Record<string, number>, // istante (ms) in cui il timbro tocca la carta
  pressa: {} as Record<string, number>, // istante dell'ultima pressione su un timbro già impresso
  prepara: (async () => {}) as (pagine: (number | null)[]) => Promise<void>,
  invalida: (() => {}) as () => void,
};

let occupato = false;
/* Un comando arrivato mentre la carta si muove non si perde: si esegue appena il foglio si posa (solo l'ultimo). */
let coda: (() => void) | null = null;
function libera() {
  occupato = false;
  const prossimo = coda;
  coda = null;
  if (prossimo) setTimeout(prossimo, 0);
}

/* Solo per le riprese di controllo (?qa=1): la regia può rallentare il tempo e leggere lo stato. */
if (typeof window !== "undefined" && new URLSearchParams(location.search).has("qa")) {
  (window as unknown as Record<string, unknown>).__gv = { gsap, anim, usaLibro, rendiTraccia };
}
const radice = () => document.documentElement;
const dueFotogrammi = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

/* Quale istantanea rappresenta una pagina adesso (alcune pagine cambiano con le scelte). */
export function chiaveIstantanea(pagina: number): string {
  const id = PAGINE[pagina].id;
  const n = String(pagina).padStart(2, "0");
  const { sel } = usaLibro.getState();
  if (id === "viaggio-1") return `${n}-${sel.a}`;
  if (id === "viaggio-2") return `${n}-${sel.b}`;
  if (id === "visti-1" || id === "visti-2") {
    const g = id === "visti-1" ? "a" : "b";
    const tutti = VIAGGI.filter((v) => v.gruppo === g).every((v) => usaArchivio.getState().timbrati.includes(v.slug));
    return tutti ? `${n}-t` : n;
  }
  return n;
}

function scriviIndirizzo(pos: number) {
  const { modo } = usaLibro.getState();
  const [sx, dx] = facce(modo, pos);
  const id = PAGINE[sx ?? dx].id;
  try {
    history.replaceState(null, "", `#${id}`);
  } catch {}
}

/* ---------- misure della finestra ---------- */
export function misuraFinestra() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const s = usaLibro.getState();
  const { modo, formato } = scegliModo(vw, vh);
  let pos = s.pos;
  if (modo !== s.modo) {
    const pagina = facce(s.modo, s.pos)[0] ?? facce(s.modo, s.pos)[1];
    pos = posDiPagina(modo, pagina);
    anim.pos = pos;
  }
  const u = calcolaLayout(vw, vh, pos).dx.w / (formato === "d" ? 56 : 36);
  usaLibro.setState({ vw, vh, modo, formato, pos, colonna: u < U_MINIMA });
  anim.invalida();
}

/* La tastiera non resta su una pagina che non si vede più: il focus passa alla pagina visibile, o alla copertina. */
function seguiFocus() {
  setTimeout(() => {
    const a = document.activeElement;
    if (a && a !== document.body && !a.closest(".pg[hidden], [inert]")) return;
    const s = usaLibro.getState();
    const meta = s.fase === "aperto" ? document.querySelector<HTMLElement>(".pg:not([hidden])") : document.querySelector<HTMLElement>(".eroe .scheda .casella");
    meta?.focus({ preventScroll: true });
  }, 80);
}

/* ---------- apertura e chiusura ---------- */
export async function apri(): Promise<void> {
  const s = usaLibro.getState();
  if (s.fase !== "chiuso" || occupato) return;
  if (s.statico || !s.treD) {
    // senza 3D: due render fermi in dissolvenza (chiuso, copertina sollevata), poi le pagine
    occupato = true;
    suona("elastico");
    suona("pagina", 0.2);
    radice().dataset.apre = "1";
    await new Promise((r) => setTimeout(r, 380));
    usaLibro.setState({ fase: "aperto" });
    scriviIndirizzo(s.pos);
    setTimeout(() => delete radice().dataset.apre, 700);
    libera();
    seguiFocus();
    return;
  }
  occupato = true;
  const [sx, dx] = facce(s.modo, s.pos);
  await anim.prepara([sx, dx]);
  anim.fermaSx = sx;
  anim.fermaDx = dx;
  anim.mix = 1;
  radice().dataset.volo = "1";
  usaLibro.setState({ fase: "aperto", inVolo: true });
  suona("elastico", 0.02);
  suona("pagina", 0.5);
  await new Promise<void>((fine) => {
    gsap
      .timeline({ onUpdate: anim.invalida, onComplete: fine })
      .to(anim, { elastico: 1, duration: 0.42, ease: "power3.in" }, 0)
      .to(anim, { apertura: 1, duration: 1.15, ease: "expo.inOut" }, 0.16)
      .to(anim, { camera: 1, duration: 1.2, ease: "expo.inOut" }, 0.12);
  });
  await posaHTML();
  scriviIndirizzo(s.pos);
  libera();
  seguiFocus();
}

export async function chiudi(): Promise<void> {
  const s = usaLibro.getState();
  if (s.fase !== "aperto" || occupato) return;
  if (s.statico || !s.treD) {
    usaLibro.setState({ fase: "chiuso", pos: 0 });
    history.replaceState(null, "", location.pathname);
    seguiFocus();
    return;
  }
  if (s.pos !== 0) await vai(0);
  occupato = true;
  const [sx, dx] = facce(s.modo, 0);
  await anim.prepara([sx, dx]);
  anim.fermaSx = sx;
  anim.fermaDx = dx;
  await alzaHTML();
  suona("pagina", 0.1);
  await new Promise<void>((fine) => {
    gsap
      .timeline({ onUpdate: anim.invalida, onComplete: fine })
      .to(anim, { apertura: 0, duration: 1.05, ease: "expo.inOut" }, 0)
      .to(anim, { camera: 0, duration: 1.15, ease: "expo.inOut" }, 0)
      .to(anim, { elastico: 0, duration: 0.4, ease: "power3.out" }, 0.9);
  });
  delete radice().dataset.volo;
  anim.mix = 0;
  usaLibro.setState({ fase: "chiuso", inVolo: false });
  history.replaceState(null, "", location.pathname);
  libera();
  seguiFocus();
}

/* L'HTML sparisce mentre le pagine ferme prendono la loro istantanea, e viceversa. */
function alzaHTML() {
  radice().dataset.volo = "1";
  usaLibro.setState({ inVolo: true });
  return new Promise<void>((r) => gsap.to(anim, { mix: 1, duration: 0.1, ease: "none", onUpdate: anim.invalida, onComplete: r }));
}
async function posaHTML() {
  await dueFotogrammi();
  delete radice().dataset.volo;
  usaLibro.setState({ inVolo: false });
  await new Promise<void>((r) => gsap.to(anim, { mix: 0, duration: 0.14, ease: "none", onUpdate: anim.invalida, onComplete: r }));
}

/* ---------- sfogliare ---------- */
function preparaFogli(da: number, a: number, modo: Modo): { voli: Volo[]; pagine: (number | null)[] } {
  const avanti = a > da;
  const passi = Math.abs(a - da);
  const basso = Math.min(da, a);
  // al massimo tre fogli in volo: il primo, uno in mezzo, l'ultimo
  const indici = passi <= 3 ? Array.from({ length: passi }, (_, i) => basso + i) : [basso, basso + Math.floor(passi / 2), basso + passi - 1];
  const ordine = avanti ? indici : [...indici].reverse(); // ordine di partenza
  const n = ordine.length;
  const dxAlto = altezze(modo, basso).dx;
  const sxAlto = altezze(modo, basso + passi).sx;
  const d = 0.014;
  const voli = ordine.map((p, i) => {
    const k = avanti ? i : n - 1 - i; // 0 = il più in alto a destra
    return {
      t: avanti ? 0 : 1,
      fronte: facce(modo, p)[1],
      retro: facce(modo, p + 1)[0],
      yDx: dxAlto + 0.008 - k * d,
      ySx: sxAlto + 0.008 - (n - 1 - k) * d,
    };
  });
  return { voli, pagine: voli.flatMap((v) => [v.fronte, v.retro]) };
}

export async function vai(target: number): Promise<void> {
  const s = usaLibro.getState();
  if (s.fase === "aperto" && occupato) {
    coda = () => void vai(target);
    return;
  }
  if (s.fase !== "aperto" || occupato) return;
  const a = Math.max(0, Math.min(nPosizioni(s.modo) - 1, target));
  const da = s.pos;
  if (a === da) return;
  if (s.statico || !s.treD) {
    suona("pagina");
    usaLibro.setState({ pos: a });
    anim.pos = a;
    scriviIndirizzo(a);
    seguiFocus();
    return;
  }
  occupato = true;
  const avanti = a > da;
  const [sxDa, dxDa] = facce(s.modo, da);
  const [sxA, dxA] = facce(s.modo, a);
  const { voli, pagine } = preparaFogli(da, a, s.modo);
  await anim.prepara([sxDa, dxDa, sxA, dxA, ...pagine]);
  anim.fermaSx = avanti ? sxDa : sxA;
  anim.fermaDx = avanti ? dxA : dxDa;
  anim.voli = voli;
  await alzaHTML();
  const durata = voli.length > 1 ? 0.8 : 0.9;
  const sfalso = 0.1;
  await new Promise<void>((fine) => {
    const tl = gsap.timeline({ onUpdate: anim.invalida, onComplete: fine });
    voli.forEach((v, i) => {
      tl.to(v, { t: avanti ? 1 : 0, duration: durata, ease: EASE_CARTA }, i * sfalso);
      tl.call(() => suona("pagina"), [], i * sfalso + 0.04);
    });
    tl.to(anim, { pos: a, duration: durata + (voli.length - 1) * sfalso, ease: "power1.inOut" }, 0);
  });
  anim.pos = a;
  anim.fermaSx = sxA;
  anim.fermaDx = dxA;
  anim.voli = [];
  usaLibro.setState({ pos: a });
  anim.invalida();
  await posaHTML();
  scriviIndirizzo(a);
  libera();
  seguiFocus();
}

export const avanti = (): Promise<void> | void => (occupato ? void (coda = () => void avanti()) : vai(usaLibro.getState().pos + 1));
export const indietro = (): Promise<void> | void => (occupato ? void (coda = () => void indietro()) : vai(usaLibro.getState().pos - 1));

/* Porta a una pagina per nome, aprendo il passaporto se è chiuso. */
export async function vaiAPagina(id: IdPagina): Promise<void> {
  const s = usaLibro.getState();
  const pos = posDiPagina(s.modo, indiceDi(id));
  if (s.fase === "ingresso") return;
  if (s.colonna) {
    const el = document.getElementById(`pagina-${id}`);
    el?.scrollIntoView({ block: "start" });
    el?.focus({ preventScroll: true });
    return;
  }
  if (s.fase === "chiuso") {
    if (s.statico || !s.treD) {
      usaLibro.setState({ pos });
      anim.pos = pos;
    }
    await apri();
  }
  await vai(pos);
  const el = document.getElementById(`pagina-${id}`);
  el?.focus({ preventScroll: true });
}

/* ---------- trascinare un foglio con il dito o con il mouse ---------- */
type Trascino = { da: number; a: number; volo: Volo; pronto: boolean; annullato: boolean; pronta: Promise<boolean> };
let trascino: Trascino | null = null;

export function iniziaTrascino(versoAvanti: boolean): boolean {
  const s = usaLibro.getState();
  if (s.fase !== "aperto" || occupato || s.statico || !s.treD) return false;
  const a = s.pos + (versoAvanti ? 1 : -1);
  if (a < 0 || a > nPosizioni(s.modo) - 1) return false;
  occupato = true;
  const { voli, pagine } = preparaFogli(s.pos, a, s.modo);
  const t: Trascino = { da: s.pos, a, volo: voli[0], pronto: false, annullato: false, pronta: Promise.resolve(false) };
  trascino = t;
  const [sxDa, dxDa] = facce(s.modo, s.pos);
  const [sxA, dxA] = facce(s.modo, a);
  t.pronta = anim.prepara([sxDa, dxDa, sxA, dxA, ...pagine]).then(async () => {
    if (t.annullato) return false;
    anim.fermaSx = versoAvanti ? sxDa : sxA;
    anim.fermaDx = versoAvanti ? dxA : dxDa;
    anim.voli = voli;
    await alzaHTML();
    t.pronto = true;
    suona("pagina");
    return true;
  });
  return true;
}

/* avanzamento 0–1 nel verso del gesto */
export function muoviTrascino(avanzamento: number) {
  if (!trascino) return;
  const p = Math.max(0, Math.min(1, avanzamento));
  const versoAvanti = trascino.a > trascino.da;
  trascino.volo.t = versoAvanti ? p : 1 - p;
  anim.pos = trascino.da + (trascino.a - trascino.da) * p;
  anim.invalida();
}

export async function rilasciaTrascino(completa: boolean): Promise<void> {
  const t = trascino;
  if (!t) return;
  trascino = null;
  if (!t.pronto) {
    // il gesto è finito prima che il foglio fosse pronto: se non era ancora partito si passa alla sfogliata normale,
    // se si stava già alzando si aspetta che finisca e lo si posa come sempre (altrimenti le pagine restano nascoste)
    t.annullato = true;
    if (!(await t.pronta)) {
      anim.voli = [];
      libera();
      if (completa) await vai(t.a);
      return;
    }
  }
  const versoAvanti = t.a > t.da;
  const fineT = completa ? (versoAvanti ? 1 : 0) : versoAvanti ? 0 : 1;
  const arrivo = completa ? t.a : t.da;
  const resto = Math.abs(t.volo.t - fineT);
  await new Promise<void>((fine) => {
    gsap
      .timeline({ onUpdate: anim.invalida, onComplete: fine })
      .to(t.volo, { t: fineT, duration: 0.25 + resto * 0.5, ease: EASE_POSA }, 0)
      .to(anim, { pos: arrivo, duration: 0.25 + resto * 0.5, ease: EASE_POSA }, 0);
  });
  const s = usaLibro.getState();
  const [sx, dx] = facce(s.modo, arrivo);
  anim.pos = arrivo;
  anim.fermaSx = sx;
  anim.fermaDx = dx;
  anim.voli = [];
  usaLibro.setState({ pos: arrivo });
  anim.invalida();
  await posaHTML();
  scriviIndirizzo(arrivo);
  libera();
  seguiFocus();
}

export const staTrascinando = () => trascino !== null;
export const eOccupato = () => occupato;

/* ---------- timbri ---------- */
function tieniVivo(secondi: number) {
  gsap.to({}, { duration: secondi, onUpdate: anim.invalida });
}

/* Imprime in fila i quattro timbri di una pagina di visti la prima volta che la si guarda. */
export function imprimi(gruppo: "a" | "b") {
  const slug = VIAGGI.filter((v) => v.gruppo === gruppo).map((v) => v.slug);
  const gia = usaArchivio.getState().timbrati;
  const nuovi = slug.filter((x) => !gia.includes(x) && anim.timbri[x] === undefined);
  if (!nuovi.length) return;
  const ora = performance.now();
  nuovi.forEach((x, i) => {
    const r = 0.26 * i + (i ? Math.random() * 0.05 : 0);
    anim.timbri[x] = ora + 120 + r * 1000;
    suona("timbro", 0.12 + r);
  });
  tieniVivo(0.4 + nuovi.length * 0.26 + 1.3);
  window.setTimeout(() => usaArchivio.getState().timbra(nuovi), 200 + nuovi.length * 260);
}

/* Pressione su un timbro già impresso: si sceglie quel viaggio. */
export function premi(slug: string) {
  const v = VIAGGI.find((x) => x.slug === slug);
  if (!v) return;
  anim.pressa[slug] = performance.now();
  suona("timbro");
  tieniVivo(0.9);
  const s = usaLibro.getState();
  usaLibro.setState({ sel: { ...s.sel, [v.gruppo]: slug } });
}
