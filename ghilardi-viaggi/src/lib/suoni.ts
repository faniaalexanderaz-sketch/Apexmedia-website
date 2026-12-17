"use client";
/* Microsuoni sintetizzati con Web Audio: nessun file. Volume intorno a −24 dB, tono e volume cambiano un poco a ogni riproduzione.
   Le stesse funzioni servono anche a rifare la traccia audio dei video di controllo (OfflineAudioContext). */

export type TipoSuono = "pagina" | "timbro" | "elastico" | "penna";
type Evento = { tipo: TipoSuono; t: number; r: number[] };

const VOLUME = 0.063; // −24 dB
let ctx: AudioContext | null = null;
let uscita: GainNode | null = null;
let acceso = false;
const rumori = new WeakMap<BaseAudioContext, AudioBuffer>();

function rumore(c: BaseAudioContext): AudioBuffer {
  let b = rumori.get(c);
  if (!b) {
    b = c.createBuffer(1, c.sampleRate * 1.2, c.sampleRate);
    const d = b.getChannelData(0);
    let s = 22222;
    for (let i = 0; i < d.length; i++) {
      s = (s * 16807) % 2147483647;
      d[i] = (s / 2147483647) * 2 - 1;
    }
    rumori.set(c, b);
  }
  return b;
}

function sorgenteRumore(c: BaseAudioContext, quando: number, durata: number, r: number) {
  const s = c.createBufferSource();
  s.buffer = rumore(c);
  s.start(quando, r * 0.8, durata + 0.05);
  return s;
}

/* Ogni funzione disegna il suono su `c` a partire dall'istante `t`, con i numeri casuali `r` (0–1). */
const SUONI: Record<TipoSuono, (c: BaseAudioContext, out: AudioNode, t: number, r: number[]) => void> = {
  // Fruscio di carta spessa: rumore filtrato che sale e scende, con un secondo soffio più acuto alla fine.
  pagina(c, out, t, r) {
    const dur = 0.24 + r[0] * 0.05;
    const s = sorgenteRumore(c, t, dur, r[1]);
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = 0.9;
    const base = 1700 + r[2] * 900;
    f.frequency.setValueAtTime(base * 0.6, t);
    f.frequency.exponentialRampToValueAtTime(base * 1.9, t + dur * 0.55);
    f.frequency.exponentialRampToValueAtTime(base * 0.8, t + dur);
    const alti = c.createBiquadFilter();
    alti.type = "highpass";
    alti.frequency.value = 600;
    const g = c.createGain();
    const v = 0.85 + r[3] * 0.3;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.55 * v, t + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.16 * v, t + dur * 0.62);
    g.gain.exponentialRampToValueAtTime(0.42 * v, t + dur * 0.78);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(alti).connect(g).connect(out);
  },
  // Timbro: colpo sordo sul tavolo più lo schiocco breve della gomma.
  timbro(c, out, t, r) {
    const o = c.createOscillator();
    o.type = "sine";
    const nota = 96 + r[0] * 22;
    o.frequency.setValueAtTime(nota * 1.9, t);
    o.frequency.exponentialRampToValueAtTime(nota, t + 0.05);
    const g = c.createGain();
    const v = 0.9 + r[1] * 0.25;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(1.5 * v, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.16);
    const s = sorgenteRumore(c, t, 0.05, r[2]);
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 900 + r[3] * 500;
    const gn = c.createGain();
    gn.gain.setValueAtTime(0.9 * v, t);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    s.connect(f).connect(gn).connect(out);
  },
  // Elastico: schiocco secco e una coda intonata che scende.
  elastico(c, out, t, r) {
    const s = sorgenteRumore(c, t, 0.03, r[0]);
    const f = c.createBiquadFilter();
    f.type = "highpass";
    f.frequency.value = 2600;
    const gn = c.createGain();
    gn.gain.setValueAtTime(0.8, t);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
    s.connect(f).connect(gn).connect(out);
    const o = c.createOscillator();
    o.type = "triangle";
    const nota = 520 + r[1] * 120;
    o.frequency.setValueAtTime(nota, t);
    o.frequency.exponentialRampToValueAtTime(nota * 0.42, t + 0.11);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.7, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.14);
  },
  // Penna stilografica: due tratti graffiati, molto bassi.
  penna(c, out, t, r) {
    const dur = 0.16 + r[0] * 0.05;
    const s = sorgenteRumore(c, t, dur, r[1]);
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = 2.2;
    f.frequency.setValueAtTime(3200 + r[2] * 1400, t);
    f.frequency.linearRampToValueAtTime(4300 + r[3] * 900, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.2, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.05, t + dur * 0.5);
    g.gain.exponentialRampToValueAtTime(0.16, t + dur * 0.62);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(out);
  },
};

export function impostaAudio(si: boolean) {
  acceso = si;
  if (si && !ctx) {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!C) return;
    ctx = new C();
    uscita = ctx.createGain();
    uscita.gain.value = VOLUME;
    uscita.connect(ctx.destination);
    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) void ctx.suspend();
      else if (acceso) void ctx.resume();
    });
  }
  if (ctx) void (si ? ctx.resume() : ctx.suspend());
}

let ultimaPenna = 0;

export function suona(tipo: TipoSuono, ritardo = 0) {
  const r = [Math.random(), Math.random(), Math.random(), Math.random()];
  const registro = (window as unknown as { __suoni?: Evento[] }).__suoni;
  if (registro && acceso) registro.push({ tipo, t: performance.now() + ritardo * 1000, r });
  if (!acceso || !ctx || !uscita) return;
  if (ctx.state === "suspended") void ctx.resume();
  SUONI[tipo](ctx, uscita, ctx.currentTime + 0.01 + ritardo, r);
}

/* La penna si sente solo ogni tanto: al massimo una volta ogni 1,4 secondi e una battuta su tre. */
export function suonaPenna() {
  const ora = performance.now();
  if (ora - ultimaPenna < 1400 || Math.random() > 0.34) return;
  ultimaPenna = ora;
  suona("penna");
}

/* Solo per i video di controllo: rifà in un file WAV (base64) i suoni registrati durante la ripresa. */
export async function rendiTraccia(eventi: Evento[], inizio: number, durata: number): Promise<string> {
  const freq = 44100;
  const off = new OfflineAudioContext(1, Math.ceil(freq * durata), freq);
  const g = off.createGain();
  g.gain.value = VOLUME * 3.2; // nel video il livello è alzato di 10 dB per renderlo udibile
  g.connect(off.destination);
  for (const e of eventi) {
    const t = (e.t - inizio) / 1000;
    if (t >= 0 && t < durata - 0.4) SUONI[e.tipo](off, g, t, e.r);
  }
  const buf = await off.startRendering();
  const d = buf.getChannelData(0);
  const wav = new DataView(new ArrayBuffer(44 + d.length * 2));
  const scrivi = (o: number, s: string) => [...s].forEach((ch, i) => wav.setUint8(o + i, ch.charCodeAt(0)));
  scrivi(0, "RIFF"); wav.setUint32(4, 36 + d.length * 2, true); scrivi(8, "WAVEfmt ");
  wav.setUint32(16, 16, true); wav.setUint16(20, 1, true); wav.setUint16(22, 1, true);
  wav.setUint32(24, freq, true); wav.setUint32(28, freq * 2, true); wav.setUint16(32, 2, true); wav.setUint16(34, 16, true);
  scrivi(36, "data"); wav.setUint32(40, d.length * 2, true);
  for (let i = 0; i < d.length; i++) wav.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true);
  let bin = "";
  const bytes = new Uint8Array(wav.buffer);
  for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(bin);
}
