"use client";

// Suoni sintetizzati (niente file): il "ding" del piano e lo scatto del cancello.
// Spenti di default: si accendono solo dal tasto nella testata.

let ctx: AudioContext | null = null;
let acceso = false;

export const impostaSuono = (v: boolean) => {
  acceso = v;
  if (v && !ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
  }
  if (v) void ctx?.resume();
};

/** Campanello d'ottone: due parziali che si spengono lentamente. */
export const ding = () => {
  if (!acceso || !ctx) return;
  const t = ctx.currentTime;
  const out = ctx.createGain();
  out.gain.value = 0.16;
  out.connect(ctx.destination);
  [
    [1318.5, 1, 1.6],
    [2637, 0.35, 0.9],
    [3955, 0.12, 0.5],
  ].forEach(([f, g, d]) => {
    const o = ctx!.createOscillator();
    const v = ctx!.createGain();
    o.type = "sine";
    o.frequency.value = f;
    v.gain.setValueAtTime(0.0001, t);
    v.gain.exponentialRampToValueAtTime(g, t + 0.008);
    v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(out);
    o.start(t);
    o.stop(t + d + 0.05);
  });
};

/** Scatto metallico del cancello a soffietto. */
export const scatto = (forza = 1) => {
  if (!acceso || !ctx) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * 0.05);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 2400 + Math.random() * 900;
  bp.Q.value = 4;
  const g = ctx.createGain();
  g.gain.value = 0.22 * forza;
  src.connect(bp).connect(g).connect(ctx.destination);
  src.start(t);
};
