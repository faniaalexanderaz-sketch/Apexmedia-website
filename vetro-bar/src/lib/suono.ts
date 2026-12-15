// Il clic dell'interruttore, sintetizzato: nessun file audio da scaricare.
let ctx: AudioContext | null = null;

export function clic(verso: "giorno" | "notte") {
  try {
    const W = window as Window & { webkitAudioContext?: typeof AudioContext };
    ctx ??= new (window.AudioContext || W.webkitAudioContext!)();
    const t = ctx.currentTime;
    const durata = 0.05;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * durata), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6);
    const rumore = ctx.createBufferSource();
    rumore.buffer = buf;
    const filtro = ctx.createBiquadFilter();
    filtro.type = "bandpass";
    filtro.frequency.value = verso === "notte" ? 1800 : 2600;
    filtro.Q.value = 1.2;
    const vol = ctx.createGain();
    vol.gain.setValueAtTime(0.5, t);
    vol.gain.exponentialRampToValueAtTime(0.001, t + durata);
    rumore.connect(filtro).connect(vol).connect(ctx.destination);
    rumore.start(t);
    // il "tunk" del bilanciere
    const osc = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc.frequency.setValueAtTime(verso === "notte" ? 140 : 190, t);
    osc.frequency.exponentialRampToValueAtTime(60, t + 0.08);
    g2.gain.setValueAtTime(0.25, t);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(g2).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.1);
  } catch {
    /* audio non disponibile: pazienza */
  }
}
