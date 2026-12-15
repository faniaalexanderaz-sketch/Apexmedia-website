/* Suono facoltativo, spento di default: motore sintetizzato che sale con la velocità
   e "tic-tac" della freccia ai bivi. Niente file audio. */
let ctx = null, out = null, eng = null, filt = null, o1 = null, o2 = null, on = false, blinkT = null, tic = false;

function init() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  out = ctx.createGain(); out.gain.value = 0.9; out.connect(ctx.destination);
  o1 = ctx.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 38;
  o2 = ctx.createOscillator(); o2.type = 'square'; o2.frequency.value = 76.5;
  const g2 = ctx.createGain(); g2.gain.value = 0.35;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 11; const lg = ctx.createGain(); lg.gain.value = 2.5; lfo.connect(lg); lg.connect(o1.frequency);
  filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 260; filt.Q.value = 4;
  eng = ctx.createGain(); eng.gain.value = 0;
  o1.connect(filt); o2.connect(g2); g2.connect(filt); filt.connect(eng); eng.connect(out);
  o1.start(); o2.start(); lfo.start();
}
function click(freq, dur = 0.035, vol = 0.12) {
  if (!on || !ctx) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = 'square'; o.frequency.value = freq; f.type = 'bandpass'; f.frequency.value = freq * 1.5; f.Q.value = 3;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.01);
}
export const Sound = {
  get on() { return on; },
  toggle() {
    on = !on;
    if (on && !ctx) init();
    if (ctx) on ? ctx.resume() : ctx.suspend();
    return on;
  },
  /* v: 0..1 (velocità relativa) */
  speed(v) {
    if (!on || !ctx) return;
    const t = ctx.currentTime, k = Math.min(1.2, Math.max(0, v));
    o1.frequency.setTargetAtTime(36 + k * 64, t, 0.12);
    o2.frequency.setTargetAtTime((36 + k * 64) * 2.02, t, 0.12);
    filt.frequency.setTargetAtTime(240 + k * 1100, t, 0.12);
    eng.gain.setTargetAtTime(0.05 + k * 0.09, t, 0.15);
  },
  blinker(state) {
    clearInterval(blinkT); blinkT = null;
    if (state) blinkT = setInterval(() => { tic = !tic; click(tic ? 2400 : 1700, 0.03, 0.1); }, 420);
  },
  ding() { click(1320, 0.25, 0.06); setTimeout(() => click(990, 0.3, 0.05), 120); },
  buzz() { click(180, 0.25, 0.08); }
};
