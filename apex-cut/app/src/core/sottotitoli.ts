// I sottotitoli: dalle parole trascritte ai cartelli sul video, parola per parola.
// Tutto e' calcolato: seguono da soli i tagli, i «Rimetti» e le correzioni fatte a mano.
// Il testo e' sempre e solo testo: qui viene scritto nella pagina con i caratteri speciali resi innocui.
import { pezziDi, presente } from "./parlato";
import type { Progetto, Sottotitoli, StileSottotitoli } from "./schema";

/** Una parola sul video: quando comincia e quando finisce (fotogrammi della timeline). */
export interface ParolaInVideo { t: string; da: number; a: number; indice: number }
/** Un cartello: una o due righe che restano a schermo insieme. */
export interface Cartello { da: number; a: number; righe: ParolaInVideo[][] }

interface Aspetto {
  nome: string;
  famiglia: "Anton" | "Plus Jakarta Sans";
  peso: 300 | 400 | 700;
  /** Grandezza del carattere rispetto al lato corto del video. */
  scala: number;
  /** Larghezza media di un carattere (in em): serve a decidere quante parole stanno in una riga. */
  largo: number;
  maiuscole: boolean;
  /** Un solo cartello per parola. */
  unaAllaVolta?: boolean;
  /** Ogni riga compare con la sua prima parola (serve agli stili con una fascia dietro la riga e le parole nascoste). */
  righeAComparsa?: boolean;
  riga: (s: Sottotitoli) => string;
  parola: (s: Sottotitoli) => string;
  /** Cosa cambia nella parola mentre viene detta, e come torna dopo. */
  accesa: (s: Sottotitoli) => Record<string, string | number>;
  spenta: (s: Sottotitoli) => Record<string, string | number>;
  /** La parola entra con un piccolo salto (secondi). */
  salto?: number;
}

// un alone scuro stretto piu' un'ombra larga: il testo chiaro si legge anche su un fondo chiaro
const OMBRA = "0 0 0.07em rgba(0,0,0,.9),0 0.04em 0.14em rgba(0,0,0,.75),0 0.08em 0.42em rgba(0,0,0,.45)";
const CONTORNO = "-webkit-text-stroke:0.13em #111111;paint-order:stroke fill";
const TRASPARENTE = "rgba(0,0,0,0)";

export const ASPETTI: Record<StileSottotitoli, Aspetto> = {
  pulito: {
    nome: "Pulito", famiglia: "Plus Jakarta Sans", peso: 700, scala: 0.058, largo: 0.58, maiuscole: false,
    riga: () => "", parola: (s) => `color:${s.colore};text-shadow:${OMBRA}`,
    accesa: (s) => ({ color: s.accento }), spenta: (s) => ({ color: s.colore }),
  },
  evidenziatore: {
    nome: "Evidenziatore", famiglia: "Plus Jakarta Sans", peso: 700, scala: 0.056, largo: 0.62, maiuscole: false,
    riga: () => "", parola: (s) => `color:${s.colore};text-shadow:${OMBRA};padding:0.02em 0.16em;border-radius:0.16em;background-color:${TRASPARENTE}`,
    accesa: (s) => ({ backgroundColor: s.accento, color: "#111111", textShadow: "none" }),
    spenta: (s) => ({ backgroundColor: TRASPARENTE, color: s.colore, textShadow: OMBRA }),
  },
  karaoke: {
    nome: "Karaoke", famiglia: "Plus Jakarta Sans", peso: 700, scala: 0.058, largo: 0.58, maiuscole: false,
    riga: () => "", parola: (s) => `color:${s.colore};text-shadow:${OMBRA};opacity:0.42`,
    accesa: (s) => ({ opacity: 1, color: s.accento }), spenta: (s) => ({ opacity: 1, color: s.colore }),
  },
  scatola: {
    nome: "Scatola", famiglia: "Plus Jakarta Sans", peso: 700, scala: 0.052, largo: 0.6, maiuscole: false,
    riga: () => "background:rgba(0,0,0,.82);padding:0.14em 0.42em;border-radius:0.14em", parola: (s) => `color:${s.colore}`,
    accesa: (s) => ({ color: s.accento }), spenta: (s) => ({ color: s.colore }),
  },
  pillola: {
    nome: "Pillola", famiglia: "Plus Jakarta Sans", peso: 700, scala: 0.05, largo: 0.64, maiuscole: false,
    riga: (s) => `background:${s.colore};padding:0.2em 0.6em;border-radius:1.2em;box-shadow:0 0.08em 0.3em rgba(0,0,0,.35)`,
    parola: () => `color:#111111;padding:0.02em 0.14em;border-radius:0.4em;background-color:${TRASPARENTE}`,
    accesa: (s) => ({ backgroundColor: s.accento }), spenta: () => ({ backgroundColor: TRASPARENTE }),
  },
  contorno: {
    nome: "Contorno", famiglia: "Anton", peso: 400, scala: 0.074, largo: 0.47, maiuscole: true,
    riga: () => "", parola: (s) => `color:${s.colore};${CONTORNO};letter-spacing:0.01em`,
    accesa: (s) => ({ color: s.accento }), spenta: (s) => ({ color: s.colore }),
  },
  salto: {
    nome: "Salto", famiglia: "Anton", peso: 400, scala: 0.074, largo: 0.5, maiuscole: true, salto: 0.1,
    riga: () => "", parola: (s) => `color:${s.colore};${CONTORNO};display:inline-block;letter-spacing:0.01em;margin:0 0.07em`,
    accesa: (s) => ({ color: s.accento, scale: 1.12 }), spenta: (s) => ({ color: s.colore, scale: 1 }),
  },
  sottolineato: {
    nome: "Sottolineato", famiglia: "Plus Jakarta Sans", peso: 700, scala: 0.056, largo: 0.6, maiuscole: false,
    riga: () => "", parola: (s) => `color:${s.colore};text-shadow:${OMBRA};border-bottom:0.12em solid ${TRASPARENTE}`,
    accesa: (s) => ({ borderBottomColor: s.accento }), spenta: () => ({ borderBottomColor: TRASPARENTE }),
  },
  una_parola: {
    nome: "Una parola", famiglia: "Anton", peso: 400, scala: 0.13, largo: 0.47, maiuscole: true, unaAllaVolta: true, salto: 0.09,
    riga: () => "", parola: (s) => `color:${s.colore};${CONTORNO};display:inline-block`,
    accesa: () => ({ scale: 1 }), spenta: () => ({ scale: 1 }),
  },
  macchina: {
    nome: "Macchina da scrivere", famiglia: "Plus Jakarta Sans", peso: 300, scala: 0.052, largo: 0.56, maiuscole: false,
    righeAComparsa: true,
    riga: () => "background:rgba(0,0,0,.82);padding:0.14em 0.42em;border-radius:0.1em", parola: (s) => `color:${s.colore};opacity:0`,
    accesa: (s) => ({ opacity: 1, color: s.accento }), spenta: (s) => ({ opacity: 1, color: s.colore }),
  },
  neon: {
    nome: "Neon", famiglia: "Plus Jakarta Sans", peso: 700, scala: 0.058, largo: 0.58, maiuscole: false,
    riga: () => "", parola: (s) => `color:${s.accento};text-shadow:0 0 0.05em rgba(0,0,0,.95),0 0 0.13em rgba(0,0,0,.8),0 0 0.32em ${s.accento},0 0 0.75em ${s.accento}`,
    accesa: (s) => ({ color: s.colore }), spenta: (s) => ({ color: s.accento }),
  },
  blocco: {
    nome: "Blocco", famiglia: "Anton", peso: 400, scala: 0.066, largo: 0.5, maiuscole: true,
    riga: (s) => `background:${s.accento};padding:0.1em 0.34em;transform:rotate(-1.5deg)`,
    parola: () => `color:#111111;padding:0 0.1em;background-color:${TRASPARENTE}`,
    accesa: (s) => ({ backgroundColor: "#111111", color: s.accento }), spenta: () => ({ backgroundColor: TRASPARENTE, color: "#111111" }),
  },
};

/** I sottotitoli con cui si parte quando si accendono: stile pulito, due righe, nel terzo basso. */
export function sottotitoliPredefiniti(media: string, stile: StileSottotitoli = "pulito"): Sottotitoli {
  return { media, stile, righe: 2, posizione: 0.72, grandezza: 1, maiuscole: ASPETTI[stile].maiuscole, colore: "#FFFFFF", accento: "#FFD84D" };
}

/** Le parole trascritte che si sentono ancora nel video, in ordine di tempo, mai accavallate. */
export function paroleNelVideo(doc: Progetto, media: string): ParolaInVideo[] {
  const parole = doc.media[media]?.trascrizione?.parole;
  if (!parole) return [];
  const fps = doc.impostazioni.fps, pezzi = pezziDi(doc, media);
  const out: ParolaInVideo[] = [];
  parole.forEach((p, indice) => {
    if (!presente(pezzi, p, fps)) return;
    // la parola sta nel pezzo che contiene il suo centro; se e' a cavallo di un taglio comincia (o finisce) col pezzo
    const daF = (p.da / 1000) * fps, aF = (p.a / 1000) * fps, centro = (daF + aF) / 2;
    const pz = pezzi.find((x) => centro >= x.da && centro < x.da + x.durata);
    if (!pz) return;
    const da = pz.inizio + Math.round(Math.max(0, daF - pz.da)), a = pz.inizio + Math.round(Math.min(pz.durata, aF - pz.da));
    out.push({ t: p.t, da, a: Math.max(a, da + 1), indice });
  });
  out.sort((x, y) => x.da - y.da || x.indice - y.indice);
  for (let i = 1; i < out.length; i++) {
    const prima = out[i - 1]!, w = out[i]!;
    if (w.da < prima.a) { prima.a = Math.max(prima.da + 1, w.da); if (w.da < prima.a) { w.da = prima.a; w.a = Math.max(w.a, w.da + 1); } }
  }
  return out.filter((w) => w.da < doc.impostazioni.durata);
}

const lungo = (parole: ReadonlyArray<{ t: string }>): number => parole.reduce((s, p) => s + p.t.length, 0) + Math.max(0, parole.length - 1);

/** 1 se la parola e' un articolo o una preposizione corta: meglio non lasciarla appesa in fondo a una riga. */
const appesa = (p: { t: string }): number => (/^[\p{L}']{1,2}$/u.test(p.t) ? 1 : 0);

/** Quanti caratteri stanno in una riga con questo stile e questa grandezza. */
export function caratteriPerRiga(doc: Progetto, s: Sottotitoli): number {
  const { larghezza: W, altezza: H } = doc.impostazioni, a = ASPETTI[s.stile];
  const px = Math.min(W, H) * a.scala * s.grandezza;
  return Math.max(6, Math.floor((W * 0.84) / (px * a.largo)));
}

/** Divide le parole di un cartello in una o due righe, il piu' possibile pari. */
function inRighe(parole: ParolaInVideo[], massimo: number, righe: 1 | 2): ParolaInVideo[][] | null {
  if (lungo(parole) <= massimo) return [parole];
  if (righe === 1) return parole.length === 1 ? [parole] : null; // una parola piu' lunga della riga resta com'e'
  let migliore: ParolaInVideo[][] | null = null, scarto = Infinity;
  for (let k = 1; k < parole.length; k++) {
    const su = parole.slice(0, k), giu = parole.slice(k);
    if (lungo(su) > massimo || lungo(giu) > massimo) continue;
    const d = Math.abs(lungo(su) - lungo(giu)) + appesa(su.at(-1)!) * massimo * 0.2;
    if (d < scarto) { scarto = d; migliore = [su, giu]; }
  }
  return migliore;
}

/**
 * Divide un gruppo di parole dette di fila (una frase, un fiato) in cartelli: il minor numero possibile,
 * lunghi piu' o meno uguali, cosi' non resta mai una parola da sola in fondo. Se c'e' una virgola vicina al punto
 * in cui dividere, si divide li'.
 */
function inCartelli(g: ParolaInVideo[], massimo: number, righe: 1 | 2): ParolaInVideo[][] {
  if (inRighe(g, massimo, righe)) return [g];
  const pieni: ParolaInVideo[][] = [];
  let qui: ParolaInVideo[] = [];
  for (const w of g) {
    if (qui.length && !inRighe([...qui, w], massimo, righe)) { pieni.push(qui); qui = []; }
    qui.push(w);
  }
  pieni.push(qui);
  const n = pieni.length, totale = lungo(g), pari: ParolaInVideo[][] = [];
  let da = 0;
  for (let k = 1; k < n; k++) {
    const meta = (totale * k) / n;
    let taglio = da + 1, scarto = Infinity;
    for (let i = da + 1; i < g.length; i++) {
      const d = Math.abs(lungo(g.slice(0, i)) - meta) - (/[,;:]$/.test(g[i - 1]!.t) ? massimo * 0.25 : 0) + appesa(g[i - 1]!) * massimo * 0.2;
      if (d < scarto) { scarto = d; taglio = i; }
    }
    pari.push(g.slice(da, taglio));
    da = taglio;
  }
  pari.push(g.slice(da));
  return pari.every((c) => c.length > 0 && inRighe(c, massimo, righe)) ? pari : pieni;
}

/**
 * I cartelli del video. Un cartello nuovo comincia alla fine di una frase, dopo una pausa, dove il parlato
 * e' stato tagliato, o quando le righe sono piene.
 */
export function cartelli(doc: Progetto): Cartello[] {
  const s = doc.sottotitoli;
  if (!s) return [];
  const { fps, durata } = doc.impostazioni, aspetto = ASPETTI[s.stile];
  const parole = paroleNelVideo(doc, s.media);
  const massimo = caratteriPerRiga(doc, s), pausa = Math.round(fps * 0.6), resta = Math.round(fps * 0.25);
  const fiati: ParolaInVideo[][] = [];
  let qui: ParolaInVideo[] = [];
  const chiudi = (): void => { if (qui.length) fiati.push(qui); qui = []; };
  for (const w of parole) {
    const prima = qui.at(-1);
    if (prima && (aspetto.unaAllaVolta || w.da - prima.a > pausa || w.indice !== prima.indice + 1)) chiudi();
    qui.push(w);
    if (/[.!?…]["»)]*$/.test(w.t)) chiudi();
  }
  chiudi();
  const gruppi = fiati.flatMap((f) => inCartelli(f, massimo, s.righe));
  return gruppi.map((g, i) => {
    const dopo = gruppi[i + 1]?.[0]?.da ?? durata;
    const da = g[0]!.da, a = Math.max(da + 1, Math.min(g.at(-1)!.a + resta, dopo, durata));
    return { da, a, righe: inRighe(g, massimo, s.righe) ?? [g] };
  }).filter((c) => c.da < durata);
}

const DUE = (n: number): string => String(n).padStart(2, "0");
function tempoSrt(fotogramma: number, fps: number): string {
  const ms = Math.round((fotogramma / fps) * 1000);
  return `${DUE(Math.floor(ms / 3600000))}:${DUE(Math.floor(ms / 60000) % 60)}:${DUE(Math.floor(ms / 1000) % 60)},${String(ms % 1000).padStart(3, "0")}`;
}

/**
 * I sottotitoli in formato SRT, con i tempi del video montato. Se nel progetto non sono accesi
 * si usano quelli predefiniti sul file indicato.
 */
export function srt(doc: Progetto, media?: string): string {
  const s = doc.sottotitoli ?? (media ? sottotitoliPredefiniti(media) : null);
  if (!s) return "";
  const fps = doc.impostazioni.fps;
  // nel file SRT le righe restano scritte normali: maiuscole e stile sono solo del video
  return cartelli({ ...doc, sottotitoli: { ...s, stile: ASPETTI[s.stile].unaAllaVolta ? "pulito" : s.stile } })
    .map((c, i) => `${i + 1}\n${tempoSrt(c.da, fps)} --> ${tempoSrt(c.a, fps)}\n${c.righe.map((r) => r.map((p) => p.t.replace(/\s+/g, " ").replace(/-->/g, "→")).join(" ")).join("\n")}\n`)
    .join("\n");
}

const sicuro = (t: string): string => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const num = (n: number): string => (Number.isInteger(n) ? String(n) : String(Math.round(n * 100000) / 100000));

/** I pezzi di pagina dei sottotitoli: elementi, regole di stile e movimenti legati al tempo del video. */
export function paginaSottotitoli(doc: Progetto, z: number, indiceTraccia: number): { corpo: string[]; css: string; moto: string[] } {
  const s = doc.sottotitoli, lista = cartelli(doc);
  if (!s || !lista.length) return { corpo: [], css: "", moto: [] };
  const { larghezza: W, altezza: H, fps } = doc.impostazioni, a = ASPETTI[s.stile];
  const sec = (f: number): string => num(f / fps);
  const px = Math.round(Math.min(W, H) * a.scala * s.grandezza);
  const css = [
    `.st{position:absolute;left:0;right:0;top:${num(s.posizione * 100)}%;transform:translateY(-50%);padding:0 ${Math.round(W * 0.06)}px;text-align:center;`
      + `font-family:'${a.famiglia}',sans-serif;font-weight:${a.peso};font-size:${px}px;line-height:1.28;${s.maiuscole ? "text-transform:uppercase;" : ""}}`,
    `.st-r{display:block;margin:0.1em 0}`,
    `.st-riga{display:inline-block;white-space:nowrap;${a.riga(s)}}`,
    `.st-p{${a.parola(s)}}`,
  ].join("\n");
  const corpo: string[] = [], moto: string[] = [];
  const accesa = JSON.stringify(a.accesa(s)), spenta = JSON.stringify(a.spenta(s));
  lista.forEach((c, n) => {
    const tutte = c.righe.flat();
    const righe = c.righe.map((r, k) => `<span class="st-r"${a.righeAComparsa ? ` id="st-${n}-r${k}" style="visibility:hidden"` : ""}><span class="st-riga">${r.map((p) => `<span class="st-p" id="st-${n}-${tutte.indexOf(p)}">${sicuro(p.t)}</span>`).join(" ")}</span></span>`).join("");
    corpo.push(`<div class="clip ac-strato" id="st-${n}" style="z-index:${z}" data-start="${sec(c.da)}" data-duration="${sec(c.a - c.da)}" data-track-index="${indiceTraccia}"><div class="st">${righe}</div></div>`);
    // una riga con la sua fascia compare insieme alla sua prima parola: niente fasce vuote in attesa
    if (a.righeAComparsa) c.righe.forEach((r, k) => moto.push(`tl.set("#st-${n}-r${k}",{visibility:"visible"},${sec(r[0]!.da)});`));
    tutte.forEach((p, k) => {
      const id = JSON.stringify(`#st-${n}-${k}`), dopo = tutte[k + 1];
      if (a.salto) moto.push(`tl.fromTo(${id},{scale:0.78},{...${accesa},duration:${num(a.salto)},ease:"back.out(2.2)",immediateRender:false},${sec(p.da)});`);
      else moto.push(`tl.set(${id},${accesa},${sec(p.da)});`);
      if (dopo) moto.push(`tl.set(${id},${spenta},${sec(Math.max(dopo.da, p.da + (a.salto ? Math.ceil(a.salto * fps) : 0)))});`);
    });
  });
  return { corpo, css, moto };
}
