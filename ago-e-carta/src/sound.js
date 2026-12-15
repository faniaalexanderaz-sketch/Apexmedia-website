/* Suono facoltativo, spento di default: il ronzio della macchinetta mentre si trascina e un clic di puntina. */
let ctx = null, gain = null, on = false;
function init() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 118;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 52; const lg = ctx.createGain(); lg.gain.value = 9; lfo.connect(lg); lg.connect(o.frequency);
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.Q.value = 3;
  gain = ctx.createGain(); gain.gain.value = 0;
  o.connect(f); f.connect(gain); gain.connect(ctx.destination); o.start(); lfo.start();
}
export const Sound = {
  toggle() { on = !on; if (on && !ctx) init(); if (ctx) on ? ctx.resume() : ctx.suspend(); return on; },
  drag(v) { if (!on || !gain) return; gain.gain.setTargetAtTime(Math.min(0.05, v * 0.03), ctx.currentTime, 0.05); },
  tick() {
    if (!on || !ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = 1800;
    g.gain.setValueAtTime(0.05, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.06);
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.07);
  }
};
