/* Suono facoltativo, spento di default. Tutto sintetizzato con WebAudio, niente file.
   plop: la pallina che cade (sinusoide che scende + un soffio filtrato). tick: clic leggero sui cartellini. */
let ctx = null, on = false, last = 0;
function init() { ctx = new (window.AudioContext || window.webkitAudioContext)(); }

export const Sound = {
  get on() { return on; },
  toggle() { on = !on; if (on && !ctx) init(); if (ctx) on ? ctx.resume() : ctx.suspend(); return on; },
  plop(force = 1) {
    if (!on || !ctx) return;
    const now = ctx.currentTime;
    if (now - last < 0.045) return; last = now;
    const v = Math.min(1, Math.max(0.15, force));
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    const f0 = 380 + Math.random() * 160;
    o.frequency.setValueAtTime(f0, now);
    o.frequency.exponentialRampToValueAtTime(f0 * 0.32, now + 0.11);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.22 * v, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    o.connect(g); g.connect(ctx.destination); o.start(now); o.stop(now + 0.18);
    /* il "ciaf" bagnato */
    const len = Math.floor(ctx.sampleRate * 0.06), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const n = ctx.createBufferSource(); n.buffer = b;
    const bf = ctx.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = 900; bf.Q.value = 1.2;
    const ng = ctx.createGain(); ng.gain.value = 0.12 * v;
    n.connect(bf); bf.connect(ng); ng.connect(ctx.destination); n.start(now);
  },
  tick() {
    if (!on || !ctx) return;
    const now = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = 1500;
    g.gain.setValueAtTime(0.05, now); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    o.connect(g); g.connect(ctx.destination); o.start(now); o.stop(now + 0.06);
  }
};
