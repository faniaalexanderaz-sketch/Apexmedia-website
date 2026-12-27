// Musica nel progetto: mettere un brano, agganciare i tagli al ritmo, avvisi prima di esportare.
// Le stesse funzioni servono a me (tasto "Usa questo") e all'agente: passano tutte dai comandi del documento.
import type { Comando, Esito } from "../core/comandi";
import { eVoce, type Progetto } from "../core/schema";
import { tagliSulRitmo } from "../audio/ritmo";

/** Quello che serve sapere di un brano della libreria (vedi `motore/musica.ts`). */
export interface BranoInfo { id: string; titolo: string; genere: string; licenza: string; secondi: number; bpm: number; primo: number; ritmoSicuro: boolean }

export type Esegui = (comando: Comando, riga: string) => Promise<Esito> | Esito;

/** Volume di partenza della musica: sotto la voce, ma presente. */
export const VOLUME_MUSICA = 0.55;

const clipMusica = (doc: Progetto): Progetto["clip"][string][] => {
  const t = doc.tracce.find((x) => x.tipo === "musica");
  return t ? Object.values(doc.clip).filter((c) => c.traccia === t.id).sort((a, b) => a.inizio - b.inizio) : [];
};

/** Il brano che suona adesso nel progetto, se c'e'. */
export function musicaDelProgetto(doc: Progetto): { clip: string; media: string; titolo: string; volume: number; file: string; licenza: string | null } | null {
  const c = clipMusica(doc).find((x) => x.sorgente);
  const m = c?.sorgente ? doc.media[c.sorgente.media] : undefined;
  return c && m ? { clip: c.id, media: m.id, titolo: m.nome, volume: c.volume, file: m.originale, licenza: m.licenza } : null;
}

/** Mette il brano per tutta la durata del video (se e' piu' corto riparte), al posto della musica che c'era. */
export async function mettiMusica(doc: () => Progetto, esegui: Esegui, brano: BranoInfo, file: string, volume = VOLUME_MUSICA): Promise<{ clip: string[] }> {
  const traccia = doc().tracce.find((t) => t.tipo === "musica");
  if (!traccia) throw new Error("Il progetto non ha la traccia Musica.");
  const fps = doc().impostazioni.fps;
  for (const c of clipMusica(doc())) await esegui({ tipo: "rimuovi_clip", clip: c.id }, `Tolta la musica di prima`);
  let media = Object.values(doc().media).find((m) => m.originale === file)?.id;
  if (!media) {
    const esito = await esegui({
      tipo: "aggiungi_media",
      media: {
        tipo: "audio", nome: brano.titolo, originale: file, proxy: null, durata: Math.max(1, Math.floor(brano.secondi * fps)), larghezza: 0, altezza: 0, haAudio: true, maschera: null,
        licenza: brano.licenza.trim() || null, ritmo: brano.ritmoSicuro && brano.bpm >= 30 ? { bpm: brano.bpm, primo: Math.min(10, brano.primo) } : null, logo: false,
      },
    }, `Brano «${brano.titolo}» nel progetto`);
    media = esito.creati[0]!;
  }
  const lungo = doc().media[media]!.durata, fine = doc().impostazioni.durata;
  const clip: string[] = [];
  for (let inizio = 0; inizio < fine; inizio += lungo) {
    const esito = await esegui({ tipo: "aggiungi_clip", traccia: traccia.id, clip: "audio", inizio, durata: Math.min(lungo, fine - inizio), nome: brano.titolo, sorgente: { media, da: 0 }, volume, abbassa: true },
      inizio === 0 ? `Musica: «${brano.titolo}»` : `«${brano.titolo}» riparte`);
    clip.push(esito.creati[0]!);
  }
  return { clip };
}

/** Se la durata del video e' cambiata, la musica che c'e' torna a coprirlo tutto (stesso brano, stesso volume). */
export async function stendiMusica(doc: () => Progetto, esegui: Esegui): Promise<boolean> {
  const clip = clipMusica(doc()).filter((c) => c.sorgente);
  const prima = clip[0];
  if (!prima?.sorgente) return false;
  const media = doc().media[prima.sorgente.media];
  const fine = doc().impostazioni.durata;
  if (!media || clip.some((c) => c.bloccata)) return false;
  const coperto = clip.every((c, i) => c.inizio === (i ? clip[i - 1]!.inizio + clip[i - 1]!.durata : 0)) && clip.at(-1)!.inizio + clip.at(-1)!.durata === fine;
  if (coperto) return false;
  for (const c of clip) await esegui({ tipo: "rimuovi_clip", clip: c.id }, "Musica rimessa sulla durata nuova");
  for (let inizio = 0; inizio < fine; inizio += media.durata) {
    await esegui({ tipo: "aggiungi_clip", traccia: prima.traccia, clip: "audio", inizio, durata: Math.min(media.durata, fine - inizio), nome: prima.nome, sorgente: { media: media.id, da: 0 }, volume: prima.volume, abbassa: prima.abbassa }, `Musica fino a ${(fine / doc().impostazioni.fps).toFixed(1).replace(".", ",")} s`);
  }
  return true;
}

/** Fino a che fotogramma arriva la voce attaccata a una scena (0 se non ne ha). */
export function fineVoce(doc: Progetto, scena: string): number {
  return Math.max(0, ...Object.values(doc.clip).filter((c) => c.segue === scena && eVoce(doc, c)).map((c) => c.inizio + c.durata));
}

/**
 * Il comando che porta i tagli tra le scene sulla battuta piu' vicina, oppure il motivo per cui non si puo'.
 * La durata totale del video non cambia: l'ultima scena assorbe la differenza.
 */
export function comandoSulRitmo(doc: Progetto): { comando: Comando; spostati: number; bpm: number } | { motivo: string } {
  const c = clipMusica(doc).find((x) => x.sorgente);
  const m = c?.sorgente ? doc.media[c.sorgente.media] : undefined;
  if (!c || !m) return { motivo: "Nel progetto non c'è musica: prima scegli un brano." };
  if (!m.ritmo) return { motivo: `«${m.nome}» non ha un battito chiaro: i tagli restano dove sono.` };
  const tScene = doc.tracce.find((t) => t.tipo === "scene");
  const scene = Object.values(doc.clip).filter((x) => x.tipo === "scena" && x.traccia === tScene?.id).sort((a, b) => a.inizio - b.inizio);
  if (scene.length < 2) return { motivo: "Servono almeno due scene per avere un taglio." };
  if (scene.some((s) => s.bloccata)) return { motivo: "Una scena è bloccata: non sposto i tagli." };
  if (scene[0]!.inizio !== 0 || scene.some((s, i) => i > 0 && s.inizio !== scene[i - 1]!.inizio + scene[i - 1]!.durata)) return { motivo: "Le scene non sono in fila una dopo l'altra: rimettile in fila prima." };
  const fps = doc.impostazioni.fps, fine = scene.at(-1)!.inizio + scene.at(-1)!.durata;
  const tagli = scene.slice(1).map((s) => s.inizio);
  const nuovi = tagliSulRitmo(tagli, fine, fps, m.ritmo.bpm, (c.inizio - c.sorgente!.da) / fps + m.ritmo.primo);
  // un taglio non entra mai in una frase detta: se la battuta cade dentro la voce di quella scena, il taglio resta dov'era
  scene.slice(0, -1).forEach((s, i) => { if (nuovi[i]! < fineVoce(doc, s.id)) nuovi[i] = tagli[i]!; });
  const confini = [0, ...nuovi, fine];
  return {
    comando: { tipo: "disponi_scene", scene: scene.map((s, i) => ({ clip: s.id, durata: confini[i + 1]! - confini[i]! })) },
    spostati: nuovi.filter((t, i) => t !== tagli[i]).length, bpm: m.ritmo.bpm,
  };
}

export interface AvvisoEsportazione { tipo: "musica" | "logo"; nome: string; messaggio: string }

/**
 * Cose da sapere prima di esportare: brani senza licenza e loghi senza il motivo per cui si possono usare.
 * `licenzaDi` guarda nella libreria dell'app (la licenza puo' essere stata scritta dopo aver messo il brano).
 */
export function avvisiEsportazione(doc: Progetto, licenzaDi: (file: string) => string | null | undefined): AvvisoEsportazione[] {
  const avvisi: AvvisoEsportazione[] = [];
  const visti = new Set<string>();
  const haLicenza = (id: string): boolean => {
    const m = doc.media[id]!;
    const viva = licenzaDi(m.originale);
    return Boolean((viva === undefined ? m.licenza : viva)?.trim());
  };
  const tracce = new Map(doc.tracce.map((t) => [t.id, t]));
  for (const c of Object.values(doc.clip).sort((a, b) => a.inizio - b.inizio)) {
    const t = tracce.get(c.traccia);
    if (c.tipo === "audio" && t?.tipo === "musica" && !t.muta && c.sorgente && c.inizio < doc.impostazioni.durata && !visti.has(c.sorgente.media)) {
      visti.add(c.sorgente.media);
      if (!haLicenza(c.sorgente.media)) avvisi.push({ tipo: "musica", nome: doc.media[c.sorgente.media]!.nome, messaggio: `Il brano «${doc.media[c.sorgente.media]!.nome}» non ha la licenza scritta. Un brano senza diritti può far bloccare un'inserzione.` });
    }
    for (const e of c.scena?.elementi ?? []) {
      const m = e.media ? doc.media[e.media] : undefined;
      if (m?.logo && !visti.has(m.id)) {
        visti.add(m.id);
        if (!haLicenza(m.id)) avvisi.push({ tipo: "logo", nome: m.nome, messaggio: `Per il logo «${m.nome}» non è scritto perché possiamo usarlo (cliente, partner certificato, prodotto venduto).` });
      }
    }
    const m = c.sorgente ? doc.media[c.sorgente.media] : undefined;
    if (c.tipo === "immagine" && m?.logo && !visti.has(m.id)) {
      visti.add(m.id);
      if (!haLicenza(m.id)) avvisi.push({ tipo: "logo", nome: m.nome, messaggio: `Per il logo «${m.nome}» non è scritto perché possiamo usarlo (cliente, partner certificato, prodotto venduto).` });
    }
  }
  return avvisi;
}
