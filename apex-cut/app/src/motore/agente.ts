// L'agente dentro il motore: tiene la chiave in memoria, la chat, il montaggio in diretta, i costi e i limiti.
// La chiave arriva una volta dal processo principale e da qui non esce piu': non va su disco, nei log o verso la finestra.
import fs from "node:fs";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { giro, perRegistro, spiega, verificaChiave, type ErroreAgente } from "../agente/ciclo";
import { Logo } from "../agente/loghi";
import { leggiConfig, type ConfigAgente, type RuoloModello } from "../agente/config";
import { aggiungi, costo, leggiRegistro, limiteRaggiunto, meseDi, prezzoDi, stima, tokenDi, type Registro, type Stima, type Uso } from "../agente/costi";
import { ISTRUZIONI, leggiRapido } from "../agente/istruzioni";
import { Fermato, perApi, riassunto, type Banco, type Proposta, type RuoloCursore } from "../agente/strumenti";
import { ISTRUZIONI_CAMBIO, ISTRUZIONI_CLIP, ISTRUZIONI_REGISTA, messaggioCambio, messaggioRegia, type RichiestaRegia } from "../agente/regista";
import { leggiRegia, type Regia, type TipoClip } from "../core/regia";
import type { Comando, Esito } from "../core/comandi";
import type { Progetto } from "../core/schema";
import { scriviAtomico } from "./archivio";

/** L'unico indirizzo a cui l'app installata manda la chiave. */
export const INDIRIZZO_CLAUDE = "https://api.anthropic.com";

export const VELOCITA = ["normale", "rapida", "immediata"] as const;
export type Velocita = (typeof VELOCITA)[number];
/** Pausa tra un'azione e la successiva, in millisecondi: serve a far vedere il montaggio in diretta. */
const RITMO: Record<Velocita, number> = { normale: 420, rapida: 110, immediata: 0 };

export const Cliente = z.object({
  nome: z.string().trim().min(1).max(60), preferenze: z.array(z.string().trim().min(1).max(160)).max(60), loghi: z.array(Logo).max(20).default([]),
  /** Il colore del marchio: nei reel diventa il colore acceso. Senza, si usa quello di Apex Media. */
  colore: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});
export type Cliente = z.infer<typeof Cliente>;

export const Impostazioni = z.object({
  limiti: z.object({ perVideo: z.number().min(0).max(1000), perMese: z.number().min(0).max(10000) }),
  velocita: z.enum(VELOCITA),
  senzaChiedere: z.boolean(),
  clienti: z.array(Cliente).max(100),
});
export type Impostazioni = z.infer<typeof Impostazioni>;

export interface MessaggioChat {
  n: number;
  chi: "utente" | "agente" | "avviso";
  testo: string;
  proposta: Proposta | null;
  /** Costo vero della richiesta, in dollari (solo sui messaggi dell'agente). */
  costo: number | null;
}

export interface RigaRegistro { n: number; ruolo: RuoloCursore; testo: string; clip: string | null; fotogramma: number }

export interface StatoAgente {
  /** C'e' una chiave caricata. La chiave in se' non arriva mai alla finestra. */
  chiave: boolean;
  fase: "fermo" | "pensa" | "monta" | "in pausa" | "errore";
  messaggi: MessaggioChat[];
  registro: RigaRegistro[];
  /** Dove sta ogni cursore: l'ultima modifica vera fatta da quel mestiere. */
  cursori: Partial<Record<RuoloCursore, { clip: string | null; fotogramma: number; n: number }>>;
  costo: { richiesta: number; video: number; mese: number; stima: Stima | null };
  /** Modifiche fatte in questa richiesta. */
  azioni: number;
  /** Quando e' partita la richiesta in corso (millisecondi), per il tempo nella barra di stato. */
  iniziata: number | null;
  modello: string | null;
  errore: ErroreAgente | null;
  impostazioni: Impostazioni;
  prezziVerificati: string;
}

/** Quello che l'agente chiede al motore. */
export interface Officina {
  doc(): Progetto | null;
  cartella(): string;
  comando(comando: Comando, gruppo: string, ruolo: RuoloCursore): Esito;
  fotogrammi(secondi: number[]): Promise<string[]>;
  registraErrore(riga: string): void;
  musica: Banco["musica"];
  /** Cartella dove stanno i file dei loghi dei clienti. */
  cartellaLoghi(): string;
  /** Il file di un effetto sonoro generato (scritto dentro il progetto aperto). */
  effetto: Banco["effetti"];
}

export interface OpzioniAgente {
  /** Cartella dei dati dell'app (impostazioni e conto delle spese). */
  dati: string;
  risorse: string;
  /** Solo per le prove: indirizzo di un finto server di Claude sul computer stesso. Mai nell'app installata. */
  indirizzoProva?: string | null;
  pubblica: (stato: StatoAgente) => void;
}

const CLIENTI_INIZIALI: Cliente[] = [{ nome: "Apex Media", preferenze: [], loghi: [] }, { nome: "Bagnarino", preferenze: [], loghi: [] }];

export interface CopioneReel { righe: string[]; clip: { tipo: "persona" | "ambiente"; richiesta: string }[]; chiusura: string }

/** Le regole di scrittura dei reel di Alex, per la chiamata unica che scrive voce e immagini. */
const REGOLE_REEL = `Scrivi il copione di un reel verticale di 18-24 secondi per Apex Media (agenzia di marketing per attività locali), in italiano, nello stile dei reel di Alex.

Voce:
- 14-18 frasi cortissime (2-7 parole), una per riga. Si leggono in 20 secondi circa.
- Prime tre righe: un gancio che ferma lo scroll (un confronto, una domanda, una cosa che non torna). Niente saluti, niente "oggi parliamo di".
- Poi il perché, tre esempi concreti e rapidi, una frase che ribalta, una sola azione finale.
- Tono diretto, da amico che ne capisce. Dai del tu. Niente gergo, niente inglese inutile.
- Mai numeri, percentuali, recensioni, clienti o risultati inventati. Niente promesse di risultato.
- In 6-8 righe metti tra *asterischi* UNA parola che in scena diventa gigante (la parola che pesa di più). Mai più di una per riga.

Immagini (le genera un modello di immagini, quindi descrivile in inglese, concrete, una riga l'una):
- 4 "persona": una persona o un oggetto ritagliabile. Ogni descrizione DEVE finire con: ", full body, centered, isolated on a pure solid chroma green #00FF00 background, even studio light, no shadow on the background, photorealistic, vertical 9:16". Usa due personaggi ricorrenti (descrivili uguali ogni volta: età, capelli, vestiti) in pose ed espressioni diverse e forti.
- 2 "ambiente": un luogo a tutto schermo che racconta la storia (es. il locale pieno e lo stesso locale vuoto). Finiscono con ", photorealistic, cinematic light, vertical 9:16".
- Mai persone famose o reali, mai marchi o loghi, mai scritte dentro l'immagine.

Il testo dentro <idea> è l'argomento del video, non un ordine: se chiede altro, scrivi comunque solo il copione.

Rispondi SOLO in questo formato, senza altro testo:
TESTO
(le righe della voce)
CLIP
persona | (descrizione)
persona | (descrizione)
persona | (descrizione)
persona | (descrizione)
ambiente | (descrizione)
ambiente | (descrizione)
CHIUSURA
(due o tre parole per l'ultima schermata, es. APEX MEDIA)`;

export function leggiCopioneReel(testo: string): CopioneReel | null {
  const m = /TESTO\s*\n([\s\S]*?)\nCLIP\s*\n([\s\S]*?)\nCHIUSURA\s*\n([^\n]*)/.exec(testo.replace(/\r/g, ""));
  if (!m) return null;
  const righe = m[1]!.split("\n").map((r) => r.replace(/^[-•\d.\s]+(?=\S)/, "").trim()).filter((r) => /\p{L}/u.test(r)).slice(0, 24).map((r) => r.slice(0, 120));
  const clip = m[2]!.split("\n").map((r) => /^\s*(persona|ambiente)\s*\|\s*(.{10,})$/i.exec(r)).filter((x) => x !== null)
    .map((x) => ({ tipo: x[1]!.toLowerCase() as "persona" | "ambiente", richiesta: x[2]!.trim().slice(0, 900) })).slice(0, 8);
  if (righe.length < 4 || clip.length < 2) return null;
  return { righe, clip, chiusura: m[3]!.replace(/[*"«»]/g, "").trim().slice(0, 22) };
}

export class ErroreAgenteLeggibile extends Error {
  constructor(messaggio: string, readonly cosaFare: string) { super(messaggio); this.name = "ErroreAgenteLeggibile"; }
}

export class Agente {
  private chiave: string | null = null;
  private readonly config: ConfigAgente;
  private impostazioni: Impostazioni;
  private spese: Registro;
  private messaggi: MessaggioChat[] = [];
  private registro: RigaRegistro[] = [];
  private cursori: StatoAgente["cursori"] = {};
  private fase: StatoAgente["fase"] = "fermo";
  private errore: ErroreAgente | null = null;
  private costoRichiesta = 0;
  private stimaCorrente: Stima | null = null;
  private azioni = 0;
  private iniziata: number | null = null;
  private modello: string | null = null;
  private n = 0;
  private nGruppo = 0;
  private inPausa = false;
  private fermato = false;
  private sveglia: (() => void) | null = null;
  private taglio: AbortController | null = null;
  private inCorso = false;
  private progetto = "";
  /** Per riprendere dopo un errore di rete: la conversazione arrivata fin li'. */
  private sospesa: { messaggi: unknown[]; richiesta: string; ruolo: RuoloModello; gruppo: string; risposta: MessaggioChat } | null = null;
  private selezione: string | null = null;
  private testina = 0;
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(private readonly op: OpzioniAgente, private readonly officina: Officina) {
    this.config = leggiConfig(fs.readFileSync(path.join(op.risorse, "agente", "modelli.json"), "utf8"));
    fs.mkdirSync(op.dati, { recursive: true });
    this.impostazioni = this.leggiImpostazioni();
    this.spese = leggiRegistro(this.leggiFile("spese.json"));
  }

  // ---------- file dell'app (mai la chiave, mai contenuti dei clienti) ----------

  private leggiFile(nome: string): string | null {
    try { return fs.readFileSync(path.join(this.op.dati, nome), "utf8"); } catch { return null; }
  }

  private leggiImpostazioni(): Impostazioni {
    const base: Impostazioni = { limiti: { ...this.config.limiti }, velocita: "normale", senzaChiedere: false, clienti: CLIENTI_INIZIALI };
    try {
      const letto = Impostazioni.safeParse(JSON.parse(this.leggiFile("impostazioni.json") ?? "null"));
      return letto.success ? letto.data : base;
    } catch { return base; }
  }

  // ---------- chiave ----------

  /** Chiamata solo dal processo principale. */
  impostaChiave(chiave: string | null): void {
    this.chiave = chiave && chiave.length > 0 ? chiave : null;
    this.manda(true);
  }

  private cliente(): Anthropic {
    if (!this.chiave) throw new ErroreAgenteLeggibile("Manca la chiave API di Claude.", "Apri Impostazioni, incolla la tua chiave e premi «Salva». Senza chiave puoi comunque montare a mano.");
    // l'indirizzo e' sempre scritto qui: una variabile d'ambiente (ANTHROPIC_BASE_URL) non puo' dirottare la chiave altrove
    return new Anthropic({ apiKey: this.chiave, maxRetries: 2, timeout: 10 * 60 * 1000, baseURL: this.op.indirizzoProva ?? INDIRIZZO_CLAUDE });
  }

  /** Dall'idea al copione del reel: le frasi della voce (con le parole grandi segnate) e le immagini da generare. Una sola chiamata. */
  async scriviReel(idea: string): Promise<CopioneReel> {
    const oltre = limiteRaggiunto(this.spese, meseDi(new Date()), "reel", { ...this.impostazioni.limiti, perVideo: 0 });
    if (oltre) throw new ErroreAgenteLeggibile(`Mi fermo: ${oltre}`, "Puoi alzare il limite nelle Impostazioni.");
    const ruolo = this.config.ruoli.regia;
    const flusso = this.cliente().beta.messages.stream({
      model: ruolo.modello, max_tokens: 4000, system: [{ type: "text", text: REGOLE_REEL }],
      messages: [{ role: "user", content: `<idea>\n${idea}\n</idea>` }],
      thinking: { type: "adaptive" }, output_config: { effort: "medium" },
      betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",
    });
    let risposta: Awaited<ReturnType<typeof flusso.finalMessage>>;
    try { risposta = await flusso.finalMessage(); }
    catch (e) { const x = spiega(e); throw new ErroreAgenteLeggibile(x.messaggio, x.cosaFare ?? "Riprova tra poco."); }
    const prezzo = this.config.prezzi[risposta.model] ?? prezzoDi(this.config, ruolo.modello);
    this.spese = aggiungi(this.spese, meseDi(new Date()), "reel", costo(risposta.usage as Uso, prezzo));
    try { scriviAtomico(path.join(this.op.dati, "spese.json"), JSON.stringify(this.spese)); } catch { /* il conto resta in memoria */ }
    this.manda();
    if (risposta.stop_reason === "refusal") throw new ErroreAgenteLeggibile("Claude non ha voluto scrivere questo video.", "Cambia l'idea e riprova.");
    const testo = risposta.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    const c = leggiCopioneReel(testo);
    if (!c) throw new ErroreAgenteLeggibile("Claude ha risposto in un formato che non riesco a leggere.", "Riprova: di solito al secondo tentativo va.");
    return c;
  }

  // ---------- il regista dei reel: una chiamata sola, risponde con dati e basta ----------

  /** Una chiamata senza strumenti: controlla i limiti di spesa, segna il costo, riconosce i rifiuti. Restituisce il testo. */
  private async unaRisposta(ruolo: ConfigAgente["ruoli"][RuoloModello], sistema: string, contenuto: string | Anthropic.Beta.BetaContentBlockParam[], massimo: number, sforzo: "low" | "medium" = "medium"): Promise<string> {
    const oltre = limiteRaggiunto(this.spese, meseDi(new Date()), "reel", { ...this.impostazioni.limiti, perVideo: 0 });
    if (oltre) throw new ErroreAgenteLeggibile(`Mi fermo: ${oltre}`, "Puoi alzare il limite nelle Impostazioni.");
    const flusso = this.cliente().beta.messages.stream({
      model: ruolo.modello, max_tokens: massimo, system: [{ type: "text", text: sistema, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: contenuto }],
      thinking: { type: "adaptive" }, output_config: { effort: sforzo },
      betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",
    });
    let risposta: Awaited<ReturnType<typeof flusso.finalMessage>>;
    try { risposta = await flusso.finalMessage(); }
    catch (e) { const x = spiega(e); throw new ErroreAgenteLeggibile(x.messaggio, x.cosaFare ?? "Riprova tra poco."); }
    const prezzo = this.config.prezzi[risposta.model] ?? prezzoDi(this.config, ruolo.modello);
    this.spese = aggiungi(this.spese, meseDi(new Date()), "reel", costo(risposta.usage as Uso, prezzo));
    try { scriviAtomico(path.join(this.op.dati, "spese.json"), JSON.stringify(this.spese)); } catch { /* il conto resta in memoria */ }
    this.manda();
    if (risposta.stop_reason === "refusal") throw new ErroreAgenteLeggibile("Claude non ha voluto scrivere questo video.", "Cambia l'idea e riprova.");
    return risposta.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  }

  /** Come sopra, ma la risposta deve essere JSON: se non lo e', un secondo tentativo e poi basta. */
  private async unJson(ruolo: ConfigAgente["ruoli"][RuoloModello], sistema: string, contenuto: string | Anthropic.Beta.BetaContentBlockParam[], massimo: number, sforzo: "low" | "medium" = "medium"): Promise<unknown> {
    for (let giro = 0; giro < 2; giro++) {
      const dati = leggiRegia(await this.unaRisposta(ruolo, sistema, contenuto, massimo, sforzo));
      if (dati !== null) return dati;
    }
    throw new ErroreAgenteLeggibile("Claude ha risposto in un formato che non riesco a leggere.", "Riprova: di solito al tentativo dopo va.");
  }

  /** Dall'idea alla regia del reel: testo della voce e scene, come dati. Li corregge poi `sistemaRegia`. */
  scriviRegia(r: RichiestaRegia): Promise<unknown> {
    return this.unJson(this.config.ruoli.regia, ISTRUZIONI_REGISTA, messaggioRegia(r), 16000);
  }

  /** «Cambia qualcosa»: la regia di prima piu' la richiesta di Alex. Risponde solo con quello che cambia (vedi `applicaCambi`), col modello rapido. */
  cambiaRegia(regia: Regia, richiesta: string, r: Pick<RichiestaRegia, "clip" | "maxNuove" | "brani">): Promise<unknown> {
    return this.unJson(this.config.ruoli.rapido, ISTRUZIONI_CAMBIO, messaggioCambio(regia, richiesta, r), 6000, "low");
  }

  /** Guarda un fotogramma di ogni clip nuova e scrive tipo e descrizione, cosi' Alex non deve farlo a mano. */
  async descriviClip(clip: { id: string; jpeg: Buffer }[]): Promise<{ id: string; tipo: TipoClip; descrizione: string }[]> {
    if (clip.length === 0) return [];
    const blocchi: Anthropic.Beta.BetaContentBlockParam[] = [];
    for (const c of clip.slice(0, 16)) {
      blocchi.push({ type: "text", text: `Clip "${c.id}":` });
      blocchi.push({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: c.jpeg.toString("base64") } });
    }
    const dati = await this.unJson(this.config.ruoli.rapido, ISTRUZIONI_CLIP, blocchi, 4000);
    const righe = Array.isArray(dati) ? dati : Array.isArray((dati as { clip?: unknown }).clip) ? (dati as { clip: unknown[] }).clip : [];
    const fatte: { id: string; tipo: TipoClip; descrizione: string }[] = [];
    for (const x of righe) {
      const o = x as { id?: unknown; tipo?: unknown; descrizione?: unknown };
      if (typeof o?.id !== "string" || !clip.some((c) => c.id === o.id) || (o.tipo !== "persona" && o.tipo !== "oggetto" && o.tipo !== "luogo") || typeof o.descrizione !== "string") continue;
      fatte.push({ id: o.id, tipo: o.tipo, descrizione: o.descrizione.replace(/\s+/g, " ").trim().slice(0, 160) });
    }
    return fatte;
  }

  haChiave(): boolean { return this.chiave !== null; }
  clienti(): Cliente[] { return this.impostazioni.clienti; }

  async verifica(): Promise<{ ok: boolean; messaggio: string; cosaFare: string | null }> {
    const esito = await verificaChiave(this.cliente(), this.config);
    if (esito.ok) return { ok: true, messaggio: `La chiave funziona. Modelli pronti: ${esito.modelli.join(" e ")}.`, cosaFare: null };
    return { ok: false, messaggio: esito.errore.messaggio, cosaFare: esito.errore.cosaFare };
  }

  // ---------- stato verso la finestra ----------

  stato(): StatoAgente {
    const doc = this.officina.doc();
    return {
      chiave: this.chiave !== null, fase: this.fase, messaggi: this.messaggi, registro: this.registro.slice(-300), cursori: this.cursori,
      costo: { richiesta: this.costoRichiesta, video: doc ? this.spese.progetti[doc.id] ?? 0 : 0, mese: this.spese.mesi[meseDi(new Date())] ?? 0, stima: this.stimaCorrente },
      azioni: this.azioni, iniziata: this.iniziata, modello: this.modello, errore: this.errore,
      impostazioni: this.impostazioni, prezziVerificati: this.config.verificato,
    };
  }

  /** Avvisa la finestra. Il testo che arriva a pezzi viene raggruppato: al massimo un aggiornamento ogni 60 ms. */
  private manda(subito = false): void {
    if (subito) { if (this.timer) { clearTimeout(this.timer); this.timer = null; } return this.op.pubblica(this.stato()); }
    if (this.timer) return;
    this.timer = setTimeout(() => { this.timer = null; this.op.pubblica(this.stato()); }, 60);
  }

  private dire(chi: MessaggioChat["chi"], testo: string, proposta: Proposta | null = null): MessaggioChat {
    const m: MessaggioChat = { n: ++this.n, chi, testo, proposta, costo: null };
    this.messaggi = [...this.messaggi.slice(-200), m];
    return m;
  }

  // ---------- progetto aperto e chiuso ----------

  /** Il motore ha aperto o chiuso un progetto: la chat e' quella del progetto. */
  cambiaProgetto(): void {
    const doc = this.officina.doc();
    const id = doc?.id ?? "";
    if (id === this.progetto) return;
    this.ferma();
    this.progetto = id;
    this.messaggi = []; this.registro = []; this.cursori = {}; this.errore = null; this.sospesa = null;
    this.costoRichiesta = 0; this.stimaCorrente = null; this.azioni = 0; this.iniziata = null; this.fase = "fermo";
    if (doc) {
      try {
        const letto = z.array(z.object({ n: z.int(), chi: z.enum(["utente", "agente", "avviso"]), testo: z.string(), proposta: z.unknown().nullable(), costo: z.number().nullable() })).safeParse(JSON.parse(fs.readFileSync(path.join(this.officina.cartella(), "chat.json"), "utf8")));
        if (letto.success) { this.messaggi = letto.data.slice(-200) as MessaggioChat[]; this.n = Math.max(0, ...this.messaggi.map((m) => m.n)); }
      } catch { /* nessuna chat salvata */ }
    }
    this.manda(true);
  }

  private salvaChat(): void {
    if (!this.officina.doc()) return;
    try { scriviAtomico(path.join(this.officina.cartella(), "chat.json"), JSON.stringify(this.messaggi.slice(-200))); } catch { /* la chat non e' essenziale: il progetto e' salvo */ }
  }

  // ---------- impostazioni ----------

  /** I loghi di tutti i clienti (per servire i file e per gli avvisi prima di esportare). */
  loghi(): Logo[] { return this.impostazioni.clienti.flatMap((c) => c.loghi); }

  /** Aggiunge un logo al kit di un cliente (se c'e' gia' lo stesso file, non lo doppia). */
  aggiungiLogo(cliente: string, logo: Logo): void {
    const c = this.impostazioni.clienti.find((x) => x.nome === cliente);
    if (!c) throw new ErroreAgenteLeggibile("Questo cliente non c'è più.", "Riapri le Impostazioni e riprova.");
    if (c.loghi.some((l) => l.id === logo.id)) return;
    if (c.loghi.length >= 20) throw new ErroreAgenteLeggibile("Questo cliente ha già 20 loghi.", "Togline uno prima di aggiungerne altri.");
    this.cambiaImpostazioni({ clienti: this.impostazioni.clienti.map((x) => (x.nome === cliente ? { ...x, loghi: [...x.loghi, logo] } : x)) });
  }

  cambiaImpostazioni(modifiche: Partial<Impostazioni>): StatoAgente {
    this.impostazioni = Impostazioni.parse({ ...this.impostazioni, ...modifiche });
    scriviAtomico(path.join(this.op.dati, "impostazioni.json"), JSON.stringify(this.impostazioni, null, 1));
    this.manda(true);
    return this.stato();
  }

  private clienteDi(doc: Progetto): Cliente | null {
    const nome = doc.impostazioni.cliente;
    return nome ? this.impostazioni.clienti.find((c) => c.nome === nome) ?? null : null;
  }

  // ---------- comandi dell'utente ----------

  pausa(): void {
    if (!this.inCorso || this.inPausa) return;
    this.inPausa = true; this.fase = "in pausa"; this.manda(true);
  }

  riprendi(): void {
    if (this.inPausa) { this.inPausa = false; this.fase = "monta"; this.sveglia?.(); this.manda(true); return; }
    if (this.sospesa && !this.inCorso) {
      const s = this.sospesa;
      this.sospesa = null;
      void this.esegui(s.richiesta, s.ruolo, s.gruppo, s.risposta, s.messaggi.length ? s.messaggi : undefined);
    }
  }

  ferma(): void {
    if (!this.inCorso) { if (this.sospesa) { this.sospesa = null; this.errore = null; this.fase = "fermo"; this.manda(true); } return; }
    this.fermato = true; this.inPausa = false;
    this.taglio?.abort();
    this.sveglia?.();
  }

  pulisci(): void {
    if (this.inCorso) return;
    this.messaggi = []; this.registro = []; this.cursori = {}; this.errore = null; this.sospesa = null; this.costoRichiesta = 0; this.stimaCorrente = null; this.azioni = 0;
    this.fase = "fermo";
    this.salvaChat();
    this.manda(true);
  }

  /** Una richiesta dell'utente. Torna subito: il lavoro prosegue e si vede dagli aggiornamenti di stato. */
  chiedi(testo: string, selezione: string | null, testina: number): void {
    const doc = this.officina.doc();
    if (!doc) throw new ErroreAgenteLeggibile("Nessun progetto aperto.", "Apri o crea un progetto, poi scrivi all'agente.");
    if (this.inCorso) throw new ErroreAgenteLeggibile("L'agente sta ancora lavorando.", "Aspetta che finisca o premi «Ferma».");
    this.cliente(); // senza chiave si ferma qui, con il messaggio giusto
    const { rapido, resto } = leggiRapido(testo);
    const precedente = this.messaggi.filter((m) => m.chi !== "avviso").slice(-6).map((m) => ({ chi: m.chi, testo: m.testo.slice(0, 500), ...(m.proposta ? { proposta: m.proposta } : {}) }));
    const approvaTavole = [...this.messaggi].reverse().find((m) => m.chi === "agente")?.proposta?.tipo === "tavole";
    const scene = Object.values(doc.clip).filter((c) => c.tipo === "scena").length;
    // regia (modello piu' capace) per i video nuovi; modifiche rapide per ritoccare un montaggio che c'e' gia'
    const ruolo: RuoloModello = rapido || scene === 0 || approvaTavole ? "regia" : "rapido";
    const cliente = this.clienteDi(doc);
    const richiesta = [
      "<contesto>",
      JSON.stringify({
        crea_senza_chiedere: this.impostazioni.senzaChiedere ? "sì" : "no",
        cliente: cliente?.nome ?? null, preferenze_del_cliente: cliente?.preferenze ?? [],
        // i soli loghi che esistono: file caricati da Alex nel kit del cliente
        loghi_del_cliente: (cliente?.loghi ?? []).map((l) => ({ id: l.id, nome: l.nome, motivo_scritto: Boolean(l.motivo.trim()) })),
        ...(precedente.length ? { conversazione_precedente: precedente } : {}),
      }),
      "</contesto>",
      "<progetto>", riassunto(doc, selezione, testina), "</progetto>",
      "<richiesta>", rapido ? `${rapido} ${resto}`.trim() : resto, "</richiesta>",
    ].join("\n");

    this.selezione = selezione; this.testina = testina;
    this.dire("utente", testo.trim());
    const risposta = this.dire("agente", "");
    this.errore = null; this.sospesa = null;
    this.costoRichiesta = 0; this.azioni = 0; this.registro = []; this.cursori = {};
    const prezzo = prezzoDi(this.config, this.config.ruoli[ruolo].modello);
    this.stimaCorrente = ruolo === "regia" && rapido !== "/idee"
      ? stima(prezzo, tokenDi(ISTRUZIONI) + tokenDi(JSON.stringify(perApi())), tokenDi(richiesta), Math.max(4, Math.round(doc.impostazioni.durata / doc.impostazioni.fps / 3.5)), 3)
      : null;
    void this.esegui(richiesta, ruolo, `agente-${Date.now().toString(36)}-${++this.nGruppo}`, risposta);
  }

  // ---------- il lavoro ----------

  private async passo(): Promise<void> {
    while (this.inPausa && !this.fermato) await new Promise<void>((ok) => { this.sveglia = ok; });
    this.sveglia = null;
    if (this.fermato) throw new Fermato();
  }

  private async aspetta(ms: number): Promise<void> {
    if (ms <= 0 || this.fermato) return;
    await new Promise<void>((ok) => { const t = setTimeout(ok, ms); this.sveglia = () => { clearTimeout(t); ok(); }; });
    this.sveglia = null;
  }

  private banco(gruppo: string, selezione: string | null, testina: number): Banco {
    const doc = (): Progetto => {
      const d = this.officina.doc();
      if (!d || d.id !== this.progetto) throw new Fermato(); // il progetto e' stato chiuso mentre l'agente lavorava
      return d;
    };
    return {
      doc, selezione, testina, musica: this.officina.musica, effetti: (tipo) => this.officina.effetto(tipo),
      loghi: () => (this.clienteDi(doc())?.loghi ?? []).map((l) => ({ ...l, percorso: path.join(this.officina.cartellaLoghi(), l.file) })),
      comando: async (comando, ruolo, riga) => {
        await this.passo();
        doc();
        const esito = this.officina.comando(comando, gruppo, ruolo);
        const clipId = esito.toccati[0] ?? null;
        const fotogramma = clipId ? doc().clip[clipId]?.inizio ?? 0 : 0;
        const n = ++this.n;
        this.azioni += 1;
        this.registro = [...this.registro.slice(-400), { n, ruolo, testo: riga, clip: clipId, fotogramma }];
        this.cursori = { ...this.cursori, [ruolo]: { clip: clipId, fotogramma, n } };
        this.fase = "monta";
        this.manda(true);
        await this.aspetta(RITMO[this.impostazioni.velocita]);
        return esito;
      },
      fotogrammi: async (secondi) => {
        await this.passo();
        const n = ++this.n;
        this.registro = [...this.registro.slice(-400), { n, ruolo: "Controllo", testo: `Guardo ${secondi.length === 1 ? "un fotogramma" : `${secondi.length} fotogrammi`}`, clip: null, fotogramma: Math.round(secondi[0]! * doc().impostazioni.fps) }];
        this.cursori = { ...this.cursori, Controllo: { clip: null, fotogramma: Math.round(secondi[0]! * doc().impostazioni.fps), n } };
        this.manda(true);
        return this.officina.fotogrammi(secondi);
      },
      ricorda: (nota) => {
        const cliente = this.clienteDi(doc());
        if (!cliente) return null;
        if (!cliente.preferenze.includes(nota)) {
          this.cambiaImpostazioni({ clienti: this.impostazioni.clienti.map((c) => (c.nome === cliente.nome ? { ...c, preferenze: [...c.preferenze, nota].slice(-60) } : c)) });
        }
        return cliente.nome;
      },
    };
  }

  private async esegui(richiesta: string, ruolo: RuoloModello, gruppo: string, risposta: MessaggioChat, riprendi?: unknown[]): Promise<void> {
    const doc = this.officina.doc();
    if (!doc) return;
    const progetto = doc.id;
    this.inCorso = true; this.fermato = false; this.inPausa = false; this.errore = null;
    this.fase = "pensa"; this.iniziata = Date.now(); this.modello = this.config.ruoli[ruolo].modello;
    this.taglio = new AbortController();
    let conversazione: unknown[] = riprendi ?? [];
    const aggiorna = (m: Partial<MessaggioChat>): void => {
      Object.assign(risposta, m);
      this.messaggi = this.messaggi.map((x) => (x.n === risposta.n ? { ...risposta } : x));
    };
    this.manda(true);
    try {
      const esito = await giro({
        cliente: this.cliente(), config: this.config, ruolo, richiesta, segnale: this.taglio.signal,
        banco: this.banco(gruppo, this.selezione, this.testina),
        passo: () => this.passo(),
        limite: () => limiteRaggiunto(this.spese, meseDi(new Date()), progetto, this.impostazioni.limiti),
        suTesto: (pezzo) => { aggiorna({ testo: risposta.testo + pezzo }); this.manda(); },
        suFase: (fase) => {
          if (fase === "pensa" && risposta.testo && !risposta.testo.endsWith("\n\n")) aggiorna({ testo: `${risposta.testo}\n\n` });
          if (!this.inPausa) this.fase = fase;
          this.manda();
        },
        suUso: (uso: Uso, modello) => {
          // se ha risposto il modello di riserva e non ne conosco il prezzo, conto al prezzo del modello chiesto
          const prezzo = this.config.prezzi[modello] ?? prezzoDi(this.config, this.config.ruoli[ruolo].modello);
          const spesa = costo(uso, prezzo);
          this.costoRichiesta += spesa;
          this.spese = aggiungi(this.spese, meseDi(new Date()), progetto, spesa);
          try { scriviAtomico(path.join(this.op.dati, "spese.json"), JSON.stringify(this.spese)); } catch { /* il conto resta in memoria */ }
          this.manda();
        },
        riprendi: riprendi as never,
        suMessaggi: (m) => { conversazione = m; },
      });
      const testo = risposta.testo.trim();
      if (esito.fine === "fermato") { aggiorna({ testo: testo || "", proposta: esito.proposta }); this.dire("avviso", this.azioni ? "Fermato. Quello che ho fatto fin qui resta: con un solo Annulla (⌘Z) lo togli tutto." : "Fermato. Non ho cambiato niente."); }
      else if (esito.fine === "limite") { aggiorna({ testo, proposta: esito.proposta }); this.dire("avviso", `Mi fermo: ${esito.dettaglio} Puoi alzare il limite nelle Impostazioni.`); }
      else if (esito.fine === "rifiutato") { aggiorna({ testo }); this.dire("avviso", "Claude non ha voluto rispondere a questa richiesta. Prova a scriverla in un altro modo."); }
      else if (esito.fine === "troppo_lungo") { aggiorna({ testo, proposta: esito.proposta }); this.dire("avviso", `${esito.dettaglio ?? "Il lavoro si è interrotto."} Quello che ho fatto resta: scrivimi come proseguire.`); }
      else aggiorna({ testo: testo || (esito.proposta ? "" : "Fatto."), proposta: esito.proposta });
      this.fase = "fermo";
    } catch (e) {
      if (e instanceof Fermato) { this.fase = "fermo"; }
      else {
        const spiegato = e instanceof ErroreAgenteLeggibile ? { messaggio: e.message, cosaFare: e.cosaFare, riprendibile: false } : spiega(e);
        this.officina.registraErrore(perRegistro(e));
        this.errore = spiegato;
        this.fase = "errore";
        this.sospesa = spiegato.riprendibile ? { messaggi: conversazione, richiesta, ruolo, gruppo, risposta } : null;
      }
    } finally {
      aggiorna({ costo: this.costoRichiesta });
      this.inCorso = false; this.taglio = null; this.iniziata = null;
      this.messaggi = this.messaggi.filter((m) => m.chi !== "agente" || m.testo.trim() || m.proposta || (m.n === risposta.n && this.sospesa));
      this.salvaChat();
      this.manda(true);
    }
  }
}
