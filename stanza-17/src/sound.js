/* Suoni sintetizzati con WebAudio: niente file. Spenti di default. */
let ac = null, on = false, hum = null;

const ctx = () => { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); } if (ac && ac.state === 'suspended') ac.resume(); return ac; };

function noise(dur) {
  const a = ctx(); const b = a.createBuffer(1, Math.max(1, a.sampleRate * dur), a.sampleRate);
  const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  const s = a.createBufferSource(); s.buffer = b; return s;
}
function tone(f, dur, type = 'sine', vol = .06, when = 0) {
  const a = ctx(); if (!a) return;
  const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
function click(vol = .25, f = 2400) {
  const a = ctx(); if (!a) return;
  const s = noise(.03), bp = a.createBiquadFilter(), g = a.createGain();
  bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 4; g.gain.value = vol;
  s.connect(bp); bp.connect(g); g.connect(a.destination); s.start();
}

function startHum() {
  const a = ctx(); if (!a || hum) return;
  const g = a.createGain(); g.gain.value = 0; g.connect(a.destination);
  const o1 = a.createOscillator(), o2 = a.createOscillator(), lfo = a.createOscillator(), lg = a.createGain();
  o1.frequency.value = 50; o2.frequency.value = 100; o2.type = 'triangle';
  lfo.frequency.value = .35; lg.gain.value = .004; lfo.connect(lg); lg.connect(g.gain);
  const g2 = a.createGain(); g2.gain.value = .35; o2.connect(g2); g2.connect(g); o1.connect(g);
  o1.start(); o2.start(); lfo.start();
  g.gain.linearRampToValueAtTime(.012, a.currentTime + 1.2);
  hum = { g, nodes: [o1, o2, lfo] };
}
function stopHum() {
  if (!hum || !ac) return;
  const h = hum; hum = null;
  h.g.gain.cancelScheduledValues(ac.currentTime);
  h.g.gain.setTargetAtTime(0, ac.currentTime, .15);
  setTimeout(() => h.nodes.forEach(n => n.stop()), 800);
}

export const sound = {
  get on() { return on; },
  set(v) { on = v; if (on) { ctx(); startHum(); } else stopHum(); },
  /* interruttore della luce */
  toggle() { if (!on) return; click(.5, 1800); setTimeout(() => click(.3, 900), 25); },
  /* rotella del lucchetto */
  tick(i = 0) { if (!on) return; click(.18, 3200 + i * 120); },
  /* lo scatto del lucchetto */
  snap() { if (!on) return; click(.6, 1500); tone(180, .12, 'square', .05, .02); setTimeout(() => click(.5, 2600), 90); },
  /* ruota del cifrario */
  dial() { if (!on) return; click(.12, 4200); },
  /* indizio trovato */
  found() { if (!on) return; tone(523, .5, 'sine', .05); tone(784, .7, 'sine', .04, .12); tone(1046, .9, 'sine', .025, .24); },
  /* errore leggero */
  nope() { if (!on) return; tone(140, .18, 'square', .03); },
  /* la porta blindata: ingranaggi e cigolio */
  door() {
    if (!on) return; const a = ctx();
    for (let i = 0; i < 6; i++) setTimeout(() => click(.35, 700 + Math.random() * 300), i * 110);
    const o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + .7;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(48, t + 1.6);
    f.type = 'lowpass'; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(220, t + 1.6);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .2); g.gain.exponentialRampToValueAtTime(.0001, t + 1.8);
    o.connect(f); f.connect(g); g.connect(a.destination); o.start(t); o.stop(t + 1.9);
  },
  /* timbro dell'ordine di missione */
  stamp() { if (!on) return; const a = ctx(); const s = noise(.12), lp = a.createBiquadFilter(), g = a.createGain(); lp.type = 'lowpass'; lp.frequency.value = 600; g.gain.value = .7; s.connect(lp); lp.connect(g); g.connect(a.destination); s.start(); },
  /* tasti della macchina da scrivere */
  key() { if (!on) return; click(.08, 2800 + Math.random() * 900); }
};
