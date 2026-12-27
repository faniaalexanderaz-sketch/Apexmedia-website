// I comandi: l'unico modo di modificare il documento.
// Un clic mio e un'azione dell'agente passano di qui, nello stesso modo.
import { z } from "zod";
import { enablePatches, produceWithPatches, type Patch } from "immer";
import { ASPETTO_NEUTRO, AspettoClip, CON_ASPETTO, MATERIALI, Sottotitoli, Trascrizione, eVoce,
  Chiave, ColoriScena, ElementoScena, Forma, Impostazioni, Media, ParolaScena, ProprietaAnimabile, Scena, Testo, Trasformazione, TIPI_CLIP, TRAME,
  TRASFORMAZIONE_NEUTRA, problemiDelDocumento, type Clip, type Progetto,
} from "./schema";

enablePatches();

const fot = z.int().min(0);
const id = z.string().min(1).max(40);

/** Ogni comando ha un nome in italiano e parametri con schema rigoroso. */
export const Comando = z.discriminatedUnion("tipo", [
  z.object({ tipo: z.literal("aggiungi_media"), media: Media.omit({ id: true, trascrizione: true }) }),
  // il parlato: le parole dette, le correzioni a mano e i tagli che chiudono il buco
  z.object({ tipo: z.literal("imposta_trascrizione"), media: id, trascrizione: Trascrizione.nullable() }),
  z.object({ tipo: z.literal("correggi_parola"), media: id, indice: fot, testo: z.string().trim().min(1).max(80) }),
  z.object({ tipo: z.literal("togli_tratto"), da: fot, a: fot }),
  z.object({ tipo: z.literal("apri_spazio"), da: fot, durata: z.int().min(1).max(60 * 60 * 60) }),
  z.object({ tipo: z.literal("aggiorna_media"), media: id, modifiche: Media.pick({ proxy: true, maschera: true, licenza: true, nome: true, ritmo: true }).partial() }),
  z.object({ tipo: z.literal("rimuovi_media"), media: id }),
  /** Accende, cambia o spegne (null) i sottotitoli: si calcolano dalle parole trascritte del file indicato. */
  z.object({ tipo: z.literal("imposta_sottotitoli"), sottotitoli: Sottotitoli.nullable() }),
  z.object({
    tipo: z.literal("aggiungi_clip"), traccia: id, clip: z.enum(TIPI_CLIP), inizio: fot, durata: z.int().min(1),
    nome: z.string().max(120).optional(), sorgente: z.object({ media: id, da: fot }).optional(),
    testo: Testo.optional(), forma: Forma.optional(), scena: Scena.optional(), trasformazione: Trasformazione.partial().optional(),
    volume: z.number().min(0).max(2).optional(), abbassa: z.boolean().optional(), segue: id.optional(),
  }),
  z.object({ tipo: z.literal("rimuovi_clip"), clip: id }),
  z.object({ tipo: z.literal("sposta_clip"), clip: id, inizio: fot, traccia: id.optional() }),
  z.object({ tipo: z.literal("ridimensiona_clip"), clip: id, lato: z.enum(["inizio", "fine"]), fotogramma: fot }),
  z.object({ tipo: z.literal("taglia_clip"), clip: id, fotogramma: fot }),
  z.object({ tipo: z.literal("duplica_clip"), clip: id, inizio: fot }),
  z.object({ tipo: z.literal("imposta_trasformazione"), clip: id, trasformazione: Trasformazione.partial() }),
  /** Aspetto di un video, di una persona scontornata o di un'immagine. Solo i campi dati cambiano; null rimette tutto com'e' stato girato. */
  z.object({ tipo: z.literal("imposta_aspetto"), clip: id, aspetto: AspettoClip.partial().nullable() }),
  z.object({ tipo: z.literal("imposta_testo"), clip: id, testo: Testo.partial() }),
  z.object({ tipo: z.literal("imposta_forma"), clip: id, forma: Forma.partial() }),
  z.object({
    tipo: z.literal("imposta_scena"), clip: id,
    scena: Scena.omit({ elementi: true, colori: true, parola: true, modello: true }).partial().extend({
      // i campi con un valore predefinito vanno ridichiarati senza: altrimenti ogni modifica li riporterebbe al predefinito
      trama: z.enum(TRAME).optional(), colori: ColoriScena.partial().optional(), parola: ParolaScena.partial().extend({ conta: z.boolean().optional() }).optional(),
    }),
  }),
  /**
   * Cambia il vestito di una scena in un passo solo: set, colori, camera, entrata e oggetti di contorno.
   * Parola, frase, durata e gli elementi di contenuto (immagini, etichette, numeri, grafici, telefoni) non si toccano.
   */
  z.object({
    tipo: z.literal("vesti_scena"), clip: id,
    aspetto: Scena.pick({ ambiente: true, camera: true, energia: true, entrata: true, durataEntrata: true }).extend({
      trama: z.enum(TRAME), colori: ColoriScena, spessore: z.number().min(0).max(1), materiale: z.enum(MATERIALI), conta: z.boolean(),
    }),
    contorno: z.array(ElementoScena.omit({ id: true })).max(8),
    /** Elementi di contenuto che cambiano solo colore, per restare in tinta. */
    tinte: z.array(z.object({ elemento: id, colore: z.string().regex(/^#[0-9a-fA-F]{6}$/) })).max(12),
  }),
  z.object({ tipo: z.literal("aggiungi_elemento_scena"), clip: id, elemento: ElementoScena.omit({ id: true }) }),
  z.object({ tipo: z.literal("imposta_elemento_scena"), clip: id, elemento: id, modifiche: ElementoScena.omit({ id: true, tipo: true }).partial() }),
  z.object({ tipo: z.literal("rimuovi_elemento_scena"), clip: id, elemento: id }),
  /** Rimette in fila le scene, una attaccata all'altra, nell'ordine e con le durate date. Un passo solo. */
  z.object({ tipo: z.literal("disponi_scene"), scene: z.array(z.object({ clip: id, durata: z.int().min(1) })).min(1).max(80), da: fot.optional() }),
  z.object({ tipo: z.literal("imposta_volume"), clip: id, volume: z.number().min(0).max(2) }),
  z.object({ tipo: z.literal("imposta_abbassa"), clip: id, abbassa: z.boolean() }),
  z.object({ tipo: z.literal("rinomina_clip"), clip: id, nome: z.string().max(120) }),
  z.object({ tipo: z.literal("imposta_chiavi"), clip: id, proprieta: ProprietaAnimabile, chiavi: z.array(Chiave).max(200) }),
  z.object({ tipo: z.literal("blocca_clip"), clip: id, bloccata: z.boolean() }),
  z.object({ tipo: z.literal("imposta_traccia"), traccia: id, modifiche: z.object({ nome: z.string().min(1).max(40), bloccata: z.boolean(), muta: z.boolean(), nascosta: z.boolean() }).partial() }),
  z.object({ tipo: z.literal("imposta_progetto"), modifiche: Impostazioni.partial().extend({ nome: z.string().min(1).max(120).optional(), effettiSonori: z.boolean().optional() }) }), // senza il valore predefinito: cambiare la durata non deve spegnere gli effetti
  z.object({ tipo: z.literal("aggiungi_segnaposto"), t: fot, nome: z.string().max(80), colore: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional() }),
  z.object({ tipo: z.literal("rimuovi_segnaposto"), segnaposto: id }),
]);
export type Comando = z.infer<typeof Comando>;
export type TipoComando = Comando["tipo"];

export type Autore = "utente" | "agente";

export class ErroreComando extends Error {
  constructor(messaggio: string) { super(messaggio); this.name = "ErroreComando"; }
}

export interface Esito {
  doc: Progetto;
  avanti: Patch[];
  indietro: Patch[];
  /** Identificativi creati dal comando (clip, media, segnaposti). */
  creati: string[];
  /** Clip toccate: servono ai cursori del montaggio in diretta. */
  toccati: string[];
}

function nuovoId(doc: Progetto, prefisso: string): string {
  doc.contatore += 1;
  return `${prefisso}${doc.contatore}`;
}

function clipDi(doc: Progetto, clipId: string): Clip {
  const c = doc.clip[clipId];
  if (!c) throw new ErroreComando(`La clip ${clipId} non esiste.`);
  return c;
}

function tracciaDi(doc: Progetto, tracciaId: string) {
  const t = doc.tracce.find((x) => x.id === tracciaId);
  if (!t) throw new ErroreComando(`La traccia ${tracciaId} non esiste.`);
  return t;
}

/** Chi puo' modificare cosa: tracce bloccate per tutti, clip bloccate solo per l'agente. */
/** Le clip attaccate a una scena (la voce di quella frase) si spostano con lei. */
function portaDietro(doc: Progetto, scena: string, di: number): void {
  if (!di) return;
  for (const s of Object.values(doc.clip)) if (s.segue === scena) s.inizio = Math.max(0, s.inizio + di);
}

function verificaPermesso(doc: Progetto, clip: Clip, autore: Autore): void {
  if (tracciaDi(doc, clip.traccia).bloccata) throw new ErroreComando(`La traccia "${tracciaDi(doc, clip.traccia).nome}" è bloccata.`);
  if (autore === "agente" && clip.bloccata) throw new ErroreComando(`La clip "${clip.nome || clip.id}" è bloccata: l'agente non può modificarla.`);
}

function applica(doc: Progetto, cmd: Comando, autore: Autore, creati: string[], toccati: string[]): void {
  switch (cmd.tipo) {
    case "aggiungi_media": {
      const mid = nuovoId(doc, "m");
      doc.media[mid] = { id: mid, ...cmd.media, trascrizione: null };
      creati.push(mid);
      return;
    }
    case "imposta_trascrizione": {
      const m = doc.media[cmd.media];
      if (!m) throw new ErroreComando(`Il media ${cmd.media} non esiste.`);
      m.trascrizione = cmd.trascrizione;
      return;
    }
    case "correggi_parola": {
      // correggere come e' scritta una parola e' una scelta mia: l'agente non tocca le parole dette
      if (autore === "agente") throw new ErroreComando("Le parole della trascrizione le correggo io: l'agente non cambia le parole dette.");
      const parola = doc.media[cmd.media]?.trascrizione?.parole[cmd.indice];
      if (!parola) throw new ErroreComando("Questa parola non esiste nella trascrizione.");
      if (/\s/.test(cmd.testo.trim()) && cmd.testo.trim().split(/\s+/).length > 4) throw new ErroreComando("Una parola alla volta (al massimo un nome di poche parole, come «Apex Media»).");
      parola.t = cmd.testo.trim();
      return;
    }
    case "togli_tratto": {
      // Toglie un tratto di tempo dal video e chiude il buco: tutto quello che viene dopo arriva prima.
      // La musica resta dov'e' (non si spezza a ogni taglio del parlato).
      const { da, a } = cmd;
      if (a <= da) throw new ErroreComando("Il tratto da togliere deve durare almeno un fotogramma.");
      const n = a - da;
      const ferme = new Set(doc.tracce.filter((t) => t.tipo === "musica").map((t) => t.id));
      for (const c of Object.values(doc.clip)) {
        if (ferme.has(c.traccia)) continue;
        const fine = c.inizio + c.durata;
        if (fine <= da) continue;
        verificaPermesso(doc, c, autore);
        toccati.push(c.id);
        const delFile = !!c.sorgente && doc.media[c.sorgente.media]?.tipo !== "immagine";
        if (c.inizio >= a) { c.inizio -= n; continue; }
        if (c.inizio >= da && fine <= a) { delete doc.clip[c.id]; continue; }
        if (c.inizio < da && fine > a) {
          if (!delFile) {
            // testi, forme, scene: si accorciano e basta; i fotogrammi chiave dopo il taglio arrivano prima
            const x = da - c.inizio, y = a - c.inizio;
            for (const prop of Object.keys(c.chiavi) as ProprietaAnimabile[]) c.chiavi[prop] = (c.chiavi[prop] ?? []).filter((k) => k.t <= x || k.t >= y).map((k) => (k.t >= y ? { ...k, t: k.t - n } : k));
            c.durata -= n;
            continue;
          }
          // video e audio: restano due pezzi, quello prima e quello dopo il taglio
          const taglio = a - c.inizio;
          const cid = nuovoId(doc, "c");
          const seconda: Clip = JSON.parse(JSON.stringify(c));
          seconda.id = cid; seconda.inizio = da; seconda.durata = fine - a; seconda.sorgente!.da += taglio;
          for (const prop of Object.keys(c.chiavi) as ProprietaAnimabile[]) {
            const chiavi = c.chiavi[prop] ?? [];
            seconda.chiavi[prop] = chiavi.filter((k) => k.t >= taglio).map((k) => ({ ...k, t: k.t - taglio }));
            c.chiavi[prop] = chiavi.filter((k) => k.t <= da - c.inizio);
          }
          c.durata = da - c.inizio;
          doc.clip[cid] = seconda;
          creati.push(cid); toccati.push(cid);
          continue;
        }
        if (c.inizio < da) { // finiva dentro il tratto
          c.durata = da - c.inizio;
          for (const prop of Object.keys(c.chiavi) as ProprietaAnimabile[]) c.chiavi[prop] = (c.chiavi[prop] ?? []).filter((k) => k.t <= c.durata);
          continue;
        }
        // cominciava dentro il tratto: perde la testa
        const taglio = a - c.inizio;
        if (delFile) c.sorgente!.da += taglio;
        for (const prop of Object.keys(c.chiavi) as ProprietaAnimabile[]) c.chiavi[prop] = (c.chiavi[prop] ?? []).filter((k) => k.t >= taglio).map((k) => ({ ...k, t: k.t - taglio }));
        c.durata = fine - a; c.inizio = da;
      }
      // niente resta attaccato a una scena che non c'e' piu'
      for (const s of Object.values(doc.clip)) if (s.segue && !doc.clip[s.segue]) { delete doc.clip[s.id]; toccati.push(s.id); }
      for (const s of doc.segnaposti) s.t = s.t >= a ? s.t - n : Math.min(s.t, da);
      const d = doc.impostazioni.durata;
      doc.impostazioni.durata = Math.max(1, d - Math.max(0, Math.min(a, d) - Math.min(da, d)));
      return;
    }
    case "apri_spazio": {
      // Il contrario: apre un buco e sposta in la' tutto quello che viene dopo (per rimettere un pezzo tolto).
      const ferme = new Set(doc.tracce.filter((t) => t.tipo === "musica").map((t) => t.id));
      for (const c of Object.values(doc.clip)) {
        if (ferme.has(c.traccia) || c.inizio < cmd.da) continue;
        verificaPermesso(doc, c, autore);
        c.inizio += cmd.durata; toccati.push(c.id);
      }
      for (const s of doc.segnaposti) if (s.t >= cmd.da) s.t += cmd.durata;
      if (cmd.da <= doc.impostazioni.durata) doc.impostazioni.durata += cmd.durata;
      return;
    }
    case "aggiorna_media": {
      const m = doc.media[cmd.media];
      if (!m) throw new ErroreComando(`Il media ${cmd.media} non esiste.`);
      Object.assign(m, cmd.modifiche);
      return;
    }
    case "rimuovi_media": {
      if (!doc.media[cmd.media]) throw new ErroreComando(`Il media ${cmd.media} non esiste.`);
      const usato = Object.values(doc.clip).find((c) => c.sorgente?.media === cmd.media || c.scena?.elementi.some((e) => e.media === cmd.media));
      if (usato) throw new ErroreComando("Questo file è usato nella timeline: togli prima le sue clip.");
      delete doc.media[cmd.media];
      if (doc.sottotitoli?.media === cmd.media) doc.sottotitoli = null;
      return;
    }
    case "imposta_sottotitoli": {
      const s = cmd.sottotitoli;
      if (s) {
        const m = doc.media[s.media];
        if (!m) throw new ErroreComando(`Il media ${s.media} non esiste.`);
        if (!m.trascrizione) throw new ErroreComando("Questo file non è ancora trascritto: i sottotitoli nascono dalla trascrizione.");
      }
      doc.sottotitoli = s;
      return;
    }
    case "aggiungi_clip": {
      const tr = tracciaDi(doc, cmd.traccia);
      if (tr.bloccata) throw new ErroreComando(`La traccia "${tr.nome}" è bloccata.`);
      const cid = nuovoId(doc, "c");
      doc.clip[cid] = {
        id: cid, traccia: cmd.traccia, tipo: cmd.clip, nome: cmd.nome ?? "", inizio: cmd.inizio, durata: cmd.durata,
        sorgente: cmd.sorgente ?? null,
        trasformazione: { ...TRASFORMAZIONE_NEUTRA, ...cmd.trasformazione },
        volume: cmd.volume ?? 1, abbassa: cmd.abbassa ?? false, segue: cmd.segue ?? null, testo: cmd.testo ?? null, forma: cmd.forma ?? null, scena: cmd.scena ?? null, aspetto: null, chiavi: {}, bloccata: false,
      };
      creati.push(cid); toccati.push(cid);
      return;
    }
    case "rimuovi_clip": {
      verificaPermesso(doc, clipDi(doc, cmd.clip), autore);
      delete doc.clip[cmd.clip];
      toccati.push(cmd.clip);
      // la voce registrata per quella scena non resta orfana
      for (const s of Object.values(doc.clip)) if (s.segue === cmd.clip) { delete doc.clip[s.id]; toccati.push(s.id); }
      return;
    }
    case "sposta_clip": {
      const c = clipDi(doc, cmd.clip);
      verificaPermesso(doc, c, autore);
      if (cmd.traccia && cmd.traccia !== c.traccia) {
        const nuova = tracciaDi(doc, cmd.traccia);
        if (nuova.bloccata) throw new ErroreComando(`La traccia "${nuova.nome}" è bloccata.`);
        c.traccia = cmd.traccia;
      }
      portaDietro(doc, c.id, cmd.inizio - c.inizio);
      c.inizio = cmd.inizio;
      toccati.push(c.id);
      return;
    }
    case "ridimensiona_clip": {
      const c = clipDi(doc, cmd.clip);
      verificaPermesso(doc, c, autore);
      const fine = c.inizio + c.durata;
      if (cmd.lato === "fine") {
        if (cmd.fotogramma <= c.inizio) throw new ErroreComando("La clip deve durare almeno un fotogramma.");
        c.durata = cmd.fotogramma - c.inizio;
      } else {
        if (cmd.fotogramma >= fine) throw new ErroreComando("La clip deve durare almeno un fotogramma.");
        const delta = cmd.fotogramma - c.inizio;
        if (c.sorgente && doc.media[c.sorgente.media]?.tipo !== "immagine") {
          if (c.sorgente.da + delta < 0) throw new ErroreComando("Non c'è altro materiale prima di questo punto nel file sorgente.");
          c.sorgente.da += delta;
        }
        c.inizio = cmd.fotogramma;
        c.durata = fine - cmd.fotogramma;
        // i fotogrammi chiave restano agganciati allo stesso istante del video
        for (const chiavi of Object.values(c.chiavi)) {
          if (!chiavi) continue;
          const tenute = chiavi.map((k) => ({ ...k, t: k.t - delta })).filter((k) => k.t >= 0);
          chiavi.splice(0, chiavi.length, ...tenute);
        }
      }
      for (const [prop, chiavi] of Object.entries(c.chiavi)) {
        if (chiavi) c.chiavi[prop as ProprietaAnimabile] = chiavi.filter((k) => k.t <= c.durata);
      }
      toccati.push(c.id);
      return;
    }
    case "taglia_clip": {
      const c = clipDi(doc, cmd.clip);
      verificaPermesso(doc, c, autore);
      const taglio = cmd.fotogramma - c.inizio;
      if (taglio <= 0 || taglio >= c.durata) throw new ErroreComando("Il taglio deve cadere dentro la clip.");
      const cid = nuovoId(doc, "c");
      const seconda: Clip = JSON.parse(JSON.stringify(c));
      seconda.id = cid;
      seconda.inizio = cmd.fotogramma;
      seconda.durata = c.durata - taglio;
      if (seconda.sorgente && doc.media[seconda.sorgente.media]?.tipo !== "immagine") seconda.sorgente.da += taglio;
      for (const prop of Object.keys(c.chiavi) as ProprietaAnimabile[]) {
        const chiavi = c.chiavi[prop] ?? [];
        seconda.chiavi[prop] = chiavi.filter((k) => k.t >= taglio).map((k) => ({ ...k, t: k.t - taglio }));
        c.chiavi[prop] = chiavi.filter((k) => k.t <= taglio);
      }
      c.durata = taglio;
      doc.clip[cid] = seconda;
      creati.push(cid); toccati.push(c.id, cid);
      return;
    }
    case "duplica_clip": {
      const c = clipDi(doc, cmd.clip);
      if (tracciaDi(doc, c.traccia).bloccata) throw new ErroreComando(`La traccia "${tracciaDi(doc, c.traccia).nome}" è bloccata.`);
      const cid = nuovoId(doc, "c");
      const copia: Clip = JSON.parse(JSON.stringify(c));
      copia.id = cid; copia.inizio = cmd.inizio; copia.bloccata = false;
      doc.clip[cid] = copia;
      creati.push(cid); toccati.push(cid);
      return;
    }
    case "imposta_trasformazione": {
      const c = clipDi(doc, cmd.clip);
      verificaPermesso(doc, c, autore);
      Object.assign(c.trasformazione, cmd.trasformazione);
      toccati.push(c.id);
      return;
    }
    case "imposta_aspetto": {
      const c = clipDi(doc, cmd.clip);
      verificaPermesso(doc, c, autore);
      if (!CON_ASPETTO.has(c.tipo)) throw new ErroreComando("L'aspetto si cambia solo a video, persone scontornate e immagini.");
      const nuovo = cmd.aspetto === null ? null : { ...(c.aspetto ?? ASPETTO_NEUTRO), ...cmd.aspetto };
      if (nuovo && c.tipo !== "persona" && nuovo.cerchio) throw new ErroreComando("Il cerchio va dietro una persona scontornata.");
      // tutto ai valori neutri = nessun aspetto: il progetto resta pulito
      c.aspetto = nuovo && JSON.stringify(nuovo) !== JSON.stringify(ASPETTO_NEUTRO) ? nuovo : null;
      toccati.push(c.id);
      return;
    }
    case "imposta_testo": {
      const c = clipDi(doc, cmd.clip);
      verificaPermesso(doc, c, autore);
      if (!c.testo) throw new ErroreComando("Questa clip non è un testo.");
      Object.assign(c.testo, cmd.testo);
      toccati.push(c.id);
      return;
    }
    case "imposta_forma": {
      const c = clipDi(doc, cmd.clip);
      verificaPermesso(doc, c, autore);
      if (!c.forma) throw new ErroreComando("Questa clip non è una forma.");
      Object.assign(c.forma, cmd.forma);
      toccati.push(c.id);
      return;
    }
    case "imposta_scena": {
      const c = clipDi(doc, cmd.clip);
      verificaPermesso(doc, c, autore);
      if (!c.scena) throw new ErroreComando("Questa clip non è una scena.");
      const { colori, parola, ...resto } = cmd.scena;
      Object.assign(c.scena, resto);
      if (colori) Object.assign(c.scena.colori, colori);
      if (parola) Object.assign(c.scena.parola, parola);
      toccati.push(c.id);
      return;
    }
    case "vesti_scena": {
      const c = clipDi(doc, cmd.clip);
      verificaPermesso(doc, c, autore);
      if (!c.scena) throw new ErroreComando("Questa clip non è una scena.");
      if (cmd.contorno.some((e) => e.tipo !== "solido" || !e.solido)) throw new ErroreComando("Il contorno di una scena è fatto solo di oggetti con una forma.");
      const { colori, spessore, materiale, conta, ...resto } = cmd.aspetto;
      Object.assign(c.scena, resto);
      c.scena.colori = { ...colori };
      Object.assign(c.scena.parola, { spessore, materiale, conta });
      const contenuto = c.scena.elementi.filter((e) => e.tipo !== "solido");
      for (const t of cmd.tinte) { const e = contenuto.find((x) => x.id === t.elemento); if (e) e.colore = t.colore; }
      c.scena.elementi = contenuto;
      for (const e of cmd.contorno.slice(0, Math.max(0, 12 - contenuto.length))) {
        let eid = nuovoId(doc, "e");
        while (c.scena.elementi.some((x) => x.id === eid)) eid = nuovoId(doc, "e");
        c.scena.elementi.push({ id: eid, ...e });
        creati.push(eid);
      }
      toccati.push(c.id);
      return;
    }
    case "aggiungi_elemento_scena": {
      const c = clipDi(doc, cmd.clip);
      verificaPermesso(doc, c, autore);
      if (!c.scena) throw new ErroreComando("Questa clip non è una scena.");
      if (c.scena.elementi.length >= 12) throw new ErroreComando("Una scena tiene al massimo 12 elementi: oltre diventa confusa.");
      let eid = nuovoId(doc, "e");
      while (c.scena.elementi.some((x) => x.id === eid)) eid = nuovoId(doc, "e");
      c.scena.elementi.push({ id: eid, ...cmd.elemento });
      creati.push(eid); toccati.push(c.id);
      return;
    }
    case "imposta_elemento_scena": {
      const c = clipDi(doc, cmd.clip);
      verificaPermesso(doc, c, autore);
      const e = c.scena?.elementi.find((x) => x.id === cmd.elemento);
      if (!e) throw new ErroreComando(`L'elemento ${cmd.elemento} non esiste in questa scena.`);
      Object.assign(e, cmd.modifiche);
      toccati.push(c.id);
      return;
    }
    case "rimuovi_elemento_scena": {
      const c = clipDi(doc, cmd.clip);
      verificaPermesso(doc, c, autore);
      const i = c.scena ? c.scena.elementi.findIndex((x) => x.id === cmd.elemento) : -1;
      if (i < 0) throw new ErroreComando(`L'elemento ${cmd.elemento} non esiste in questa scena.`);
      c.scena!.elementi.splice(i, 1);
      toccati.push(c.id);
      return;
    }
    case "disponi_scene": {
      const visti = new Set<string>();
      let t = cmd.da ?? 0;
      for (const voce of cmd.scene) {
        const c = clipDi(doc, voce.clip);
        verificaPermesso(doc, c, autore);
        if (!c.scena) throw new ErroreComando(`La clip ${voce.clip} non è una scena.`);
        if (visti.has(c.id)) throw new ErroreComando(`La scena ${voce.clip} compare due volte.`);
        visti.add(c.id);
        portaDietro(doc, c.id, t - c.inizio);
        c.inizio = t; c.durata = voce.durata;
        t += voce.durata;
        toccati.push(c.id);
      }
      return;
    }
    case "imposta_abbassa": {
      const c = clipDi(doc, cmd.clip);
      verificaPermesso(doc, c, autore);
      if (c.tipo !== "audio") throw new ErroreComando("Solo una clip audio puo' abbassarsi sul parlato.");
      c.abbassa = cmd.abbassa;
      toccati.push(c.id);
      return;
    }
    case "imposta_volume": {
      const c = clipDi(doc, cmd.clip);
      verificaPermesso(doc, c, autore);
      c.volume = cmd.volume;
      toccati.push(c.id);
      return;
    }
    case "rinomina_clip": {
      const c = clipDi(doc, cmd.clip);
      verificaPermesso(doc, c, autore);
      c.nome = cmd.nome;
      toccati.push(c.id);
      return;
    }
    case "imposta_chiavi": {
      const c = clipDi(doc, cmd.clip);
      verificaPermesso(doc, c, autore);
      if (cmd.chiavi.length === 0) delete c.chiavi[cmd.proprieta];
      else c.chiavi[cmd.proprieta] = [...cmd.chiavi].sort((a, b) => a.t - b.t);
      toccati.push(c.id);
      return;
    }
    case "blocca_clip": {
      if (autore === "agente") throw new ErroreComando("Solo tu puoi bloccare o sbloccare una clip.");
      clipDi(doc, cmd.clip).bloccata = cmd.bloccata;
      return;
    }
    case "imposta_traccia": {
      const t = tracciaDi(doc, cmd.traccia);
      if (autore === "agente" && cmd.modifiche.bloccata !== undefined) throw new ErroreComando("Solo tu puoi bloccare o sbloccare una traccia.");
      Object.assign(t, cmd.modifiche);
      return;
    }
    case "imposta_progetto": {
      const { nome, ...imp } = cmd.modifiche;
      if (nome !== undefined) doc.nome = nome;
      Object.assign(doc.impostazioni, imp);
      return;
    }
    case "aggiungi_segnaposto": {
      const sid = nuovoId(doc, "s");
      doc.segnaposti.push({ id: sid, t: cmd.t, nome: cmd.nome, colore: cmd.colore ?? "#5B2EFF" });
      doc.segnaposti.sort((a, b) => a.t - b.t);
      creati.push(sid);
      return;
    }
    case "rimuovi_segnaposto": {
      const i = doc.segnaposti.findIndex((s) => s.id === cmd.segnaposto);
      if (i < 0) throw new ErroreComando(`Il segnaposto ${cmd.segnaposto} non esiste.`);
      doc.segnaposti.splice(i, 1);
      return;
    }
  }
}

/**
 * Valida ed esegue un comando. Non modifica mai il documento ricevuto:
 * restituisce quello nuovo, piu' le istruzioni per annullare e ripetere.
 * Se il comando o il risultato non sono validi lancia ErroreComando e non cambia nulla.
 */
/** Le voci registrate che escono dalla loro scena (la scena finisce prima dell'ultima parola, o comincia dopo la prima). */
function vociFuori(doc: Progetto): Set<string> {
  const fuori = new Set<string>();
  for (const v of Object.values(doc.clip)) {
    const s = eVoce(doc, v) ? doc.clip[v.segue!] : undefined;
    if (s && (v.inizio < s.inizio || v.inizio + v.durata > s.inizio + s.durata)) fuori.add(v.id);
  }
  return fuori;
}

/**
 * L'agente non cambia mai le parole dette: non tocca le voci registrate (solo il volume)
 * e non puo' accorciare o spostare una scena lasciando fuori un pezzo della sua voce.
 */
function proteggiLaVoce(prima: Progetto, dopo: Progetto): void {
  for (const v of Object.values(prima.clip)) {
    if (!v.segue || !eVoce(prima, v)) continue;
    const n = dopo.clip[v.id];
    if (!n) { if (dopo.clip[v.segue]) throw new ErroreComando("È una voce registrata: l'agente non la toglie. La toglie o la rifà chi l'ha registrata, dal pannello Voce."); continue; }
    if (n.durata !== v.durata || n.sorgente?.da !== v.sorgente?.da || n.sorgente?.media !== v.sorgente?.media || n.segue !== v.segue || n.traccia !== v.traccia)
      throw new ErroreComando("È una voce registrata: l'agente non la taglia e non la sposta. Le parole dette non si cambiano.");
    const sp = prima.clip[v.segue], sd = dopo.clip[v.segue];
    if (sp && sd && n.inizio - sd.inizio !== v.inizio - sp.inizio) throw new ErroreComando("È una voce registrata: l'agente non la sposta dentro la sua scena.");
  }
  const gia = vociFuori(prima);
  for (const id of vociFuori(dopo)) {
    if (gia.has(id)) continue;
    const s = dopo.clip[dopo.clip[id]!.segue!]!;
    throw new ErroreComando(`Così la scena «${s.scena?.parola.testo ?? s.id}» lascerebbe fuori un pezzo della sua voce registrata: le parole dette non si tagliano. Tienila lunga almeno ${((dopo.clip[id]!.inizio + dopo.clip[id]!.durata - s.inizio) / dopo.impostazioni.fps).toFixed(1)} s.`);
  }
}

export function esegui(doc: Progetto, comando: unknown, autore: Autore = "utente"): Esito {
  const letto = Comando.safeParse(comando);
  if (!letto.success) {
    const primo = letto.error.issues[0];
    throw new ErroreComando(`Comando non valido${primo ? ` (${primo.path.join(".")}: ${primo.message})` : ""}.`);
  }
  const creati: string[] = [];
  const toccati: string[] = [];
  const [nuovo, avanti, indietro] = produceWithPatches(doc, (bozza) => {
    applica(bozza as Progetto, letto.data, autore, creati, toccati);
  });
  const problemi = problemiDelDocumento(nuovo);
  if (problemi.length > 0) throw new ErroreComando(problemi[0]!);
  if (autore === "agente") proteggiLaVoce(doc, nuovo);
  return { doc: nuovo, avanti, indietro, creati, toccati };
}
