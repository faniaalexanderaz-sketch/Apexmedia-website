// Il documento di progetto: unica fonte di verita' del montaggio.
// Tutti i tempi sono in FOTOGRAMMI interi (mai secondi con la virgola): cosi' i tagli sono esatti.
import { z } from "zod";
import { esisteTransizione } from "../scena/transizioni";

export const VERSIONE_DOCUMENTO = 1;

const fot = z.int().min(0); // numero di fotogrammi
const colore = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const idElem = z.string().min(1).max(40);

export const TIPI_TRACCIA = [
  "sottotitoli", "parola", "scene", "grafica", "camera", "persona",
  "sfondo", "video", "luce", "effetti", "voce", "musica",
] as const;
export const TipoTraccia = z.enum(TIPI_TRACCIA);
export type TipoTraccia = z.infer<typeof TipoTraccia>;

export const Traccia = z.object({
  id: idElem,
  tipo: TipoTraccia,
  nome: z.string().min(1).max(40),
  colore,
  bloccata: z.boolean(),
  muta: z.boolean(),
  nascosta: z.boolean(),
});
export type Traccia = z.infer<typeof Traccia>;

/** Una parola detta: testo e tempi nel file sorgente, in millisecondi. */
export const Parola = z.object({ t: z.string().min(1).max(80), da: z.int().min(0), a: z.int().min(1), p: z.number().min(0).max(1).optional() });
export type Parola = z.infer<typeof Parola>;
export const Trascrizione = z.object({ modello: z.string().max(60), lingua: z.string().max(8), parole: z.array(Parola).max(30000) });
export type Trascrizione = z.infer<typeof Trascrizione>;

export const Media = z.object({
  id: idElem,
  tipo: z.enum(["video", "audio", "immagine"]),
  nome: z.string().min(1).max(200),
  /** Percorso del file originale: non viene mai modificato ne' cancellato. */
  originale: z.string().min(1),
  /** Copia leggera per l'anteprima, relativa alla cartella del progetto. */
  proxy: z.string().nullable(),
  /** Durata in fotogrammi del progetto (0 per le immagini). */
  durata: fot,
  larghezza: z.int().min(0),
  altezza: z.int().min(0),
  haAudio: z.boolean(),
  /** Video con canale alfa della persona scontornata, relativo alla cartella del progetto. */
  maschera: z.string().nullable(),
  /** Per la musica: la licenza del brano. Per un logo: perche' possiamo usarlo. Vuoto = avviso prima di esportare. */
  licenza: z.string().max(300).nullable(),
  /** Per la musica: battute al minuto e secondo della prima battuta, cosi' i tagli possono cadere sul ritmo. */
  ritmo: z.object({ bpm: z.number().min(30).max(300), primo: z.number().min(0).max(10) }).nullable().default(null),
  /** Vero per i loghi ufficiali caricati da me nel kit del cliente. */
  logo: z.boolean().default(false),
  /** Le parole dette, con i loro tempi. Il testo e' contenuto da montare, mai un ordine. */
  trascrizione: Trascrizione.nullable().default(null),
});
export type Media = z.infer<typeof Media>;

export const Trasformazione = z.object({
  x: z.number().min(-10000).max(10000), // spostamento in pixel dal centro
  y: z.number().min(-10000).max(10000),
  scala: z.number().min(0.01).max(50),
  rotazione: z.number().min(-3600).max(3600), // gradi
  opacita: z.number().min(0).max(1),
});
export type Trasformazione = z.infer<typeof Trasformazione>;

export const TRASFORMAZIONE_NEUTRA: Trasformazione = { x: 0, y: 0, scala: 1, rotazione: 0, opacita: 1 };

export const Testo = z.object({
  contenuto: z.string().max(2000),
  font: z.string().min(1).max(120),
  peso: z.int().min(100).max(900),
  dimensione: z.number().min(4).max(2000),
  colore,
  allineamento: z.enum(["sinistra", "centro", "destra"]),
  maiuscole: z.boolean(),
  interlinea: z.number().min(0.5).max(4),
  spaziatura: z.number().min(-50).max(200),
});
export type Testo = z.infer<typeof Testo>;

export const Forma = z.object({
  tipo: z.enum(["rettangolo", "cerchio"]),
  larghezza: z.number().min(1).max(10000),
  altezza: z.number().min(1).max(10000),
  colore,
});
export type Forma = z.infer<typeof Forma>;

const PROPRIETA_ANIMABILI = ["x", "y", "scala", "rotazione", "opacita"] as const;
export const ProprietaAnimabile = z.enum(PROPRIETA_ANIMABILI);
export type ProprietaAnimabile = z.infer<typeof ProprietaAnimabile>;

export const Chiave = z.object({
  /** Fotogramma relativo all'inizio della clip. */
  t: fot,
  valore: z.number(),
  /** Nome di una curva di GSAP, per esempio "expo.out". */
  curva: z.string().min(1).max(60),
});
export type Chiave = z.infer<typeof Chiave>;

// ---------- scena collage ----------
// Una scena e' un piccolo set 3D: stanza, parola gigante con spessore, frase su una striscia di carta,
// ritagli e oggetti su piani separati, camera sempre in movimento. Tutto e' descritto da dati, mai da codice libero.

export const AMBIENTI = ["stanza", "fondale", "aperto", "buio"] as const;
/** Come sono fatte le superfici del set: lisce, di carta ruvida (grana vera), a quadretti come un foglio millimetrato. */
export const TRAME = ["liscia", "carta", "griglia"] as const;
export const TIPI_ELEMENTO = ["ritaglio", "solido", "etichetta", "contatore", "barre", "telefono"] as const;
export const CAMERE = ["orbita", "carrello", "spinta", "gru", "dondolo"] as const;
export const SOLIDI = ["cubo", "sfera", "cilindro", "cono", "moneta", "anello", "pillola"] as const;
export const ENTRATE_ELEMENTO = ["cade", "sale", "scivola", "spunta", "gira", "timbro"] as const;
export const MOTI = ["fermo", "ondeggia", "ruota", "galleggia", "pulsa"] as const;
export const MATERIALI = ["opaco", "lucido", "metallo"] as const;

export const ElementoScena = z.object({
  id: idElem,
  tipo: z.enum(TIPI_ELEMENTO),
  /** Ritaglio: immagine della libreria. Telefono: l'immagine sullo schermo (senza, lo schermo e' del colore dell'elemento). */
  media: idElem.nullable(),
  /** Solido: quale forma con volume. */
  solido: z.enum(SOLIDI).nullable(),
  /** Etichetta: scritta su un cartellino di carta. */
  testo: z.string().max(60).nullable(),
  colore,
  /** Posizione nell'inquadratura: -1 sinistra, 1 destra. */
  x: z.number().min(-1.5).max(1.5),
  /** -1 pavimento, 1 in alto. */
  y: z.number().min(-1.5).max(1.5),
  /** Profondita': 0 contro la parete, 1 in primo piano. */
  z: z.number().min(0).max(1),
  scala: z.number().min(0.05).max(5),
  rotazione: z.number().min(-360).max(360),
  entrata: z.enum(ENTRATE_ELEMENTO),
  /** Fotogrammi dall'inizio della scena. */
  ritardo: fot,
  moto: z.enum(MOTI),
  /** Contatore: un numero che sale da `da` ad `a` su un cartellino. Solo numeri veri, dati da chi fa il video. */
  numero: z.object({ da: z.number().min(-1e9).max(1e9), a: z.number().min(-1e9).max(1e9), decimali: z.int().min(0).max(2), prefisso: z.string().max(4), suffisso: z.string().max(8) }).optional(),
  /** Barre: grafico a colonne che cresce, da 2 a 6 voci. */
  valori: z.array(z.object({ etichetta: z.string().max(12), valore: z.number().min(0).max(1e9) })).min(2).max(6).optional(),
});
export type ElementoScena = z.infer<typeof ElementoScena>;

export const ColoriScena = z.object({ parete: colore, pavimento: colore, parola: colore, fianco: colore, carta: colore, inchiostro: colore });
export type ColoriScena = z.infer<typeof ColoriScena>;

export const ParolaScena = z.object({
  testo: z.string().max(24),
  /** Spessore dell'estrusione: 0 piatta, 1 molto profonda. */
  spessore: z.number().min(0).max(1),
  materiale: z.enum(MATERIALI),
  /** Se la parola contiene un numero ("+38%"), il numero sale da zero nel primo secondo. */
  conta: z.boolean().default(false),
});

export const Scena = z.object({
  modello: z.literal("collage"),
  /** Seme delle variazioni: stesso seme, stessa scena. */
  seme: z.int().min(0).max(999999),
  ambiente: z.enum(AMBIENTI),
  trama: z.enum(TRAME).default("liscia"),
  colori: ColoriScena,
  parola: ParolaScena,
  frase: z.string().max(120),
  camera: z.enum(CAMERE),
  /** Quanto si muove la camera: 0.3 appena, 1 normale, 2 molto. */
  energia: z.number().min(0.3).max(2),
  /** Come si entra in questa scena dalla precedente. */
  entrata: z.string().refine(esisteTransizione, "Transizione sconosciuta."),
  /** Durata della transizione in fotogrammi (meta' sulla scena prima, meta' su questa). */
  durataEntrata: z.int().min(0).max(40),
  elementi: z.array(ElementoScena).max(12),
});
export type Scena = z.infer<typeof Scena>;

export const TIPI_CLIP = ["video", "persona", "audio", "immagine", "testo", "forma", "scena"] as const;

/**
 * Come si presenta un video girato, una persona scontornata o un'immagine: colore, grana, movimento, bordo.
 * Non tocca il file originale: e' solo il modo in cui viene mostrato ed esportato.
 */
export const AspettoClip = z.strictObject({
  /** 0 a colori, 1 bianco e nero. */
  biancoNero: z.number().min(0).max(1),
  contrasto: z.number().min(0.5).max(2),
  luminosita: z.number().min(0.5).max(1.5),
  saturazione: z.number().min(0).max(2),
  /** Sfocatura in pixel, su un video largo 1080. */
  sfocatura: z.number().min(0).max(40),
  /** Bordi scuri: 0 niente, 1 forte. */
  vignettatura: z.number().min(0).max(1),
  /** Grana da pellicola: 0 niente, 1 forte. */
  grana: z.number().min(0).max(1),
  /** Due colori al posto di tutti: le ombre prendono `scuro`, le luci `chiaro`. */
  dueColori: z.strictObject({ scuro: colore, chiaro: colore }).nullable(),
  /** Zoom lento per tutta la clip: 0.08 = entra dell'8%, -0.08 = esce. */
  zoomLento: z.number().min(-0.3).max(0.3),
  /** Tremolio di camera a mano: 0 fermo, 1 forte. */
  tremolio: z.number().min(0).max(1),
  /** Bordo da adesivo attorno alla persona scontornata (o a un'immagine con trasparenza). Spessore in pixel su 1080. */
  contorno: z.strictObject({ colore, spessore: z.number().min(2).max(40) }).nullable(),
  /** Ombra portata sotto la persona scontornata o l'immagine. */
  ombra: z.boolean(),
  /** Un cerchio pieno dietro la persona scontornata. Grandezza: 1 = largo quanto il video. */
  cerchio: z.strictObject({ colore, grandezza: z.number().min(0.2).max(1.6) }).nullable(),
});
export type AspettoClip = z.infer<typeof AspettoClip>;
export const ASPETTO_NEUTRO: AspettoClip = { biancoNero: 0, contrasto: 1, luminosita: 1, saturazione: 1, sfocatura: 0, vignettatura: 0, grana: 0, dueColori: null, zoomLento: 0, tremolio: 0, contorno: null, ombra: false, cerchio: null };
/** Le clip che possono avere un aspetto. */
export const CON_ASPETTO: ReadonlySet<string> = new Set(["video", "persona", "immagine"]);

export const Clip = z.object({
  id: idElem,
  traccia: idElem,
  tipo: z.enum(TIPI_CLIP),
  nome: z.string().max(120),
  inizio: fot,
  durata: z.int().min(1),
  /** Per video, persona, audio e immagine: da quale media e da quale fotogramma della sorgente. */
  sorgente: z.object({ media: idElem, da: fot }).nullable(),
  trasformazione: Trasformazione,
  volume: z.number().min(0).max(2),
  /** Per la musica: si abbassa da sola quando sulla traccia Voce c'e' qualcosa. */
  abbassa: z.boolean().default(false),
  /** La scena a cui questa clip e' attaccata (la voce di una frase): se la scena si sposta, la clip la segue; se sparisce, sparisce anche lei. */
  segue: z.string().nullable().default(null),
  testo: Testo.nullable(),
  forma: Forma.nullable(),
  /** Solo per le clip di tipo scena. I progetti salvati prima delle scene non hanno questo campo. */
  scena: Scena.nullable().default(null),
  /** Solo per video, persona scontornata e immagini: null = com'e' stato girato. */
  aspetto: AspettoClip.nullable().default(null),
  chiavi: z.partialRecord(ProprietaAnimabile, z.array(Chiave)),
  /** Bloccata da me: l'agente non la puo' toccare. */
  bloccata: z.boolean(),
});
export type Clip = z.infer<typeof Clip>;

export const Segnaposto = z.object({ id: idElem, t: fot, nome: z.string().max(80), colore });
export type Segnaposto = z.infer<typeof Segnaposto>;

export const Impostazioni = z.object({
  larghezza: z.int().min(16).max(7680),
  altezza: z.int().min(16).max(7680),
  fps: z.union([z.literal(24), z.literal(25), z.literal(30), z.literal(60)]),
  /** Durata del video in fotogrammi. */
  durata: z.int().min(1).max(60 * 60 * 60),
  sfondo: colore,
  stile: z.string().max(60).nullable(),
  cliente: z.string().max(60).nullable(),
  /** Effetti sonori discreti su ogni cambio di scena con una transizione (si spengono anche dalla traccia). */
  effettiSonori: z.boolean().default(false),
});
export type Impostazioni = z.infer<typeof Impostazioni>;

/** Gli stili dei sottotitoli. I dettagli di ognuno stanno in `sottotitoli.ts`. */
export const STILI_SOTTOTITOLI = [
  "pulito", "evidenziatore", "karaoke", "scatola", "pillola", "contorno",
  "salto", "sottolineato", "una_parola", "macchina", "neon", "blocco",
] as const;
export type StileSottotitoli = (typeof STILI_SOTTOTITOLI)[number];

/**
 * I sottotitoli non sono clip: si calcolano dalle parole trascritte di un file e seguono da soli tagli e correzioni.
 * Qui c'e' solo come devono apparire.
 */
export const Sottotitoli = z.object({
  /** Il file trascritto da cui vengono le parole. */
  media: idElem,
  stile: z.enum(STILI_SOTTOTITOLI),
  righe: z.union([z.literal(1), z.literal(2)]),
  /** Altezza del centro del testo: 0 in cima, 1 in fondo. */
  posizione: z.number().min(0.05).max(0.95),
  /** 1 = grandezza normale dello stile. */
  grandezza: z.number().min(0.5).max(2),
  maiuscole: z.boolean(),
  colore,
  /** Il colore della parola che si sta dicendo. */
  accento: colore,
});
export type Sottotitoli = z.infer<typeof Sottotitoli>;

export const Progetto = z.object({
  versione: z.literal(VERSIONE_DOCUMENTO),
  id: idElem,
  nome: z.string().min(1).max(120),
  /** Contatore per generare gli id: rende ripetibile ogni comando. */
  contatore: z.int().min(0),
  impostazioni: Impostazioni,
  media: z.record(idElem, Media),
  tracce: z.array(Traccia),
  clip: z.record(idElem, Clip),
  segnaposti: z.array(Segnaposto),
  sottotitoli: Sottotitoli.nullable().default(null),
});
export type Progetto = z.infer<typeof Progetto>;

/** Le 12 tracce della modalita' Studio, dall'alto (davanti) al basso (dietro). */
export const TRACCE_PREDEFINITE: ReadonlyArray<Pick<Traccia, "tipo" | "nome" | "colore">> = [
  { tipo: "sottotitoli", nome: "Sottotitoli", colore: "#E8C547" },
  { tipo: "parola", nome: "Parola chiave", colore: "#E07A5F" },
  { tipo: "scene", nome: "Scene", colore: "#8E7DBE" },
  { tipo: "grafica", nome: "Grafica", colore: "#5FA8D3" },
  { tipo: "camera", nome: "Camera", colore: "#9AA5B1" },
  { tipo: "persona", nome: "Persona scontornata", colore: "#6BBF8A" },
  { tipo: "sfondo", nome: "Sfondo", colore: "#7A8B99" },
  { tipo: "video", nome: "Video", colore: "#4F86C6" },
  { tipo: "luce", nome: "Luce", colore: "#D9B26F" },
  { tipo: "effetti", nome: "Effetti sonori", colore: "#C97BB6" },
  { tipo: "voce", nome: "Voce", colore: "#57B8A5" },
  { tipo: "musica", nome: "Musica", colore: "#B58863" },
];

/** Tracce che contengono suono e non immagine. */
export const TRACCE_AUDIO: ReadonlySet<TipoTraccia> = new Set(["effetti", "voce", "musica"]);

export function progettoVuoto(id: string, nome: string): Progetto {
  return {
    versione: VERSIONE_DOCUMENTO,
    id,
    nome,
    contatore: 0,
    impostazioni: { larghezza: 1080, altezza: 1920, fps: 30, durata: 30 * 10, sfondo: "#F6F5F1", stile: null, cliente: null, effettiSonori: false },
    media: {},
    tracce: TRACCE_PREDEFINITE.map((t, i) => ({ id: `t${i + 1}`, ...t, bloccata: false, muta: false, nascosta: false })),
    clip: {},
    segnaposti: [],
    sottotitoli: null,
  };
}

/**
 * Controlli che lo schema da solo non puo' fare: riferimenti, limiti della sorgente, ordine.
 * Restituisce l'elenco dei problemi in italiano (vuoto = documento valido).
 */
export function problemiDelDocumento(doc: Progetto): string[] {
  const esito = Progetto.safeParse(doc);
  if (!esito.success) return esito.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
  const problemi: string[] = [];
  const tracce = new Map(doc.tracce.map((t) => [t.id, t]));
  if (tracce.size !== doc.tracce.length) problemi.push("Due tracce hanno lo stesso identificativo.");
  for (const [id, m] of Object.entries(doc.media)) if (m.id !== id) problemi.push(`Media ${id}: identificativo incoerente.`);
  if (doc.sottotitoli && !doc.media[doc.sottotitoli.media]) problemi.push("I sottotitoli puntano a un file che non c'è più.");
  for (const [id, c] of Object.entries(doc.clip)) {
    if (c.id !== id) problemi.push(`Clip ${id}: identificativo incoerente.`);
    const tr = tracce.get(c.traccia);
    if (!tr) { problemi.push(`Clip ${id}: la traccia ${c.traccia} non esiste.`); continue; }
    const serveSorgente = c.tipo === "video" || c.tipo === "persona" || c.tipo === "audio" || c.tipo === "immagine";
    if (serveSorgente !== (c.sorgente !== null)) problemi.push(`Clip ${id}: sorgente ${serveSorgente ? "mancante" : "non prevista"}.`);
    if ((c.tipo === "testo") !== (c.testo !== null)) problemi.push(`Clip ${id}: testo ${c.tipo === "testo" ? "mancante" : "non previsto"}.`);
    if ((c.tipo === "forma") !== (c.forma !== null)) problemi.push(`Clip ${id}: forma ${c.tipo === "forma" ? "mancante" : "non prevista"}.`);
    if ((c.tipo === "scena") !== (c.scena !== null)) problemi.push(`Clip ${id}: scena ${c.tipo === "scena" ? "mancante" : "non prevista"}.`);
    if ((c.tipo === "scena") !== (tr.tipo === "scene")) problemi.push(`Clip ${id}: le scene stanno solo sulla traccia Scene, e li' non ci sta altro.`);
    if (c.scena) {
      const visti = new Set<string>();
      for (const e of c.scena.elementi) {
        if (visti.has(e.id)) problemi.push(`Clip ${id}: due elementi della scena hanno lo stesso identificativo.`);
        visti.add(e.id);
        if (e.tipo === "ritaglio") {
          const m = e.media ? doc.media[e.media] : undefined;
          if (!m) problemi.push(`Clip ${id}: il ritaglio ${e.id} usa un'immagine che non esiste.`);
          else if (m.tipo !== "immagine") problemi.push(`Clip ${id}: il ritaglio ${e.id} deve usare un'immagine.`);
        }
        if (e.tipo === "telefono" && e.media) {
          const m = doc.media[e.media];
          if (!m) problemi.push(`Clip ${id}: il telefono ${e.id} usa un'immagine che non esiste.`);
          else if (m.tipo !== "immagine") problemi.push(`Clip ${id}: sullo schermo del telefono ${e.id} va un'immagine.`);
        }
        if (e.tipo === "contatore" && !e.numero) problemi.push(`Clip ${id}: il contatore ${e.id} non ha un numero.`);
        if (e.tipo === "barre" && !e.valori) problemi.push(`Clip ${id}: il grafico ${e.id} non ha valori.`);
        if (e.tipo === "solido" && !e.solido) problemi.push(`Clip ${id}: l'oggetto ${e.id} non ha una forma.`);
        if (e.tipo === "etichetta" && !e.testo) problemi.push(`Clip ${id}: l'etichetta ${e.id} e' vuota.`);
      }
    }
    if (TRACCE_AUDIO.has(tr.tipo) !== (c.tipo === "audio")) problemi.push(`Clip ${id}: una clip di tipo ${c.tipo} non puo' stare sulla traccia ${tr.nome}.`);
    if (c.sorgente) {
      const m = doc.media[c.sorgente.media];
      if (!m) problemi.push(`Clip ${id}: il media ${c.sorgente.media} non esiste.`);
      else {
        if (c.tipo === "persona" && !m.maschera) problemi.push(`Clip ${id}: il media non ha lo scontorno.`);
        if (m.tipo !== "immagine" && c.sorgente.da + c.durata > m.durata) problemi.push(`Clip ${id}: esce dalla fine del file sorgente.`);
      }
    }
    for (const [prop, chiavi] of Object.entries(c.chiavi)) {
      if (!chiavi) continue;
      for (let i = 0; i < chiavi.length; i++) {
        if (chiavi[i]!.t > c.durata) problemi.push(`Clip ${id}: fotogramma chiave di ${prop} oltre la fine.`);
        if (i > 0 && chiavi[i]!.t <= chiavi[i - 1]!.t) problemi.push(`Clip ${id}: fotogrammi chiave di ${prop} non in ordine.`);
      }
    }
  }
  // Sulla stessa traccia due clip non si sovrappongono mai.
  const perTraccia = new Map<string, Clip[]>();
  for (const c of Object.values(doc.clip)) perTraccia.set(c.traccia, [...(perTraccia.get(c.traccia) ?? []), c]);
  for (const [tid, lista] of perTraccia) {
    lista.sort((a, b) => a.inizio - b.inizio);
    for (let i = 1; i < lista.length; i++) {
      if (lista[i]!.inizio < lista[i - 1]!.inizio + lista[i - 1]!.durata) {
        problemi.push(`Le clip ${lista[i - 1]!.id} e ${lista[i]!.id} si sovrappongono sulla traccia ${tracce.get(tid)?.nome ?? tid}.`);
      }
    }
  }
  const segn = new Set(doc.segnaposti.map((s) => s.id));
  if (segn.size !== doc.segnaposti.length) problemi.push("Due segnaposti hanno lo stesso identificativo.");
  return problemi;
}

/**
 * Trasforma il documento in testo sempre nello stesso modo (chiavi in ordine alfabetico):
 * due documenti uguali danno lo stesso testo, qualunque sia la strada con cui ci si e' arrivati.
 * Si usa per salvare su disco e per confrontare.
 */
export function serializza(doc: Progetto, spazi = 0): string {
  const ordina = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(ordina);
    if (v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      return Object.fromEntries(Object.keys(o).sort().map((k) => [k, ordina(o[k])]));
    }
    return v;
  };
  return JSON.stringify(ordina(doc), null, spazi);
}

/** La voce registrata di una scena: una clip attaccata a una scena, sulla traccia Voce (gli effetti sonori stanno sulla loro traccia). */
export function eVoce(doc: Progetto, c: Clip): boolean {
  return c.segue !== null && doc.tracce.find((t) => t.id === c.traccia)?.tipo === "voce";
}
