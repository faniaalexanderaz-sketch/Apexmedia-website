import { eVoce, type Clip, type Progetto } from "../core/schema";
import type { Comando } from "../core/comandi";
import { stendiMusica, type Esegui } from "./musica";
import { tempoDiLettura } from "./qualita";

/** La voce parte un attimo dopo l'inizio della scena e la scena non finisce addosso all'ultima parola. */
export const ATTESA_VOCE = 0.2, CODA_VOCE = 0.35;

export interface VoceRegistrata { percorso: string; secondi: number }

const scene = (doc: Progetto): Clip[] => Object.values(doc.clip).filter((c) => c.tipo === "scena" && c.scena).sort((a, b) => a.inizio - b.inizio);

/** La clip di voce attaccata a una scena, se c'e'. */
export function voceDi(doc: Progetto, scena: string): Clip | null {
  return Object.values(doc.clip).find((c) => c.segue === scena && eVoce(doc, c)) ?? null;
}

/** Le frasi da leggere, una per scena, con la voce che hanno gia'. Il testo e' quello scritto nella scena: non si tocca. */
export function frasiDaLeggere(doc: Progetto): { scena: string; parola: string; frase: string; inizio: number; durata: number; voce: { clip: string; media: string; durata: number } | null }[] {
  return scene(doc).map((c) => {
    const v = voceDi(doc, c.id);
    return { scena: c.id, parola: c.scena!.parola.testo, frase: c.scena!.frase.trim() || c.scena!.parola.testo, inizio: c.inizio, durata: c.durata, voce: v?.sorgente ? { clip: v.id, media: v.sorgente.media, durata: v.durata } : null };
  });
}

/**
 * Mette la voce registrata su una scena: toglie quella di prima (il file resta in libreria e sul disco),
 * allunga la scena se la frase detta non ci sta, e rimette la musica sulla durata nuova.
 */
export async function mettiVoce(doc: () => Progetto, esegui: Esegui, scena: string, voce: VoceRegistrata): Promise<{ clip: string; allungata: boolean }> {
  const d = doc(), c = d.clip[scena];
  if (!c?.scena) throw new Error("Questa scena non c'è più.");
  const fps = d.impostazioni.fps, parola = c.scena.parola.testo;
  const traccia = d.tracce.find((t) => t.tipo === "voce");
  if (!traccia) throw new Error("Nel progetto manca la traccia della voce.");
  const durata = Math.max(1, Math.round(voce.secondi * fps));
  const attesa = Math.round(ATTESA_VOCE * fps), coda = Math.round(CODA_VOCE * fps), serve = attesa + durata + coda;
  // la scena era stata allungata su misura per la voce di prima? Allora si rimette su misura per quella nuova
  const prima = voceDi(d, scena);
  const suMisura = !!prima && c.durata === attesa + prima.durata + coda;
  for (const vecchia of Object.values(d.clip).filter((x) => x.segue === scena && eVoce(d, x))) await esegui({ tipo: "rimuovi_clip", clip: vecchia.id }, `Voce di prima tolta da «${parola}»`);
  const media = (await esegui({ tipo: "aggiungi_media", media: { tipo: "audio", nome: `Voce · ${parola}`, originale: voce.percorso, proxy: null, durata, larghezza: 0, altezza: 0, haAudio: true, maschera: null, licenza: "Registrata da me", ritmo: null, logo: false } }, `Voce registrata per «${parola}»`)).creati[0]!;
  const nuova = suMisura ? Math.max(serve, tempoDiLettura(c.scena.frase, fps)) : Math.max(serve, c.durata);
  const allungata = nuova > c.durata;
  if (nuova !== c.durata) {
    const comando: Comando = { tipo: "disponi_scene", scene: scene(doc()).map((s) => ({ clip: s.id, durata: s.id === scena ? nuova : s.durata })) };
    await esegui(comando, `Scena «${parola}» ${allungata ? "allungata" : "accorciata"}: la frase detta dura ${voce.secondi.toFixed(1).replace(".", ",")} s`);
    const tMusica = doc().tracce.find((t) => t.tipo === "musica")?.id;
    const fine = Math.max(1, ...Object.values(doc().clip).filter((x) => x.traccia !== tMusica).map((x) => x.inizio + x.durata));
    if (fine !== doc().impostazioni.durata) await esegui({ tipo: "imposta_progetto", modifiche: { durata: fine } }, "Durata del video aggiornata");
    await stendiMusica(doc, esegui);
  }
  const clip = (await esegui({ tipo: "aggiungi_clip", traccia: traccia.id, clip: "audio", inizio: doc().clip[scena]!.inizio + attesa, durata, nome: `Voce · ${parola}`, sorgente: { media, da: 0 }, segue: scena }, `Voce su «${parola}»`)).creati[0]!;
  return { clip, allungata };
}

/** Toglie la voce da una scena, o da tutte ("nessuna voce"). I file registrati restano. */
export async function togliVoce(doc: () => Progetto, esegui: Esegui, scena: string | null): Promise<number> {
  const via = Object.values(doc().clip).filter((c) => eVoce(doc(), c) && (scena === null || c.segue === scena));
  for (const c of via) await esegui({ tipo: "rimuovi_clip", clip: c.id }, "Voce tolta");
  return via.length;
}
