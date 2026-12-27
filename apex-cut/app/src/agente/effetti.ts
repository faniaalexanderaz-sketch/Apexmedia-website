import type { Clip, Progetto } from "../core/schema";
import { CULMINE, NOMI_EFFETTI, durataEffetto, effettoPerUso, type Effetto } from "../audio/effetti";
import { TRANSIZIONI } from "../scena/transizioni";
import type { Esegui } from "./musica";

/** Discreti: si devono sentire appena, sotto voce e musica. */
export const VOLUME_EFFETTI = 0.32;

const USO = new Map(TRANSIZIONI.map((t) => [t.id, t.uso]));

/** Le clip degli effetti messi in automatico sulle transizioni (traccia Effetti sonori, attaccate a una scena). */
export function effettiDelProgetto(doc: Progetto): Clip[] {
  const traccia = doc.tracce.find((t) => t.tipo === "effetti")?.id;
  return Object.values(doc.clip).filter((c) => c.traccia === traccia && c.segue !== null).sort((a, b) => a.inizio - b.inizio);
}

/** L'effetto che accompagna l'entrata di una scena, o null (taglio netto, transizione sconosciuta). */
export function effettoDi(entrata: string): Effetto | null {
  return effettoPerUso(USO.get(entrata) ?? "");
}

/** Gli effetti che ci devono essere: uno per ogni cambio di scena con una transizione, con il punto forte sul taglio. */
export function effettiAttesi(doc: Progetto): { scena: string; parola: string; tipo: Effetto; inizio: number; durata: number }[] {
  const fps = doc.impostazioni.fps;
  const scene = Object.values(doc.clip).filter((c) => c.tipo === "scena" && c.scena).sort((a, b) => a.inizio - b.inizio);
  const attesi: ReturnType<typeof effettiAttesi> = [];
  for (const [i, s] of scene.entries()) {
    // la prima scena non ha un cambio prima di se'; una scena staccata da quella prima nemmeno
    if (i === 0 || scene[i - 1]!.inizio + scene[i - 1]!.durata !== s.inizio) continue;
    const tipo = effettoDi(s.scena!.entrata);
    if (tipo) attesi.push({ scena: s.id, parola: s.scena!.parola.testo, tipo, inizio: Math.max(0, s.inizio - Math.round(CULMINE[tipo] * fps)), durata: Math.round(durataEffetto(tipo) * fps) });
  }
  return attesi;
}

/**
 * Tiene gli effetti in linea con il video: se l'interruttore del progetto e' acceso ce n'e' uno per ogni cambio di scena,
 * se e' spento non ce ne sono. Non fa niente quando sono gia' a posto. Torna true se ha cambiato qualcosa.
 * `file` da' il percorso del suono generato (lo scrive il motore dentro il progetto).
 */
export async function allineaEffetti(doc: () => Progetto, esegui: Esegui, file: (tipo: Effetto) => string): Promise<boolean> {
  const d = doc(), attuali = effettiDelProgetto(d);
  const attesi = d.impostazioni.effettiSonori ? effettiAttesi(d) : [];
  const uguali = attesi.length === attuali.length && attesi.every((a) => attuali.some((c) => c.segue === a.scena && c.inizio === a.inizio && c.nome === NOMI_EFFETTI[a.tipo]));
  if (uguali) return false;
  const traccia = d.tracce.find((t) => t.tipo === "effetti");
  if (!traccia) return false;
  const volume = attuali[0]?.volume ?? VOLUME_EFFETTI; // se l'ho gia' regolato a mano, resta quello
  for (const c of attuali) await esegui({ tipo: "rimuovi_clip", clip: c.id }, "Effetto sonoro tolto");
  for (const a of attesi) {
    const percorso = file(a.tipo);
    let media = Object.values(doc().media).find((m) => m.originale === percorso)?.id;
    media ??= (await esegui({ tipo: "aggiungi_media", media: { tipo: "audio", nome: `Effetto · ${NOMI_EFFETTI[a.tipo]}`, originale: percorso, proxy: null, durata: a.durata, larghezza: 0, altezza: 0, haAudio: true, maschera: null, licenza: "Generato da Apex Cut", ritmo: null, logo: false } }, `Suono «${NOMI_EFFETTI[a.tipo]}» pronto`)).creati[0]!;
    await esegui({ tipo: "aggiungi_clip", traccia: traccia.id, clip: "audio", inizio: a.inizio, durata: a.durata, nome: NOMI_EFFETTI[a.tipo], sorgente: { media, da: 0 }, volume, segue: a.scena }, `${NOMI_EFFETTI[a.tipo]} sul cambio verso «${a.parola}»`);
  }
  return true;
}
