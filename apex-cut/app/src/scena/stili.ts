// Stili completi: un pacchetto che veste tutto il video in un colpo (colori, set, superfici, camera, ritmo delle
// entrate, transizioni, oggetti di contorno, sottotitoli, suoni). Parole, frasi, durate e contenuti restano dove sono.
// Funzioni pure: stesso progetto e stesso stile, stesso risultato.
import type { Comando } from "../core/comandi";
import { ASPETTO_NEUTRO, type AspettoClip, type Clip, type ElementoScena, type Progetto, type Scena, type StileSottotitoli } from "../core/schema";
import { ASPETTI } from "../core/sottotitoli";
import { cameraPerContenuti, coperture, ingombri } from "./disposizione";
import { caso } from "./matematica";
import { TAVOLOZZE, elementiDiContorno, tavolozzaDi, type Tavolozza } from "./modelli";
import { numeroNellaParola } from "./numeri";
import { TRANSIZIONI } from "./transizioni";

type Solido = NonNullable<ElementoScena["solido"]>;

export interface Stile {
  id: string;
  nome: string;
  /** Una riga per chi sceglie. */
  descrizione: string;
  /** Per cosa e' pensato: lo legge anche l'agente. */
  uso: string;
  /** Le tavolozze a rotazione, una per scena. */
  tavolozze: string[];
  ambienti: Scena["ambiente"][];
  trama: Scena["trama"];
  camere: Scena["camera"][];
  energia: number;
  /** Le entrate a rotazione: mai la stessa due volte di fila se ce n'e' piu' di una. */
  transizioni: string[];
  /** Durata dell'entrata, in secondi. */
  entrata: number;
  materiale: Scena["parola"]["materiale"];
  spessore: number;
  /** I numeri dentro le parole salgono da zero. */
  conta: boolean;
  /** Oggetti con volume attorno alla parola: quanti, quali, come si muovono, quanto grandi. */
  contorno: { quanti: number; solidi: Solido[]; moti: ElementoScena["moto"][]; scala: number };
  sottotitoli: { stile: StileSottotitoli; colore: string; accento: string };
  effettiSonori: boolean;
  /** Durata consigliata di una scena, in secondi: e' il ritmo dello stile. */
  ritmo: [number, number];
  /** Come si presentano i video girati e le immagini a tutto schermo: solo le differenze dal girato. null = com'e'. */
  girato: Partial<AspettoClip> | null;
  /** Il trattamento della persona scontornata (bordo, ombra, cerchio dietro). null = com'e'. */
  persona: Partial<AspettoClip> | null;
}

/** Gli otto stili. Sono diversi per struttura (set, luce, camera, tagli, quanti oggetti), non solo per colore. */
export const STILI: ReadonlyArray<Stile> = [
  {
    id: "manifesto", nome: "Manifesto", descrizione: "Carta chiara, nero, un solo accento, parole enormi",
    uso: "Dire una cosa netta: opinioni, regole, annunci.",
    tavolozze: ["manifesto"], ambienti: ["fondale"], trama: "carta", camere: ["spinta", "dondolo"], energia: 0.8,
    transizioni: ["taglio", "strappo", "inversione", "tendina"], entrata: 0.3, materiale: "opaco", spessore: 0.22, conta: false,
    contorno: { quanti: 2, solidi: ["sfera", "anello"], moti: ["galleggia", "pulsa"], scala: 1.15 },
    sottotitoli: { stile: "una_parola", colore: "#FFFFFF", accento: "#5B2EFF" }, effettiSonori: true, ritmo: [2, 3.5],
    girato: { contrasto: 1.12, grana: 0.18 }, persona: { cerchio: { colore: "#5B2EFF", grandezza: 0.92 }, contorno: { colore: "#FFFFFF", spessore: 10 }, ombra: true },
  },
  {
    id: "apex", nome: "Apex", descrizione: "Viola e giallo di Apex Media, stanza piena di oggetti, camera che viaggia",
    uso: "I reel di Apex Media: energia, colore, ritmo.",
    tavolozze: ["apex", "notte", "apex", "corallo"], ambienti: ["stanza", "fondale", "aperto"], trama: "liscia", camere: ["orbita", "carrello", "spinta", "gru", "dondolo"], energia: 1.1,
    transizioni: ["frustata", "tuffo", "strappo", "lampo_colore", "girata", "iride", "lancio"], entrata: 0.4, materiale: "opaco", spessore: 0.6, conta: false,
    contorno: { quanti: 5, solidi: ["sfera", "cubo", "anello", "cono", "moneta", "pillola", "cilindro"], moti: ["galleggia", "ruota", "ondeggia", "pulsa"], scala: 1 },
    sottotitoli: { stile: "evidenziatore", colore: "#FFFFFF", accento: "#FFD84D" }, effettiSonori: true, ritmo: [2, 3.5],
    girato: null, persona: { contorno: { colore: "#FFD84D", spessore: 8 }, ombra: true },
  },
  {
    id: "notte", nome: "Notte", descrizione: "Buio, un faro solo, testo bianco, pause lunghe",
    uso: "Storie, confessioni, cose serie: poche parole e silenzio.",
    tavolozze: ["buio"], ambienti: ["buio"], trama: "liscia", camere: ["spinta", "dondolo"], energia: 0.5,
    transizioni: ["lampo", "risucchio", "taglio"], entrata: 0.6, materiale: "opaco", spessore: 0.4, conta: false,
    contorno: { quanti: 0, solidi: ["sfera"], moti: ["galleggia"], scala: 1 },
    sottotitoli: { stile: "pulito", colore: "#FFFFFF", accento: "#FFFFFF" }, effettiSonori: false, ritmo: [3.5, 6],
    girato: { contrasto: 1.18, luminosita: 0.9, saturazione: 0.7, vignettatura: 0.6, grana: 0.22 }, persona: { contrasto: 1.1, saturazione: 0.8 },
  },
  {
    id: "editoriale", nome: "Editoriale", descrizione: "Foglio a quadretti da rivista, rosso e nero, numeri grandi",
    uso: "Spiegare in punti: classifiche, passaggi, confronti.",
    tavolozze: ["rivista"], ambienti: ["fondale"], trama: "griglia", camere: ["carrello", "gru"], energia: 0.7,
    transizioni: ["tendina", "barre", "griglia", "sipario"], entrata: 0.45, materiale: "opaco", spessore: 0.12, conta: true,
    contorno: { quanti: 1, solidi: ["cubo", "cilindro"], moti: ["fermo", "ondeggia"], scala: 0.9 },
    sottotitoli: { stile: "sottolineato", colore: "#FFFFFF", accento: "#D2261C" }, effettiSonori: true, ritmo: [3, 5],
    girato: { contrasto: 1.05, saturazione: 0.9 }, persona: { contorno: { colore: "#FFFFFF", spessore: 6 } },
  },
  {
    id: "prova", nome: "Prova", descrizione: "Blu scuro e verde, quadretti, numeri che salgono e grafici",
    uso: "Mostrare risultati veri: dati, grafici, schermate.",
    tavolozze: ["prova"], ambienti: ["stanza"], trama: "griglia", camere: ["gru", "spinta", "orbita"], energia: 0.9,
    transizioni: ["pixel", "scomposizione", "disturbo", "barre"], entrata: 0.4, materiale: "lucido", spessore: 0.5, conta: true,
    contorno: { quanti: 2, solidi: ["moneta", "cubo", "cilindro"], moti: ["ruota", "pulsa"], scala: 0.9 },
    sottotitoli: { stile: "macchina", colore: "#FFFFFF", accento: "#3DF5A6" }, effettiSonori: true, ritmo: [3, 5],
    girato: null, persona: null,
  },
  {
    id: "prodotto", nome: "Prodotto", descrizione: "Fondale pulito da studio, la camera gira attorno, niente contorno",
    uso: "Far vedere un oggetto o una schermata: resta tutto sul prodotto.",
    tavolozze: ["studio"], ambienti: ["fondale"], trama: "liscia", camere: ["orbita", "spinta"], energia: 0.8,
    transizioni: ["girata", "avvitamento", "tuffo", "iride"], entrata: 0.5, materiale: "lucido", spessore: 0.35, conta: false,
    contorno: { quanti: 0, solidi: ["sfera"], moti: ["galleggia"], scala: 1 },
    sottotitoli: { stile: "pillola", colore: "#FFFFFF", accento: "#5B2EFF" }, effettiSonori: true, ritmo: [3, 5],
    girato: { zoomLento: 0.06 }, persona: null,
  },
  {
    id: "diretto", nome: "Diretto", descrizione: "Nero e giallo, tagli netti, sottotitoli forti, nessun fronzolo",
    uso: "Inserzioni e video parlati: si capisce in un secondo, anche senza audio.",
    tavolozze: ["diretto"], ambienti: ["fondale"], trama: "liscia", camere: ["spinta"], energia: 1.3,
    transizioni: ["taglio", "lampo", "inversione"], entrata: 0.2, materiale: "opaco", spessore: 0.3, conta: false,
    contorno: { quanti: 0, solidi: ["sfera"], moti: ["galleggia"], scala: 1 },
    sottotitoli: { stile: "blocco", colore: "#FFFFFF", accento: "#FFD84D" }, effettiSonori: true, ritmo: [1.5, 2.5],
    girato: { contrasto: 1.08, saturazione: 1.12, zoomLento: 0.04 }, persona: null,
  },
  {
    id: "artigiano", nome: "Artigiano", descrizione: "Carta ruvida, terracotta e oliva, ritmo calmo",
    uso: "Botteghe, cibo, lavori fatti a mano: caldo e senza fretta.",
    tavolozze: ["terracotta", "oliva"], ambienti: ["stanza", "aperto"], trama: "carta", camere: ["dondolo", "carrello", "gru"], energia: 0.6,
    transizioni: ["strappo", "sipario", "tendina", "scivolata"], entrata: 0.55, materiale: "opaco", spessore: 0.45, conta: false,
    contorno: { quanti: 3, solidi: ["cilindro", "sfera", "anello", "pillola"], moti: ["ondeggia", "galleggia"], scala: 0.95 },
    sottotitoli: { stile: "karaoke", colore: "#FFFFFF", accento: "#E0B46A" }, effettiSonori: true, ritmo: [3.5, 5.5],
    girato: { luminosita: 1.03, saturazione: 1.1, vignettatura: 0.25, grana: 0.32, zoomLento: 0.05 }, persona: { ombra: true },
  },
];

export const stileDi = (id: string | null | undefined): Stile | undefined => STILI.find((s) => s.id === id);

const tavolozza = (id: string): Tavolozza => TAVOLOZZE.find((t) => t.id === id) ?? TAVOLOZZE[0]!;
const seme = (testo: string): number => [...testo].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const FORMATI: ReadonlyArray<readonly [number, number]> = [[1080, 1920], [1080, 1350], [1080, 1080], [1920, 1080]];

/** L'entrata della scena numero `indice`: a rotazione tra quelle dello stile, mai uguale a quella di prima. */
function entrataDi(stile: Stile, indice: number): string {
  const buone = stile.transizioni.filter((id) => TRANSIZIONI.some((t) => t.id === id));
  return buone.length ? buone[indice % buone.length]! : "taglio";
}

/**
 * La stessa scena con il vestito dello stile. `indice` e' il suo posto nel video (0 la prima), `prima` la scena che la precede.
 * Non cambiano: parola, frase, seme, e gli elementi di contenuto (immagini, etichette, numeri, grafici, telefoni), che al piu'
 * prendono il colore corrispondente della nuova tavolozza.
 */
export function vesti(scena: Scena, stile: Stile, indice: number, prima: Scena | null, fps: number, formato: readonly [number, number] = [1080, 1920]): Scena {
  const r = caso(scena.seme + seme(stile.id) + indice * 131);
  const tav = tavolozza(stile.tavolozze[indice % stile.tavolozze.length]!);
  const giro = <T,>(lista: ReadonlyArray<T>, evita: T | undefined): T => {
    const buone = lista.filter((x) => x !== evita);
    const da = buone.length ? buone : lista;
    return da[Math.floor(r() * da.length)]!;
  };
  const camera = giro(stile.camere, prima?.camera);
  const ambiente = giro(stile.ambienti, stile.ambienti.length > 2 ? prima?.ambiente : undefined);

  // i contenuti restano; se il loro colore veniva dalla tavolozza di prima, prendono quello che fa lo stesso mestiere nella nuova
  const vecchia = tavolozzaDi(scena.colori);
  const ruoli = new Map<string, string>();
  (["carta", "inchiostro", "parola", "fianco", "parete", "pavimento"] as const).forEach((k) => { if (!ruoli.has(scena.colori[k].toUpperCase())) ruoli.set(scena.colori[k].toUpperCase(), tav.colori[k]); });
  vecchia?.accenti.forEach((c, i) => { if (!ruoli.has(c.toUpperCase())) ruoli.set(c.toUpperCase(), tav.accenti[i % tav.accenti.length]!); });
  const contenuto = scena.elementi.filter((e) => e.tipo !== "solido").map((e) => ({ ...e, colore: e.tipo === "ritaglio" ? e.colore : (ruoli.get(e.colore.toUpperCase()) ?? e.colore) }));

  // il contorno si rifa' da capo: tanti oggetti quanti ne vuole lo stile, nei posti che non coprono la parola
  const posti = elementiDiContorno(scena.seme, tav, fps);
  const quanti = Math.min(stile.contorno.quanti, posti.length, 12 - contenuto.length);
  const usati: Solido[] = [];
  const contorno: ElementoScena[] = posti.slice(0, Math.max(0, quanti)).map((p, i) => {
    const liberi = stile.contorno.solidi.filter((s) => !usati.includes(s));
    const solido = (liberi.length ? liberi : stile.contorno.solidi)[Math.floor(r() * (liberi.length || stile.contorno.solidi.length))]!;
    usati.push(solido);
    return { ...p, id: `k${i + 1}`, solido, colore: tav.accenti[i % tav.accenti.length]!, scala: Math.min(3, p.scala * stile.contorno.scala), moto: stile.contorno.moti[Math.floor(r() * stile.contorno.moti.length)]! };
  });

  const vestita: Scena = {
    ...scena, ambiente, trama: stile.trama, colori: { ...tav.colori }, camera, energia: stile.energia,
    entrata: entrataDi(stile, indice), durataEntrata: Math.round(stile.entrata * fps),
    parola: { ...scena.parola, spessore: stile.spessore, materiale: stile.materiale, conta: stile.conta && indice > 0 && numeroNellaParola(scena.parola.testo) !== null },
    elementi: [...contenuto, ...contorno],
  };
  // gli oggetti di contorno non passano mai davanti a parola e frase: chi ci passa si allontana, e se non basta esce
  const suoi = new Set(contorno.map((e) => e.id));
  const copre = (): string[] => [...new Set(FORMATI.flatMap(([l, a]) => coperture(vestita, l, a)))].filter((id) => suoi.has(id));
  for (let giri = 0; giri < 5; giri++) {
    const c = copre();
    if (!c.length) break;
    for (const e of vestita.elementi) if (c.includes(e.id)) { e.z = Math.max(0.6, e.z - 0.07); e.scala = Math.max(0.4, e.scala * 0.9); e.x = e.x < 0 ? Math.max(-1, e.x - 0.1) : Math.min(1, e.x + 0.1); }
  }
  const c = copre();
  vestita.elementi = vestita.elementi.filter((e) => !c.includes(e.id));
  // e nemmeno davanti a un contenuto (un grafico, un telefono, un'immagine): il contenuto conta, il contorno no
  const sopra = new Set(FORMATI.flatMap(([l, a]) => ingombri(vestita, l, a)));
  vestita.elementi = vestita.elementi.filter((e) => !sopra.has(e.id));
  // se la camera dello stile porterebbe un contenuto fuori dai bordi, se ne prende un'altra (prima tra quelle dello stile)
  const altra = cameraPerContenuti(vestita, formato[0], formato[1], {}, stile.camere);
  return altra ? { ...vestita, camera: altra } : vestita;
}

const inOrdine = (doc: Progetto): Clip[] => Object.values(doc.clip).filter((c) => c.tipo === "scena" && c.scena).sort((a, b) => a.inizio - b.inizio || a.id.localeCompare(b.id));

/** La scena che viene subito prima di un certo punto del video, e quante ce ne sono prima: serve a vestire una scena nuova. */
export function postoNelVideo(doc: Progetto, inizio: number): { indice: number; prima: Scena | null } {
  const prima = inOrdine(doc).filter((c) => c.inizio < inizio);
  return { indice: prima.length, prima: prima[prima.length - 1]?.scena ?? null };
}

/** L'aspetto che uno stile da' a una clip girata: tutto il resto ai valori neutri. null = com'e' stata girata. */
export function aspettoPerStile(stile: Stile, tipo: "video" | "persona" | "immagine"): AspettoClip | null {
  const p = tipo === "persona" ? stile.persona : stile.girato;
  return p ? { ...ASPETTO_NEUTRO, ...p } : null;
}

/**
 * I comandi che applicano uno stile a tutto il video: una scena alla volta, poi sottotitoli e suoni.
 * Non sposta e non accorcia niente: i tagli restano dove sono.
 */
export function comandiStile(doc: Progetto, id: string): Comando[] {
  const stile = stileDi(id);
  if (!stile) return [];
  const fps = doc.impostazioni.fps;
  const comandi: Comando[] = [];
  let prima: Scena | null = null;
  inOrdine(doc).forEach((c, indice) => {
    const nuova = vesti(c.scena!, stile, indice, prima, fps, [doc.impostazioni.larghezza, doc.impostazioni.altezza]);
    prima = nuova;
    const tinte = nuova.elementi.filter((e) => e.tipo !== "solido").flatMap((e) => {
      const vecchio = c.scena!.elementi.find((x) => x.id === e.id);
      return vecchio && vecchio.colore !== e.colore ? [{ elemento: e.id, colore: e.colore }] : [];
    });
    comandi.push({
      tipo: "vesti_scena", clip: c.id,
      aspetto: {
        ambiente: nuova.ambiente, trama: nuova.trama, colori: nuova.colori, camera: nuova.camera, energia: nuova.energia, entrata: nuova.entrata, durataEntrata: nuova.durataEntrata,
        spessore: nuova.parola.spessore, materiale: nuova.parola.materiale, conta: nuova.parola.conta,
      },
      contorno: nuova.elementi.filter((e) => e.tipo === "solido").map(({ id: _id, ...resto }) => resto),
      tinte,
    });
  });
  if (doc.sottotitoli) {
    const s = stile.sottotitoli;
    comandi.push({ tipo: "imposta_sottotitoli", sottotitoli: { ...doc.sottotitoli, stile: s.stile, maiuscole: ASPETTI[s.stile].maiuscole, colore: s.colore, accento: s.accento } });
  }
  // i video girati, le immagini a tutto schermo e la persona scontornata prendono il trattamento dello stile
  // (o tornano com'erano, se lo stile non ne ha uno); le clip bloccate non si toccano
  for (const c of Object.values(doc.clip).sort((a, b) => a.inizio - b.inizio || a.id.localeCompare(b.id))) {
    if (c.bloccata || doc.tracce.find((t) => t.id === c.traccia)?.bloccata) continue;
    if (c.tipo !== "video" && c.tipo !== "persona" && c.tipo !== "immagine") continue;
    const voluto = aspettoPerStile(stile, c.tipo);
    if (JSON.stringify(voluto) !== JSON.stringify(c.aspetto)) comandi.push({ tipo: "imposta_aspetto", clip: c.id, aspetto: voluto === null ? null : { ...ASPETTO_NEUTRO, ...voluto } });
  }
  comandi.push({ tipo: "imposta_progetto", modifiche: { stile: stile.id, effettiSonori: stile.effettiSonori } });
  return comandi;
}
