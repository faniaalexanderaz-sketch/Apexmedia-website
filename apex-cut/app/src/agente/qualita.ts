// Il controllo prima di dire "finito": guarda il documento e dice cosa non va, in italiano.
// Funzione pura: stesso documento, stesso elenco. Lo usano l'agente e il tasto "Controlla".
import type { Clip, Progetto } from "../core/schema";
import { coperture, proporzioniElementi, tagliati, zonaSicura } from "../scena/disposizione";

export interface Problema {
  gravita: "errore" | "avviso";
  /** Clip a cui si riferisce (per andarci con un clic), se ce n'e' una. */
  clip: string | null;
  fotogramma: number;
  testo: string;
  rimedio: string;
}

export const FONT_DISPONIBILI: ReadonlySet<string> = new Set(["Anton", "Plus Jakarta Sans"]);

/** Cose che questa versione non sa ancora controllare: vanno dette, non taciute. */
export const NON_CONTROLLATO = [
  "livelli dell'audio dentro il video (il volume finale si regola da solo all'esportazione: -14 LUFS)",
  "parole a schermo diverse da quelle dette",
  "testi sopra il viso (vale per i video con una persona)",
] as const;

/** Il tempo minimo per leggere una scena: la parola piu' la frase. */
export function tempoDiLettura(frase: string, fps: number): number {
  return Math.ceil((0.9 + 0.3 * (parole(frase) + 1)) * fps);
}

function luminanza(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
}
/** Contrasto tra due colori, da 1 (uguali) a 21 (nero su bianco). */
export function contrasto(a: string, b: string): number {
  const la = luminanza(a), lb = luminanza(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const parole = (t: string): number => t.trim().split(/\s+/).filter(Boolean).length;

export function sceneInOrdine(doc: Progetto): Clip[] {
  return Object.values(doc.clip).filter((c) => c.tipo === "scena" && c.scena).sort((a, b) => a.inizio - b.inizio);
}

export function controlla(doc: Progetto): Problema[] {
  const { fps, durata, larghezza, altezza } = doc.impostazioni;
  const sec = (f: number): string => `${(f / fps).toFixed(1).replace(".", ",")} s`;
  const esito: Problema[] = [];
  const dire = (gravita: Problema["gravita"], clip: Clip | null, fotogramma: number, testo: string, rimedio: string): void => {
    esito.push({ gravita, clip: clip?.id ?? null, fotogramma, testo, rimedio });
  };
  const nascoste = new Set(doc.tracce.filter((t) => t.nascosta).map((t) => t.id));
  const visibili = Object.values(doc.clip).filter((c) => c.tipo !== "audio" && !nascoste.has(c.traccia));
  const scene = sceneInOrdine(doc).filter((c) => !nascoste.has(c.traccia));

  // fotogrammi vuoti: tratti del video senza niente da vedere
  const coperti = visibili.filter((c) => c.tipo === "scena" || c.tipo === "video" || c.tipo === "immagine" || c.tipo === "persona")
    .map((c) => [c.inizio, c.inizio + c.durata] as const).sort((a, b) => a[0] - b[0]);
  let fine = 0;
  for (const [da, a] of [...coperti, [durata, durata] as const]) {
    if (da > fine) dire("errore", null, fine, `Da ${sec(fine)} a ${sec(da)} lo schermo è vuoto.`, "Allunga una scena, aggiungine una o accorcia il video.");
    fine = Math.max(fine, a);
  }
  if (fine > durata) dire("avviso", null, durata, `Alcune clip finiscono dopo la fine del video (${sec(durata)}).`, "Allunga il video o accorcia le clip.");

  if (scene.length > 0) {
    const tot = durata / fps;
    if (tot < 15 || tot > 60) dire("avviso", null, 0, `Il video dura ${sec(durata)}: fuori dall'intervallo 15-60 secondi.`, "Portalo tra 15 e 60 secondi.");
  }

  scene.forEach((c, i) => {
    const s = c.scena!;
    const parola = s.parola.testo.trim();
    if (!parola) dire("errore", c, c.inizio, "Scena senza parola chiave.", "Scrivi la parola che porta il senso della scena.");
    else if (parola.length > 10) dire("avviso", c, c.inizio, `La parola «${parola}» ha ${parola.length} lettere e diventa piccola.`, "Scegli una parola più corta, entro 10 lettere.");
    if (/\s/.test(parola)) dire("avviso", c, c.inizio, `«${parola}» sono più parole: la parola gigante è una sola.`, "Tieni una parola sola e sposta il resto nella frase.");
    if (s.frase.length > 64) dire("avviso", c, c.inizio, `La frase «${s.frase.slice(0, 30)}…» è lunga e va su più di due righe.`, "Accorciala entro 60 caratteri.");
    const serve = tempoDiLettura(s.frase, fps);
    if (c.durata < serve) dire("errore", c, c.inizio, `La scena «${parola}» dura ${sec(c.durata)}: non si fa in tempo a leggerla.`, `Portala ad almeno ${sec(serve)} o accorcia la frase.`);
    if (c.durata > 7 * fps) dire("avviso", c, c.inizio, `La scena «${parola}» dura ${sec(c.durata)}: una sola idea così a lungo stanca.`, "Dividila in due scene.");
    if (contrasto(s.colori.parola, s.colori.parete) < 2.2) dire("errore", c, c.inizio, `La parola «${parola}» si confonde con lo sfondo.`, "Cambia tavolozza o colore della parola.");
    if (contrasto(s.colori.inchiostro, s.colori.carta) < 4.5) dire("errore", c, c.inizio, `La frase della scena «${parola}» si legge male: poco contrasto.`, "Scurisci l'inchiostro o schiarisci la carta.");
    const davanti = coperture(s, larghezza, altezza, proporzioniElementi(s, doc.media));
    if (davanti.length) dire("errore", c, c.inizio, `Nella scena «${parola}» ${davanti.length === 1 ? "un elemento passa" : `${davanti.length} elementi passano`} davanti a parola o frase.`, "Sposta o rimpicciolisci quell'elemento.");
    const fuori = tagliati(s, larghezza, altezza, proporzioniElementi(s, doc.media));
    if (fuori.length) dire("avviso", c, c.inizio, `Nella scena «${parola}» ${fuori.length === 1 ? "un elemento esce" : `${fuori.length} elementi escono`} dai bordi del video.`, "Avvicinalo al centro o rimpiccioliscilo.");
    const tre = i >= 2 && s.entrata !== "taglio" && scene[i - 1]!.scena!.entrata === s.entrata && scene[i - 2]!.scena!.entrata === s.entrata;
    if (tre) dire("avviso", c, c.inizio, "La stessa transizione tre volte di fila.", "Cambia la transizione di questa scena.");
    if (i > 0 && scene[i - 1]!.scena!.camera === s.camera && i > 1 && scene[i - 2]!.scena!.camera === s.camera) dire("avviso", c, c.inizio, "Lo stesso movimento di camera tre volte di fila.", "Cambia la camera di questa scena.");
  });
  const ultima = scene[scene.length - 1];
  if (ultima && ultima.durata < 2 * fps) dire("errore", ultima, ultima.inizio, "La chiusura dura meno di 2 secondi: l'azione finale non si legge.", "Porta l'ultima scena ad almeno 2 secondi.");

  // testi liberi (non di scena): font disponibile, durata leggibile, dentro i margini sicuri
  const m = zonaSicura(larghezza, altezza);
  for (const c of visibili) {
    if (c.tipo !== "testo" || !c.testo) continue;
    if (!FONT_DISPONIBILI.has(c.testo.font)) dire("errore", c, c.inizio, `Il testo «${c.testo.contenuto.slice(0, 24)}» usa un font che non c'è (${c.testo.font}).`, "Scegli un font incluso nell'app.");
    const serve = Math.ceil((0.6 + 0.3 * parole(c.testo.contenuto)) * fps);
    if (c.durata < serve) dire("avviso", c, c.inizio, `Il testo «${c.testo.contenuto.slice(0, 24)}» resta ${sec(c.durata)}: troppo poco per leggerlo.`, `Lascialo almeno ${sec(serve)}.`);
    const x = 0.5 + c.trasformazione.x / larghezza, y = 0.5 + c.trasformazione.y / altezza;
    if (x < m.sinistra || x > 1 - m.destra || y < m.alto || y > 1 - m.basso) dire("errore", c, c.inizio, `Il testo «${c.testo.contenuto.slice(0, 24)}» sta dove Instagram e TikTok mettono i loro pulsanti.`, "Spostalo verso il centro.");
  }
  return esito.sort((a, b) => (a.gravita === b.gravita ? a.fotogramma - b.fotogramma : a.gravita === "errore" ? -1 : 1));
}
