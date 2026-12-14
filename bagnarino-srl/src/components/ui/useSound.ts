"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Microsuoni del sito, generati con la Web Audio API: nessun file da scaricare.
 *
 * - "tick":     tasto meccanico corto (15 ms, tono basso) — tasti del modulo e pulsanti principali
 * - "click":    morbido, all'apertura di una domanda frequente
 * - "conferma": due note che salgono (< 300 ms) quando la richiesta è arrivata
 *
 * Regole: volume basso (gain massimo 0.08), partono solo dopo un gesto della persona,
 * mai all'apertura, allo scroll o al passaggio del mouse. La scelta sì/no sta in
 * localStorage; se il telefono chiede "riduci movimento" partono spenti.
 */

export type Suono = "tick" | "click" | "conferma";

const CHIAVE = "bagnarino-suoni";
const GAIN_MAX = 0.08;

let contesto: AudioContext | null = null;
let attivi: boolean | null = null;
const ascoltatori = new Set<() => void>();

function leggiPreferenza(): boolean {
  if (attivi !== null) return attivi;
  if (typeof window === "undefined") return false;
  let salvato: string | null = null;
  try {
    salvato = window.localStorage.getItem(CHIAVE);
  } catch {
    salvato = null;
  }
  if (salvato === "si") attivi = true;
  else if (salvato === "no") attivi = false;
  else attivi = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return attivi;
}

function scriviPreferenza(v: boolean) {
  attivi = v;
  try {
    window.localStorage.setItem(CHIAVE, v ? "si" : "no");
  } catch {
    /* modalità privata o spazio pieno: la scelta vale solo per questa visita */
  }
  ascoltatori.forEach((f) => f());
}

function iscrivi(f: () => void) {
  ascoltatori.add(f);
  return () => ascoltatori.delete(f);
}

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  contesto ??= new Ctor();
  if (contesto.state === "suspended") void contesto.resume();
  return contesto;
}

/** Inviluppo: attacco rapidissimo e coda esponenziale, niente "clic" digitali */
function inviluppo(ctx: AudioContext, t: number, picco: number, attacco: number, durata: number) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.min(picco, GAIN_MAX), t + attacco);
  g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
  return g;
}

function suonaTick(ctx: AudioContext) {
  const t = ctx.currentTime + 0.002;
  // corpo del tasto: un triangolo basso che cade di tono
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(190, t);
  osc.frequency.exponentialRampToValueAtTime(95, t + 0.016);
  const g = inviluppo(ctx, t, 0.07, 0.001, 0.018);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.03);
  // lo "scatto" meccanico: 12 ms di rumore filtrato
  const n = Math.floor(ctx.sampleRate * 0.012);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const dati = buf.getChannelData(0);
  for (let i = 0; i < n; i++) dati[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  const rumore = ctx.createBufferSource();
  rumore.buffer = buf;
  const filtro = ctx.createBiquadFilter();
  filtro.type = "bandpass";
  filtro.frequency.value = 2400;
  filtro.Q.value = 0.9;
  const gr = inviluppo(ctx, t, 0.035, 0.0008, 0.012);
  rumore.connect(filtro).connect(gr).connect(ctx.destination);
  rumore.start(t);
}

function suonaClick(ctx: AudioContext) {
  const t = ctx.currentTime + 0.002;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(520, t);
  osc.frequency.exponentialRampToValueAtTime(340, t + 0.03);
  const g = inviluppo(ctx, t, 0.045, 0.003, 0.045);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.06);
}

function suonaConferma(ctx: AudioContext) {
  // due note calde che salgono: Do5 → Sol5, 260 ms in tutto
  const t = ctx.currentTime + 0.01;
  const note: [number, number][] = [
    [523.25, 0],
    [783.99, 0.11],
  ];
  for (const [f, dt] of note) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = f;
    // un'armonica dolce sotto, per il calore
    const osc2 = ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.value = f / 2;
    const g = inviluppo(ctx, t + dt, 0.06, 0.012, 0.15);
    const g2 = inviluppo(ctx, t + dt, 0.02, 0.012, 0.13);
    osc.connect(g).connect(ctx.destination);
    osc2.connect(g2).connect(ctx.destination);
    osc.start(t + dt);
    osc2.start(t + dt);
    osc.stop(t + dt + 0.17);
    osc2.stop(t + dt + 0.17);
  }
}

export function suona(s: Suono) {
  if (!leggiPreferenza()) return;
  const ctx = audio();
  if (!ctx) return;
  try {
    if (s === "tick") suonaTick(ctx);
    else if (s === "click") suonaClick(ctx);
    else suonaConferma(ctx);
  } catch {
    /* l'audio non deve mai rompere un'azione */
  }
}

/** Un solo hook per tutti i suoni del sito */
export function useSound() {
  const attiviOra = useSyncExternalStore(iscrivi, leggiPreferenza, () => false);
  const play = useCallback((s: Suono) => suona(s), []);
  const setAttivi = useCallback((v: boolean) => {
    scriviPreferenza(v);
    if (v) suona("tick"); // conferma udibile dell'accensione
  }, []);
  return { play, attivi: attiviOra, setAttivi };
}
