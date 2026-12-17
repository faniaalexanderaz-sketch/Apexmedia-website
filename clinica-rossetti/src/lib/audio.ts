/**
 * Microsuoni sintetizzati con Web Audio: nessun file, nessuna musica.
 * Ogni riproduzione varia leggermente in tono e volume.
 */
let ctx: AudioContext | null = null;
let uscita: GainNode | null = null;
let attivo = false;
let rumore: AudioBuffer | null = null;

const db = (d: number) => Math.pow(10, d / 20);
const varia = (v: number, quota: number) => v * (1 + (Math.random() * 2 - 1) * quota);

export function impostaAudio(si: boolean) {
  attivo = si;
  if (!si) return;
  try {
    if (!ctx) {
      const Classe = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new Classe();
      uscita = ctx.createGain();
      uscita.gain.value = 1;
      uscita.connect(ctx.destination);
    }
    void ctx.resume();
  } catch {
    attivo = false;
  }
}

export const audioAttivo = () => attivo;

function pronto(): { c: AudioContext; out: GainNode } | null {
  if (!attivo || !ctx || !uscita || ctx.state !== "running") return null;
  return { c: ctx, out: uscita };
}

function bufferRumore(c: AudioContext): AudioBuffer {
  if (rumore) return rumore;
  rumore = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const dati = rumore.getChannelData(0);
  for (let i = 0; i < dati.length; i++) dati[i] = Math.random() * 2 - 1;
  return rumore;
}

/** Tintinnio metallico: la medaglietta si ferma contro l'anello. */
export function tintinnio(forza = 1) {
  const p = pronto();
  if (!p) return;
  const { c, out } = p;
  const t = c.currentTime;
  const base = varia(2380, 0.045);
  const picco = db(varia(-25, 0.06)) * Math.min(1, forza);
  const parziali: [number, number, number][] = [
    [1, 1, 0.24],
    [1.59, 0.55, 0.17],
    [2.14, 0.36, 0.12],
    [2.66, 0.22, 0.08],
    [3.9, 0.1, 0.05],
  ];
  for (const [rapporto, peso, coda] of parziali) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.value = base * rapporto * varia(1, 0.004);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(picco * peso, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + coda);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + coda + 0.02);
  }
}

/** Clic del marcatore laser: uno per carattere inciso, molto basso. */
export function clicLaser() {
  const p = pronto();
  if (!p) return;
  const { c, out } = p;
  const t = c.currentTime;
  const s = c.createBufferSource();
  s.buffer = bufferRumore(c);
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = varia(6400, 0.08);
  f.Q.value = 2.4;
  const g = c.createGain();
  const picco = db(varia(-36, 0.05));
  g.gain.setValueAtTime(picco, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.012);
  s.connect(f).connect(g).connect(out);
  s.start(t, Math.random() * 0.8, 0.02);

  const o = c.createOscillator();
  const go = c.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(varia(4200, 0.06), t);
  o.frequency.exponentialRampToValueAtTime(2600, t + 0.012);
  go.gain.setValueAtTime(picco * 0.5, t);
  go.gain.exponentialRampToValueAtTime(0.0001, t + 0.014);
  o.connect(go).connect(out);
  o.start(t);
  o.stop(t + 0.03);
}

/** Fruscio di pagina: passaggio da una tappa all'altra. */
export function fruscio() {
  const p = pronto();
  if (!p) return;
  const { c, out } = p;
  const t = c.currentTime;
  const durata = varia(0.24, 0.1);
  const s = c.createBufferSource();
  s.buffer = bufferRumore(c);
  const alto = c.createBiquadFilter();
  alto.type = "highpass";
  alto.frequency.value = 700;
  const banda = c.createBiquadFilter();
  banda.type = "bandpass";
  banda.Q.value = 0.9;
  banda.frequency.setValueAtTime(varia(1100, 0.1), t);
  banda.frequency.exponentialRampToValueAtTime(varia(3400, 0.1), t + durata);
  const g = c.createGain();
  const picco = db(varia(-27, 0.06));
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(picco, t + 0.05);
  g.gain.exponentialRampToValueAtTime(picco * 0.35, t + durata * 0.55);
  g.gain.exponentialRampToValueAtTime(picco * 0.7, t + durata * 0.7);
  g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
  s.connect(alto).connect(banda).connect(g).connect(out);
  s.start(t, Math.random() * 0.6, durata + 0.05);
}

/** Due toni morbidi, come un campanello di accettazione: prenotazione confermata. */
export function campanello() {
  const p = pronto();
  if (!p) return;
  const { c, out } = p;
  const t = c.currentTime;
  const intonazione = varia(1, 0.012);
  const note: [number, number][] = [
    [659.25 * intonazione, 0],
    [523.25 * intonazione, 0.3],
  ];
  const picco = db(varia(-23, 0.04));
  for (const [freq, ritardo] of note) {
    for (const [multiplo, peso] of [[1, 1], [2, 0.18], [3.01, 0.06]] as const) {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "sine";
      o.frequency.value = freq * multiplo;
      const inizio = t + ritardo;
      g.gain.setValueAtTime(0.0001, inizio);
      g.gain.exponentialRampToValueAtTime(picco * peso, inizio + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, inizio + 0.95 / multiplo);
      o.connect(g).connect(out);
      o.start(inizio);
      o.stop(inizio + 1);
    }
  }
}
