/* Rumori sintetizzati: la copertina che sfogli, la cassetta che scivola, la puntina. */
import { ensureCtx } from './audio.js';

let on = localStorage.getItem('solco-suono') !== '0';
let unlocked = false, last = 0;
addEventListener('pointerdown', () => { unlocked = true; }, { once: true, capture: true });
addEventListener('keydown', () => { unlocked = true; }, { once: true, capture: true });

export const soundOn = () => on;
export function setSound(v) { on = v; localStorage.setItem('solco-suono', v ? '1' : '0'); }

function burst(dur, freq, q, vol, type = 'bandpass') {
  if (!on || !unlocked) return;
  const c = ensureCtx(); if (!c) return;
  const sr = c.sampleRate, b = c.createBuffer(1, Math.ceil(sr * dur), sr), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.5);
  const s = c.createBufferSource(); s.buffer = b;
  const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain(); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(c.destination); s.start();
}

export function flick(v = 1) {
  const now = performance.now(); if (now - last < 45) return; last = now;
  burst(0.06, 1800 + Math.random() * 900, 0.9, 0.05 + Math.min(0.05, v * 0.02));
}
export const thud = () => burst(0.22, 260, 0.7, 0.16, 'lowpass');
export const needle = () => { burst(0.03, 3200, 2, 0.12); setTimeout(() => burst(0.12, 140, 1, 0.12, 'lowpass'), 20); };
export const slide = () => burst(0.5, 900, 0.4, 0.05);
