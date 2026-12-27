/**
 * Ritmo di un brano: battute al minuto e posizione della prima battuta.
 * Tutto calcolo puro sul suono (mono): niente orologio, niente caso. Lo stesso brano da' sempre lo stesso risultato.
 */
export interface Ritmo {
  /** Battute al minuto. */
  bpm: number;
  /** Secondi dall'inizio del brano alla prima battuta. */
  primo: number;
  /** Falso se il brano non ha un battito chiaro (parlato, tappeto sonoro): meglio non agganciare i tagli. */
  sicuro: boolean;
}

const FINESTRA = 1024;
const PASSO = 128;
const BPM_MIN = 68, BPM_MAX = 185;
/** Fino a quale riga dello spettro si parla di bassi (circa 200 Hz a 11025 campioni al secondo). */
const BASSI = 19;
/** Un colpo si vede quando e' entrato per tre quarti nella finestra: di tanto va spostato il tempo letto. */
const RITARDO = FINESTRA * 0.72;

/** Trasformata di Fourier veloce, sul posto (lunghezza potenza di 2). */
function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { const a = re[i]!; re[i] = re[j]!; re[j] = a; const b = im[i]!; im[i] = im[j]!; im[j] = b; }
  }
  for (let lung = 2; lung <= n; lung <<= 1) {
    const ang = (-2 * Math.PI) / lung, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += lung) {
      let cr = 1, ci = 0;
      for (let k = 0; k < lung / 2; k++) {
        const a = i + k, b = a + lung / 2;
        const xr = re[b]! * cr - im[b]! * ci, xi = re[b]! * ci + im[b]! * cr;
        re[b] = re[a]! - xr; im[b] = im[a]! - xi;
        re[a] = re[a]! + xr; im[a] = im[a]! + xi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}

/** "Quanto attacca" il suono, finestra per finestra: cresce dove entra un colpo (cassa, rullante, accordo). */
export function attacchi(pcm: Float32Array): Float64Array {
  const n = Math.max(0, Math.floor((pcm.length - FINESTRA) / PASSO) + 1);
  const grezzo = new Float64Array(n);
  const hann = new Float64Array(FINESTRA);
  for (let i = 0; i < FINESTRA; i++) hann[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (FINESTRA - 1));
  const re = new Float64Array(FINESTRA), im = new Float64Array(FINESTRA);
  const prima = new Float64Array(FINESTRA / 2);
  for (let f = 0; f < n; f++) {
    const da = f * PASSO;
    for (let i = 0; i < FINESTRA; i++) { re[i] = pcm[da + i]! * hann[i]!; im[i] = 0; }
    fft(re, im);
    let flusso = 0;
    for (let k = 1; k < FINESTRA / 2; k++) {
      const m = Math.log1p(Math.hypot(re[k]!, im[k]!));
      const d = m - prima[k]!;
      // i bassi contano di piu': nella musica moderna la battuta la da' la cassa
      if (d > 0) flusso += k <= BASSI ? d * 4 : d;
      prima[k] = m;
    }
    grezzo[f] = f === 0 ? 0 : flusso;
  }
  // tolgo il livello medio dei dintorni: restano solo i colpi che spiccano
  const raggio = 24, fuori = new Float64Array(n);
  let somma = 0;
  for (let i = 0; i < Math.min(n, raggio); i++) somma += grezzo[i]!;
  for (let i = 0; i < n; i++) {
    if (i + raggio < n) somma += grezzo[i + raggio]!;
    if (i - raggio - 1 >= 0) somma -= grezzo[i - raggio - 1]!;
    const quanti = Math.min(n - 1, i + raggio) - Math.max(0, i - raggio) + 1;
    fuori[i] = Math.max(0, grezzo[i]! - somma / quanti);
  }
  return fuori;
}

/** Valore dell'inviluppo in un punto non intero. */
function campione(o: Float64Array, x: number): number {
  const i = Math.floor(x);
  if (i < 0 || i + 1 >= o.length) return 0;
  const f = x - i;
  return o[i]! * (1 - f) + o[i + 1]! * f;
}

/** Somma dei colpi che cadono su una griglia di battute con quel periodo e quella partenza. */
function pettine(o: Float64Array, periodo: number, fase: number): number {
  let s = 0;
  for (let x = fase; x < o.length - 1; x += periodo) s += campione(o, x);
  return s;
}

/**
 * Trova tempo e prima battuta. `pcm` e' il suono mono, `hz` i campioni al secondo (basta 11025).
 * Restituisce null se il brano e' troppo corto per capirci qualcosa (meno di 6 secondi).
 */
export function analizza(pcm: Float32Array, hz: number): Ritmo | null {
  if (pcm.length < hz * 6) return null;
  const o = attacchi(pcm);
  const alSecondo = hz / PASSO;
  // per capire SE c'e' un battito guardo i colpi rispetto alla loro media: un fruscio non si ripete, una cassa si'
  let media = 0;
  for (const v of o) media += v;
  media /= o.length;
  const c = o.map((v) => v - media);
  let energia = 0;
  for (const v of c) energia += v * v;
  if (energia <= 1e-9) return { bpm: 120, primo: 0, sicuro: false };

  // 1) tempo grezzo: a quale distanza i colpi si ripetono di piu'
  const lagMin = Math.floor((alSecondo * 60) / BPM_MAX), lagMax = Math.ceil((alSecondo * 60) / BPM_MIN);
  const ac = (lag: number): number => { let s = 0; for (let i = 0; i + lag < c.length; i++) s += c[i]! * c[i + lag]!; return s / energia; };
  let migliore = lagMin, voto = -1, forza = 0;
  for (let lag = lagMin; lag <= lagMax; lag++) {
    const bpm = (alSecondo * 60) / lag;
    // a parita' di ripetizione preferisco i tempi vicini a 120: evita di scambiare il doppio o la meta'
    const gusto = Math.exp(-0.5 * (Math.log2(bpm / 120) / 0.7) ** 2);
    const a = ac(lag);
    const v = (a + 0.5 * ac(lag * 2)) * gusto;
    if (v > voto) { voto = v; migliore = lag; forza = a; }
  }

  // 2) tempo fine: provo periodi vicini con passi piccoli e tengo la griglia che raccoglie piu' colpi
  let periodo = migliore, fase = 0, raccolto = -1;
  for (let p = migliore - 1; p <= migliore + 1; p += 0.01) {
    for (let f = 0; f < p; f += 0.5) {
      const s = pettine(o, p, f);
      if (s > raccolto) { raccolto = s; periodo = p; fase = f; }
    }
  }
  let bpm = (alSecondo * 60) / periodo;
  // la musica prodotta ha quasi sempre un tempo intero: se ci sono vicino, uso quello (la griglia non scivola)
  if (Math.abs(bpm - Math.round(bpm)) < 0.3) {
    bpm = Math.round(bpm);
    periodo = (alSecondo * 60) / bpm;
    raccolto = -1;
    for (let f = 0; f < periodo; f += 0.25) { const s = pettine(o, periodo, f); if (s > raccolto) { raccolto = s; fase = f; } }
  }
  const primo = (fase * PASSO + RITARDO) / hz;
  const durataBattuta = 60 / bpm;
  return { bpm: Math.round(bpm * 100) / 100, primo: Math.round((primo % durataBattuta) * 1000) / 1000, sicuro: forza > 0.15 };
}

/**
 * Sposta ogni taglio sulla battuta piu' vicina, se e' abbastanza vicina. Tempi in fotogrammi del video.
 * `primoNelVideo` e' il secondo del video in cui cade una battuta qualsiasi del brano.
 * Un taglio non viene mai portato a meno di `minimo` fotogrammi dal precedente ne' oltre la fine.
 */
export function tagliSulRitmo(tagli: number[], fine: number, fps: number, bpm: number, primoNelVideo: number, tolleranza = Math.round(fps * 0.4), minimo = Math.round(fps * 0.8)): number[] {
  const periodo = (60 / bpm) * fps, partenza = primoNelVideo * fps;
  const fuori: number[] = [];
  let prima = 0;
  for (const t of tagli) {
    const k = Math.round((t - partenza) / periodo);
    const battuta = Math.round(partenza + k * periodo);
    const scelto = Math.abs(battuta - t) <= tolleranza && battuta - prima >= minimo && fine - battuta >= minimo ? battuta : t;
    fuori.push(scelto);
    prima = scelto;
  }
  return fuori;
}

/** Punti di volume (0..1) lungo una clip musicale che si abbassa quando qualcuno parla. Tempi in secondi dall'inizio della clip. */
export function abbassamenti(parlato: Array<[number, number]>, durata: number, pieno: number, sotto: number, scende = 0.25, sale = 0.45): Array<{ t: number; v: number }> {
  // unisco i pezzi di parlato vicini: la musica non deve "pompare" tra una frase e l'altra
  const uniti: Array<[number, number]> = [];
  for (const [a, b] of [...parlato].sort((x, y) => x[0] - y[0])) {
    const da = Math.max(0, a), al = Math.min(durata, b);
    if (al <= da) continue;
    const ultimo = uniti.at(-1);
    if (ultimo && da - ultimo[1] < scende + sale + 0.3) ultimo[1] = Math.max(ultimo[1], al);
    else uniti.push([da, al]);
  }
  if (!uniti.length) return [];
  const r = (x: number): number => Math.round(x * 1000) / 1000;
  const punti: Array<{ t: number; v: number }> = [];
  const metti = (t: number, v: number): void => {
    const tt = r(Math.min(durata, Math.max(0, t)));
    const ultimo = punti.at(-1);
    if (ultimo && tt <= ultimo.t) { ultimo.v = v; return; }
    punti.push({ t: tt, v: r(v) });
  };
  if (uniti[0]![0] - scende > 0) metti(0, pieno); // senza questo punto la musica partirebbe gia' bassa
  for (const [da, al] of uniti) {
    if (da - scende > 0) metti(da - scende, pieno);
    metti(da, sotto);
    metti(al, sotto);
    if (al + sale < durata) metti(al + sale, pieno);
  }
  return punti.slice(0, 512);
}
