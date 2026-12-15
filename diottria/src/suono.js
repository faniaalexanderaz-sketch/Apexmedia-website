/* Suono facoltativo, spento di default: fruscio di carta sintetizzato quando giri capitolo. Niente file audio. */
let ctx = null, rumore = null, on = false;
function init() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const len = Math.floor(ctx.sampleRate * 0.6);
  rumore = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = rumore.getChannelData(0);
  let b = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b = 0.86 * b + 0.14 * w; d[i] = b * 2.2 + w * 0.25; }
}
function colpo(t0, dur, f0, f1, vol, pan) {
  const s = ctx.createBufferSource(); s.buffer = rumore; s.playbackRate.value = 0.8 + Math.random() * 0.5;
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9;
  bp.frequency.setValueAtTime(f0, t0); bp.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 500;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  let out = g;
  if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; }
  s.connect(bp); bp.connect(hp); hp.connect(g); out.connect(ctx.destination);
  s.start(t0, Math.random() * 0.2, dur + 0.05);
}
export const Suono = {
  get on() { return on; },
  toggle() { on = !on; if (on && !ctx) init(); if (ctx) on ? ctx.resume() : ctx.suspend(); return on; },
  /* la pagina che gira: un fruscio lungo che passa da destra a sinistra e uno schiocco leggero alla fine */
  pagina(verso = 1) {
    if (!on || !ctx) return;
    const t = ctx.currentTime + 0.01;
    colpo(t, 0.42, 1400, 5200, 0.16, 0.6 * verso);
    colpo(t + 0.18, 0.26, 3800, 2200, 0.09, -0.5 * verso);
    colpo(t + 0.40, 0.08, 2600, 1800, 0.12, -0.7 * verso);
  },
  clic() {
    if (!on || !ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = 1500;
    g.gain.setValueAtTime(0.04, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.06);
  }
};
