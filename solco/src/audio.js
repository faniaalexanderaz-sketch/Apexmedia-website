/* Lettore finto: per ogni disco un breve loop tonale generato con Web Audio
   (OfflineAudioContext), mai musica reale. Fruscio di vinile incluso. */
import { rng, genere } from './data.js';

let ctx = null, analyser = null, master = null, src = null, current = null, startedAt = 0;
const buffers = new Map();

const SCALE = {
  maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10],
  mix: [0, 2, 4, 5, 7, 9, 10], min7: [0, 3, 5, 7, 10, 12, 15], harm: [0, 2, 3, 5, 7, 8, 11],
};
const PROG = [[0, 5, 3, 4], [0, 3, 4, 3], [0, 4, 5, 3], [1, 4, 0, 0], [0, 6, 5, 4], [0, 2, 3, 4]];
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

export function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0;
    analyser = ctx.createAnalyser(); analyser.fftSize = 256; analyser.smoothingTimeConstant = 0.72;
    master.connect(analyser); analyser.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export async function render(d) {
  if (buffers.has(d.id)) return buffers.get(d.id);
  const g = genere(d.genere), r = rng(d.seed ^ 0x9e37);
  const bpm = g.bpm + Math.round((r() - 0.5) * 12);
  const beat = 60 / bpm, bars = 4, len = beat * 4 * bars;
  const sr = 22050;
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const oc = new OAC(1, Math.ceil(len * sr), sr);
  const out = oc.createGain(); out.gain.value = 0.9; out.connect(oc.destination);
  const lp = oc.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = g.voce === 'synth' ? 5200 : 3600; lp.connect(out);

  const root = 45 + Math.floor(r() * 10);
  const sc = SCALE[g.scala];
  const prog = PROG[Math.floor(r() * PROG.length)];
  const deg = (i, oct = 0) => root + sc[((i % sc.length) + sc.length) % sc.length] + 12 * (oct + Math.floor(i / sc.length));
  const swing = g.id === 'jazz' ? 0.33 : g.id === 'soul' ? 0.12 : 0;

  const tone = (t, f, dur, type, vol, att = 0.01, rel = 0.25, det = 0) => {
    const o = oc.createOscillator(), e = oc.createGain();
    o.type = type; o.frequency.value = f; o.detune.value = det;
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vol, t + att);
    e.gain.setTargetAtTime(vol * 0.6, t + att, dur * 0.4); e.gain.setTargetAtTime(0, t + dur, rel / 3);
    o.connect(e); e.connect(lp); o.start(t); o.stop(t + dur + rel + 0.05);
  };
  const noise = (t, dur, vol, hp) => {
    const n = oc.createBuffer(1, Math.ceil(sr * dur), sr), ch = n.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 3);
    const s = oc.createBufferSource(); s.buffer = n;
    const f = oc.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
    const e = oc.createGain(); e.gain.value = vol;
    s.connect(f); f.connect(e); e.connect(out); s.start(t);
  };
  const kick = (t, vol = 0.8) => {
    const o = oc.createOscillator(), e = oc.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    e.gain.setValueAtTime(vol, t); e.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    o.connect(e); e.connect(out); o.start(t); o.stop(t + 0.35);
  };

  const voce = {
    organo: { type: 'square', vol: 0.05, att: 0.02 }, piano: { type: 'triangle', vol: 0.11, att: 0.005 },
    rhodes: { type: 'sine', vol: 0.15, att: 0.01 }, chitarra: { type: 'sawtooth', vol: 0.045, att: 0.004 },
    synth: { type: 'sawtooth', vol: 0.04, att: 0.03 }, archi: { type: 'triangle', vol: 0.08, att: 0.35 },
  }[g.voce];

  for (let b = 0; b < bars; b++) {
    const t0 = b * beat * 4, ch = prog[b % prog.length];
    // accordo
    const hits = g.id === 'colonne' ? [0] : g.id === 'jazz' ? [0, 1.5 + swing, 3] : g.id === 'rock' ? [0, 1, 2, 3] : [0, 2];
    hits.forEach(h => [0, 2, 4, 6].forEach((k, j) => {
      if (g.id === 'rock' && j === 3) return;
      tone(t0 + h * beat, mtof(deg(ch + k, 1)), (g.id === 'colonne' ? 4 : 1) * beat * 0.9, voce.type, voce.vol, voce.att, 0.3, (j - 1.5) * 4);
    }));
    // basso
    for (let q = 0; q < 4; q++) {
      const walk = g.id === 'jazz' ? [0, 2, 4, 5][q] : q % 2 ? 4 : 0;
      tone(t0 + q * beat + (q % 2 ? swing * beat * 0.5 : 0), mtof(deg(ch + walk) - 12), beat * 0.8, 'triangle', 0.22, 0.005, 0.1);
    }
    // melodia
    for (let s = 0; s < 8; s++) {
      if (r() < (g.id === 'colonne' ? 0.55 : 0.4)) continue;
      const tt = t0 + s * beat * 0.5 + (s % 2 ? swing * beat * 0.5 : 0);
      tone(tt, mtof(deg(ch + Math.floor(r() * 7), 2)), beat * (0.3 + r() * 0.6), g.id === 'elettronica' ? 'square' : 'sine', 0.06, 0.01, 0.2);
    }
    // ritmo
    for (let q = 0; q < 8; q++) {
      const tt = t0 + q * beat * 0.5 + (q % 2 ? swing * beat * 0.5 : 0);
      if (g.id === 'colonne') { if (q === 0) noise(tt, 0.6, 0.05, 6000); continue; }
      if (g.id === 'elettronica' ? q % 2 === 0 : q === 0 || q === 5) kick(tt, g.id === 'jazz' ? 0.35 : 0.75);
      noise(tt, 0.05, g.id === 'jazz' ? 0.09 : 0.06, 7000);
      if (q === 2 || q === 6) noise(tt, 0.18, g.id === 'jazz' ? 0.05 : 0.22, 1400);
    }
  }
  // fruscio e click del vinile
  const hiss = oc.createBuffer(1, Math.ceil(sr * len), sr), hc = hiss.getChannelData(0);
  for (let i = 0; i < hc.length; i++) hc[i] = (Math.random() * 2 - 1) * 0.012 + (Math.random() < 0.00012 ? (Math.random() - 0.5) * 0.9 : 0);
  const hs = oc.createBufferSource(); hs.buffer = hiss; hs.connect(oc.destination); hs.start(0);

  const buf = await oc.startRendering();
  const peaks = [], N = 120, ch0 = buf.getChannelData(0), step = Math.floor(ch0.length / N);
  for (let i = 0; i < N; i++) { let m = 0; for (let j = 0; j < step; j += 8) m = Math.max(m, Math.abs(ch0[i * step + j])); peaks.push(m); }
  const mx = Math.max(...peaks) || 1;
  const res = { buf, peaks: peaks.map(p => p / mx), len };
  buffers.set(d.id, res);
  return res;
}

export async function play(d) {
  const c = ensureCtx(); if (!c) return null;
  stop(true);
  const { buf, len } = await render(d);
  src = c.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(master);
  const t = c.currentTime;
  master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0.8, t + 0.4);
  src.start(t); startedAt = t; current = d.id;
  return len;
}

export function stop(fast) {
  if (!src || !ctx) { current = null; return; }
  const s = src, t = ctx.currentTime, f = fast ? 0.05 : 0.35;
  master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0, t + f);
  try { s.stop(t + f + 0.02); } catch (e) { /* già fermo */ }
  src = null; current = null;
}

export const playing = () => current;
export function progress() {
  if (!src || !ctx) return 0;
  const len = src.buffer.duration;
  return ((ctx.currentTime - startedAt) % len) / len;
}
export function levels(arr) {
  if (!analyser) return null;
  analyser.getByteFrequencyData(arr); return arr;
}
