// Il percorso automatico: Alex scrive un'idea e si ritrova il reel. Qui si mettono in fila i passi:
// il regista scrive voce e scene (solo dati), Higgsfield dice quanto costa quello che manca e genera dopo il si' di Alex,
// il motore fisso disegna prima l'anteprima piccola e poi il video finale. Ogni passo si misura e si mostra.
import { execFile, spawn, type ChildProcess } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { RichiestaRegia } from "../agente/regista";
import { applicaCambi, sistemaRegia, testoVoce, type ClipNota, type ClipNuova, type Regia, type TipoClip } from "../core/regia";
import type { ArchivioClip, ClipArchivio } from "./clip";

export type GenereVoce = "uomo" | "donna";
export interface RichiestaCrea { idea: string; durata: 15 | 20 | 30; voce: GenereVoce; cliente: string }
export interface VoceAccount { id: string; nome: string; sua: boolean }
interface Quota { id: string; costo: number; saldo: number; dopo: number; costoVoce: number; costoClip: number; clip: number }

export interface PassoCrea { id: "scrivo" | "costo" | "genero" | "tempo" | "disegno" | "finale"; testo: string; stato: "dopo" | "ora" | "fatto" | "saltato"; secondi: number | null }
export interface StatoCrea {
  /** Il motore video e' pronto su questo computer. Se no, `manca` dice cosa fare. */
  pronto: boolean; manca: string | null;
  fase: "fermo" | "scrivo" | "costo" | "genero" | "disegno" | "fatto" | "errore";
  messaggio: string;
  /** Da 0 a 1 sul passo in corso. */
  parte: number;
  passi: PassoCrea[];
  richiesta: RichiestaCrea | null;
  /** Il conto prima di spendere: niente parte senza il clic di Alex. */
  preventivo: { costo: number; saldo: number; dopo: number; costoVoce: number; costoClip: number; voce: string | null; clip: { tipo: TipoClip; descrizione: string }[]; bastano: boolean; riducibile: boolean } | null;
  /** Le scene man mano che sono pronte: il nome della miniatura va aggiunto a `indirizzo` + "mini/". */
  scene: { n: number; miniatura: string | null }[];
  video: { anteprima: string | null; finale: string | null; durata: number; scene: number; modelli: number; testo: string } | null;
  finale: { stato: "no" | "in corso" | "pronto" | "errore"; parte: number };
  /** Tempi veri, in secondi: da mostrare, non da promettere. Quello di Higgsfield e' a parte. */
  tempi: { scrittura: number | null; higgsfield: number | null; anteprima: number | null; finale: number | null; cambio: number | null };
  avvisi: string[];
  errore: { messaggio: string; cosaFare: string | null; riprendi: boolean } | null;
  /** Dove e' finito l'ultimo video scaricato. */
  scaricato: string | null;
  scaricaDopo: boolean;
  clip: (ClipArchivio & { miniatura: boolean })[];
  voci: { collegato: boolean; uomo: string | null; donna: string | null; elenco: VoceAccount[] };
  clienti: string[];
  /** Crediti Higgsfield: sotto `soglia` non chiede conferma (0 = chiede sempre); tetti per video e per mese (0 = nessuno). */
  crediti: { soglia: number; perVideo: number; perMese: number; spesiNelMese: number };
  /** Indirizzo locale dei file di questo lavoro. */
  indirizzo: string;
}

export class ErroreCrea extends Error {
  constructor(messaggio: string, readonly cosaFare: string | null = null) { super(messaggio); this.name = "ErroreCrea"; }
}

export interface OpzioniCrea {
  dati: string; risorse: string; python?: string | null;
  /** La cartella Download del Mac. */
  scaricati: string;
  archivio: ArchivioClip;
  regista: {
    pronto(): boolean;
    scrivi(r: RichiestaRegia): Promise<unknown>;
    cambia(regia: Regia, richiesta: string, r: Pick<RichiestaRegia, "clip" | "maxNuove" | "brani">): Promise<unknown>;
    descrivi(clip: { id: string; jpeg: Buffer }[]): Promise<{ id: string; tipo: TipoClip; descrizione: string }[]>;
    clienti(): { nome: string; preferenze: string[]; colore: string | null; logo: string | null }[];
  };
  higgsfield: {
    collegato(): boolean;
    saldo(): Promise<number | null>;
    voci(): Promise<VoceAccount[]>;
    preventivo(testo: string | null, voce: string | null, clip: { richiesta: string }[]): Promise<Quota>;
    genera(id: string, suPasso: (fatti: number, totale: number) => void): Promise<{ voce: string | null; clip: (string | null)[]; motivi: string[] }>;
    pagati(da: string): { tipo: string; richiesta: string; file: string }[];
    inSospeso(da: string): number;
    spesoNelMese(): number;
  };
  brani(): { id: string; titolo: string; file: string }[];
  pubblica(stato: StatoCrea): void;
  annota(riga: string): void;
  indirizzo(): string;
}

/** Quello che si ricorda tra un'apertura e l'altra: il lavoro in corso, cosi' una chiusura a meta' non fa perdere ne' ripagare niente. */
interface Lavoro {
  richiesta: RichiestaCrea;
  voce: { id: string; nome: string };
  regia: Regia;
  /** Tutte le richieste di Alex su questo video: i numeri scritti qui sono suoi. */
  richieste: string[];
  fileVoce: string | null;
  testoDetto: string | null;
  /** Segnato prima di spendere: se l'app si chiude qui, alla riapertura si recupera invece di rigenerare. */
  generaDa: string | null;
  versione: number;
  fatto: { durata: number; scene: number; modelli: number; finale: boolean } | null;
  avvisi: string[];
}
interface Scelte { voci: { uomo: string | null; donna: string | null }; soglia: number; perVideo: number; perMese: number }

const APEX = { accento: "#FF3A2D", carta: "#F1EEE8", inchiostro: "#0E0D10" };
// La regola di Alex per avere ritagli puliti: fondo verde piatto, luce morbida, niente ombra, dalla vita in su, un gesto solo, camera ferma.
const SU_VERDE = " Solid flat pure chroma-key green background (#00FF00), soft even light, no shadow on the floor or on the background, framed from the waist up with empty space above the head, single subject centered, one clear gesture, static locked camera. No text, no logos, no watermark.";
const LUOGO = " Wide shot of the place, nobody in the foreground, almost static camera. No text, no logos, no watermark.";
const NOMI_DONNA = /^(elena|emily|bella|livia|chloe|sofia|giulia|aria|sarah|alice|laura|jessica|charlotte|matilda|lily|rachel|freya|grace|nicole|serena|mia|emma|olivia|anna|maria|martina|chiara)\b/i;
const PASSI: [PassoCrea["id"], string][] = [
  ["scrivo", "Scrivo il testo e scelgo le scene"], ["costo", "Calcolo il costo"], ["genero", "Genero la voce"], ["tempo", "Metto a tempo voce, musica ed effetti"],
  ["disegno", "Disegno le scene"], ["finale", "Preparo il video in alta qualità"],
];
const richiestaClip = (n: ClipNuova): string => n.richiesta + (n.tipo === "luogo" ? LUOGO : SU_VERDE);
const secondiDa = (t: number): number => Math.round((Date.now() - t) / 100) / 10;

export class Crea {
  private readonly dir: string;
  private readonly lavoroDir: string;
  private readonly python: string;
  private pronto = false;
  private manca: string | null = "Sto controllando il motore video…";
  private l: Lavoro | null = null;
  private scelte: Scelte = { voci: { uomo: null, donna: null }, soglia: 0, perVideo: 0, perMese: 0 };
  private fase: StatoCrea["fase"] = "fermo";
  private messaggio = "";
  private parte = 0;
  private passi: PassoCrea[] = [];
  private preventivo: (Quota & { voce: string | null; elenco: { tipo: TipoClip; descrizione: string }[] }) | null = null;
  private scene: StatoCrea["scene"] = [];
  private finale: StatoCrea["finale"] = { stato: "no", parte: 0 };
  private tempi: StatoCrea["tempi"] = { scrittura: null, higgsfield: null, anteprima: null, finale: null, cambio: null };
  private errore: StatoCrea["errore"] = null;
  private scaricato: string | null = null;
  private scaricaDopo = false;
  private bozza: RichiestaCrea | null = null;
  private elencoVoci: VoceAccount[] = [];
  private saldoNoto: number | null = null;
  private costoClipNoto = 3;
  private giro = 0;
  /** La regia del video che si sta guardando, finche' una modifica non e' arrivata in fondo: se si annulla, si torna a quella. */
  private indietro: { regia: Regia; avvisi: string[]; richieste: string[] } | null = null;
  private figlio: ChildProcess | null = null;
  private ultimoInvio = 0;
  private inizioPasso = 0;

  constructor(private readonly op: OpzioniCrea) {
    this.dir = path.join(op.dati, "crea");
    this.lavoroDir = path.join(this.dir, "lavoro");
    const incluso = path.join(op.risorse, "python", "bin", "python3");
    this.python = op.python || (fs.existsSync(incluso) ? incluso : "python3");
    try { this.scelte = { ...this.scelte, ...(JSON.parse(fs.readFileSync(path.join(this.dir, "scelte.json"), "utf8")) as Partial<Scelte>) }; } catch { /* scelte normali */ }
    try {
      const l = JSON.parse(fs.readFileSync(path.join(this.dir, "ultimo.json"), "utf8")) as Lavoro;
      if (l?.richiesta?.idea && l.regia?.scene?.length) {
        this.l = l; this.bozza = l.richiesta;
        if (l.generaDa) this.errore = { messaggio: "L'app si è chiusa mentre generavo la voce e le clip.", cosaFare: "Quello che era già partito è pagato e non si rifà: premi «Riprendi» e lo recupero.", riprendi: true };
        this.fase = l.generaDa ? "errore" : l.fatto && fs.existsSync(path.join(this.lavoroDir, "anteprima.mp4")) ? "fatto" : "fermo";
        if (this.fase === "fatto") this.finale = { stato: l.fatto!.finale && fs.existsSync(path.join(this.lavoroDir, "finale.mp4")) ? "pronto" : "no", parte: 0 };
      }
    } catch { /* nessun lavoro salvato */ }
    execFile(this.python, ["-I", "-c", "import cv2, numpy, scipy, PIL"], { timeout: 60_000 }, (e) => {
      this.pronto = !e;
      this.manca = e ? "Il motore video non parte su questo computer (manca Python con le sue librerie). Riscarica Apex Cut: nella versione per Mac è già incluso." : null;
      if (e) this.op.annota("crea: python non disponibile");
      this.pubblica(true);
    });
  }

  // ---------- stato ----------

  stato(): StatoCrea {
    const l = this.l, v = l?.versione ?? 0, mostra = this.fase === "fatto" && l?.fatto;
    if (this.op.higgsfield.collegato() && this.elencoVoci.length === 0) void this.caricaVoci();
    return {
      pronto: this.pronto, manca: this.manca, fase: this.fase, messaggio: this.messaggio, parte: this.parte, passi: this.passi,
      richiesta: l && this.fase !== "fermo" ? l.richiesta : this.bozza,
      preventivo: this.preventivo && this.fase === "costo" ? {
        costo: this.preventivo.costo, saldo: this.preventivo.saldo, dopo: this.preventivo.dopo, costoVoce: this.preventivo.costoVoce, costoClip: this.preventivo.costoClip,
        voce: this.preventivo.voce, clip: this.preventivo.elenco, bastano: this.preventivo.costo <= this.preventivo.saldo, riducibile: this.preventivo.elenco.length > 0 && this.op.archivio.elenco().length > 0,
      } : null,
      scene: this.scene,
      video: mostra ? { anteprima: `anteprima.mp4?v=${v}`, finale: this.finale.stato === "pronto" ? `finale.mp4?v=${v}` : null, durata: l!.fatto!.durata, scene: l!.fatto!.scene, modelli: l!.fatto!.modelli, testo: l!.testoDetto ?? "" } : null,
      finale: this.finale, tempi: this.tempi, avvisi: l && this.fase !== "fermo" ? l.avvisi : [], errore: this.errore, scaricato: this.scaricato, scaricaDopo: this.scaricaDopo,
      clip: this.op.archivio.elenco().map((c) => ({ ...c, miniatura: this.op.archivio.miniatura(c.id) !== null })),
      voci: { collegato: this.op.higgsfield.collegato(), uomo: this.scelte.voci.uomo, donna: this.scelte.voci.donna, elenco: this.elencoVoci },
      clienti: this.op.regista.clienti().map((c) => c.nome),
      crediti: { soglia: this.scelte.soglia, perVideo: this.scelte.perVideo, perMese: this.scelte.perMese, spesiNelMese: this.op.higgsfield.spesoNelMese() },
      indirizzo: this.op.indirizzo(),
    };
  }

  private pubblica(subito = false): void {
    const ora = Date.now();
    if (!subito && ora - this.ultimoInvio < 200) return;
    this.ultimoInvio = ora;
    this.op.pubblica(this.stato());
  }

  /** Quando Higgsfield si collega o si scollega: le voci e i tasti cambiano. */
  aggiorna(): void { if (!this.op.higgsfield.collegato()) this.elencoVoci = []; this.pubblica(true); }

  private caricando = false;
  private ultimaProva = 0;
  private async caricaVoci(): Promise<void> {
    if (this.caricando || Date.now() - this.ultimaProva < 30_000) return;
    this.caricando = true; this.ultimaProva = Date.now();
    try { this.elencoVoci = await this.op.higgsfield.voci(); this.pubblica(true); } catch { this.ultimaProva = Date.now() - 26_000; /* si riprova tra qualche secondo */ } finally { this.caricando = false; }
  }

  private salva(): void {
    try {
      fs.mkdirSync(this.dir, { recursive: true });
      if (this.l) { fs.writeFileSync(path.join(this.dir, "ultimo.json.parziale"), JSON.stringify(this.l)); fs.renameSync(path.join(this.dir, "ultimo.json.parziale"), path.join(this.dir, "ultimo.json")); }
      else fs.rmSync(path.join(this.dir, "ultimo.json"), { force: true });
    } catch { this.op.annota("crea: lavoro non salvato"); }
  }

  /** Un file servito alla finestra: solo l'anteprima, il finale, le miniature delle scene e quelle delle clip. */
  file(rel: string): string | null {
    if (rel === "anteprima.mp4" || rel === "finale.mp4") return path.join(this.lavoroDir, rel);
    const mini = /^mini\/([0-9a-f]{6,64}\.jpg)$/.exec(rel);
    if (mini) return path.join(this.lavoroDir, "miniature", mini[1]!);
    const clip = /^clip\/([a-z0-9][a-z0-9-]{0,39})\.jpg$/.exec(rel);
    return clip ? this.op.archivio.miniatura(clip[1]!) : null;
  }

  // ---------- scelte e clip ----------

  scegli(m: { voci?: { uomo?: string | null | undefined; donna?: string | null | undefined } | undefined; soglia?: number | undefined; perVideo?: number | undefined; perMese?: number | undefined }): StatoCrea {
    if (m.voci) this.scelte.voci = { uomo: m.voci.uomo !== undefined ? m.voci.uomo : this.scelte.voci.uomo, donna: m.voci.donna !== undefined ? m.voci.donna : this.scelte.voci.donna };
    if (m.soglia !== undefined) this.scelte.soglia = m.soglia;
    if (m.perVideo !== undefined) this.scelte.perVideo = m.perVideo;
    if (m.perMese !== undefined) this.scelte.perMese = m.perMese;
    try { fs.mkdirSync(this.dir, { recursive: true }); fs.writeFileSync(path.join(this.dir, "scelte.json"), JSON.stringify(this.scelte)); } catch { /* restano in memoria */ }
    return this.stato();
  }

  /** Alex aggiunge le sue clip: si copiano in archivio e, se c'e' la chiave, Claude le guarda e scrive che cosa sono. */
  async aggiungiClip(percorsi: string[]): Promise<StatoCrea & { saltate: string[] }> {
    const saltate: string[] = [], nuove: ClipArchivio[] = [];
    for (const p of percorsi.slice(0, 40)) {
      try { nuove.push(await this.op.archivio.aggiungi(p)); } catch (e) { saltate.push(`${path.basename(p)}: ${e instanceof Error ? e.message : "non letta"}`); }
    }
    this.pubblica(true);
    const mute = nuove.filter((c) => !c.descrizione).map((c) => ({ id: c.id, jpeg: this.op.archivio.immagine(c.id) })).filter((c): c is { id: string; jpeg: Buffer } => c.jpeg !== null);
    if (mute.length && this.op.regista.pronto()) {
      try { for (const d of await this.op.regista.descrivi(mute)) this.op.archivio.modifica(d.id, { tipo: d.tipo, descrizione: d.descrizione }); }
      catch { this.op.annota("crea: clip non descritte"); }
      this.pubblica(true);
    }
    return { ...this.stato(), saltate };
  }

  modificaClip(id: string, m: { tipo?: TipoClip | undefined; descrizione?: string | undefined }): StatoCrea { this.op.archivio.modifica(id, m); return this.stato(); }
  togliClip(id: string): StatoCrea { this.op.archivio.togli(id); return this.stato(); }

  // ---------- i passi ----------

  private note(): ClipNota[] { return this.op.archivio.elenco().map((c) => ({ id: c.id, tipo: c.tipo, descrizione: c.descrizione })); }
  private brani(): { id: string; titolo: string }[] { return this.op.brani().map((b) => ({ id: b.id, titolo: b.titolo })); }

  private passo(id: PassoCrea["id"], testo?: string): void {
    const ora = Date.now();
    for (const p of this.passi) if (p.stato === "ora") { p.stato = "fatto"; p.secondi = Math.round((ora - this.inizioPasso) / 100) / 10; }
    let visto = false;
    for (const p of this.passi) {
      if (p.id === id) { p.stato = "ora"; if (testo) p.testo = testo; visto = true; }
      else if (!visto && p.stato === "dopo") p.stato = "saltato";
    }
    this.inizioPasso = ora; this.parte = 0;
    this.messaggio = this.passi.find((p) => p.id === id)?.testo ?? "";
  }

  private occupato(): boolean { return this.fase === "scrivo" || this.fase === "genero" || this.fase === "disegno"; }

  private controlli(voce = true): void {
    if (this.occupato()) throw new ErroreCrea("Sto già lavorando a un video.", "Aspetta che finisca, oppure premi «Annulla».");
    if (!this.pronto) throw new ErroreCrea("Il motore video non è pronto.", this.manca);
    if (!this.op.regista.pronto()) throw new ErroreCrea("Manca la chiave di Claude.", "Serve per scrivere il testo e scegliere le scene: mettila in Impostazioni → Chiave API.");
    if (voce && !this.op.higgsfield.collegato()) throw new ErroreCrea("Higgsfield non è collegato.", "Serve per la voce: collegalo in Impostazioni → Higgsfield e riprova.");
  }

  /** Lancia un pezzo di lavoro: se nel frattempo Alex annulla o riparte, il risultato si butta. Gli errori diventano un messaggio in chiaro. */
  private avvia(lavoro: (mio: number) => Promise<void>): void {
    const mio = ++this.giro;
    void lavoro(mio).catch((e: unknown) => {
      if (mio !== this.giro) return;
      const x = e as { message?: string; cosaFare?: string | null };
      const noto = e instanceof Error && typeof x.cosaFare !== "undefined";
      if (!noto) this.op.annota(`crea: ${e instanceof Error ? e.name : "errore"} nel passo ${this.passi.find((p) => p.stato === "ora")?.id ?? "?"}`);
      this.fase = "errore"; this.messaggio = "";
      this.errore = { messaggio: noto ? x.message! : "Qualcosa è andato storto mentre preparavo il video.", cosaFare: noto ? x.cosaFare ?? null : "Riprova. Se succede ancora, usa «Copia dettagli errore» nelle Impostazioni.", riprendi: Boolean(this.l?.generaDa) };
      this.pubblica(true);
    });
    this.pubblica(true);
  }

  private async voceDi(genere: GenereVoce): Promise<{ id: string; nome: string }> {
    if (this.elencoVoci.length === 0) this.elencoVoci = await this.op.higgsfield.voci();
    const e = this.elencoVoci, scelta = this.scelte.voci[genere];
    const v = e.find((x) => x.id === scelta)
      ?? (genere === "uomo" ? e.find((x) => x.sua && /alex/i.test(x.nome)) ?? e.find((x) => x.sua) ?? e.find((x) => !NOMI_DONNA.test(x.nome)) : e.find((x) => !x.sua && NOMI_DONNA.test(x.nome)) ?? e.find((x) => !x.sua))
      ?? e[0];
    if (!v) throw new ErroreCrea("Nel tuo account Higgsfield non trovo nessuna voce.", "Apri Higgsfield, controlla le voci e riprova.");
    return { id: v.id, nome: v.nome };
  }

  /** Quante clip nuove ci si puo' permettere: dal saldo, tolta la voce, dentro i tetti decisi da Alex. */
  private maxNuove(): number {
    const saldo = this.saldoNoto ?? 0, clip = Math.max(.5, this.costoClipNoto);
    let crediti = saldo - 1.5;
    if (this.scelte.perVideo > 0) crediti = Math.min(crediti, this.scelte.perVideo - 1.5);
    if (this.scelte.perMese > 0) crediti = Math.min(crediti, this.scelte.perMese - this.op.higgsfield.spesoNelMese() - 1.5);
    return Math.max(0, Math.min(6, Math.floor(crediti / clip)));
  }

  private nuovoLavoro(r: RichiestaCrea): void {
    this.passi = PASSI.map(([id, testo]) => ({ id, testo, stato: "dopo", secondi: null }));
    this.preventivo = null; this.scene = []; this.finale = { stato: "no", parte: 0 }; this.errore = null; this.scaricato = null; this.scaricaDopo = false;
    this.tempi = { scrittura: null, higgsfield: null, anteprima: null, finale: null, cambio: null };
    this.bozza = r;
  }

  /** «Crea il video»: dall'idea al conto. Fin qui non si spende niente su Higgsfield. */
  crea(r: RichiestaCrea, diversa: string | null = null): StatoCrea {
    const idea = r.idea.replace(/\s+/g, " ").trim();
    if (idea.length < 8) throw new ErroreCrea("Scrivi di cosa parla il video.", "Basta una riga, per esempio: «due palestre nella stessa via, una ha la fila, l'altra è vuota, perché?».");
    this.controlli();
    this.fermaFiglio();
    const richiesta = { ...r, idea };
    this.nuovoLavoro(richiesta);
    this.pulisci();
    this.fase = "scrivo"; this.passo("scrivo"); this.indietro = null;
    this.avvia(async (mio) => {
      const t0 = Date.now();
      const [voce, saldo] = await Promise.all([this.voceDi(r.voce), this.op.higgsfield.saldo()]);
      this.saldoNoto = saldo;
      const cliente = this.op.regista.clienti().find((c) => c.nome === r.cliente);
      const archivio = this.note(), maxNuove = this.maxNuove(), brani = this.brani();
      if (archivio.length === 0 && maxNuove === 0) throw new ErroreCrea("Non ho clip da usare e i crediti non bastano per generarle.", "Aggiungi le tue clip con «Le mie clip», oppure ricarica i crediti su Higgsfield. Non metto forme o icone al loro posto.");
      const grezzo = await this.op.regista.scrivi({ idea, durata: r.durata, cliente: r.cliente, preferenze: cliente?.preferenze ?? [], clip: archivio, maxNuove, brani, diversa });
      if (mio !== this.giro) return;
      const regia = sistemaRegia(grezzo, archivio, { idea, maxNuove, brani: brani.map((b) => b.id) });
      this.l = { richiesta, voce, regia, richieste: [], fileVoce: null, testoDetto: null, generaDa: null, versione: (this.l?.versione ?? 0) + 1, fatto: null, avvisi: [...regia.avvisi] };
      if (brani.length === 0) this.l.avvisi.push("Nessuna musica: aggiungi un tuo brano in Impostazioni → Musica e il prossimo video la avrà.");
      this.tempi.scrittura = secondiDa(t0);
      this.salva();
      await this.conto(mio);
    });
    return this.stato();
  }

  /** La voce di questo testo con questa voce e' gia' stata pagata? Allora non si rigenera. */
  private voceGia(testo: string, voce: string): string | null {
    const chiave = crypto.createHash("sha256").update(`${voce}\n${testo}`).digest("hex").slice(0, 24);
    try { const f = fs.readdirSync(path.join(this.dir, "voci")).find((n) => n.startsWith(chiave + ".")); return f ? path.join(this.dir, "voci", f) : null; } catch { return null; }
  }
  private tieniVoce(file: string, testo: string, voce: string): string {
    const chiave = crypto.createHash("sha256").update(`${voce}\n${testo}`).digest("hex").slice(0, 24), dest = path.join(this.dir, "voci", chiave + path.extname(file).toLowerCase());
    fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.copyFileSync(file, dest);
    return dest;
  }

  /** Che cosa manca (voce, clip nuove) e quanto costa. Sotto la soglia di Alex si va avanti da soli, altrimenti si aspetta il suo clic. */
  private async conto(mio: number): Promise<void> {
    const l = this.l!, testo = testoVoce(l.regia);
    if (testo.length > 3000) throw new ErroreCrea("Il testo è troppo lungo per una voce sola.", "Scegli una durata più corta o semplifica l'idea.");
    const gia = this.voceGia(testo, l.voce.id);
    if (gia) { l.fileVoce = gia; l.testoDetto = testo; }
    const nuove = l.regia.nuove;
    if (gia && nuove.length === 0) { this.salva(); return this.disegna(mio, "anteprima"); }
    this.fase = "scrivo"; this.passo("costo"); this.pubblica(true);
    const p = await this.op.higgsfield.preventivo(gia ? null : testo, gia ? null : l.voce.id, nuove.map((n) => ({ richiesta: richiestaClip(n) })));
    if (mio !== this.giro) return;
    this.saldoNoto = p.saldo; if (p.costoClip > 0) this.costoClipNoto = p.costoClip;
    this.preventivo = { ...p, voce: gia ? null : l.voce.nome, elenco: nuove.map((n) => ({ tipo: n.tipo, descrizione: n.descrizione })) };
    const mese = this.scelte.perMese > 0 && this.op.higgsfield.spesoNelMese() + p.costo > this.scelte.perMese;
    if (mese) l.avvisi.push(`Con questo video superi il tetto di ${this.scelte.perMese} crediti al mese che hai deciso.`);
    if (!mese && p.costo <= p.saldo && p.costo <= this.scelte.soglia) return this.genera(mio);
    this.fase = "costo"; this.messaggio = "";
    for (const x of this.passi) if (x.id === "costo") x.testo = "Aspetto il tuo sì sul costo";
    this.pubblica(true);
  }

  /** Il clic su «Genera»: da qui si spendono i crediti mostrati nel conto. */
  conferma(): StatoCrea {
    if (this.fase !== "costo" || !this.preventivo || !this.l) throw new ErroreCrea("Non c'è un costo da confermare.", "Scrivi l'idea e premi «Crea il video».");
    if (this.preventivo.costo > this.preventivo.saldo) throw new ErroreCrea(`Non bastano i crediti: servono ${this.preventivo.costo}, ne hai ${this.preventivo.saldo}.`, "Premi «Riduci il costo» per usare solo le tue clip, oppure ricarica su Higgsfield.");
    this.avvia((mio) => this.genera(mio));
    return this.stato();
  }

  /** «Riduci il costo»: si rifanno i conti usando solo le clip che ci sono gia'. Resta da pagare solo la voce. */
  riduci(): StatoCrea {
    const l = this.l;
    if (this.fase !== "costo" || !l) throw new ErroreCrea("Non c'è un costo da ridurre.");
    const archivio = this.note();
    if (archivio.length === 0) throw new ErroreCrea("Non hai ancora clip tue da usare al posto di quelle nuove.", "Aggiungile con «Le mie clip», oppure genera queste.");
    l.regia = sistemaRegia({ ...this.grezza(l), nuove: [] }, archivio, { idea: this.ideaDi(l), maxNuove: 0, brani: this.brani().map((b) => b.id) });
    l.avvisi = [...l.regia.avvisi, "Costo ridotto: ho usato solo le clip del tuo archivio."];
    this.preventivo = null; this.salva();
    this.avvia((mio) => this.conto(mio));
    return this.stato();
  }

  private ideaDi(l: Lavoro): string { return [l.richiesta.idea, ...l.richieste].join(" "); }
  /** La regia com'e' adesso, in forma grezza (per ripassarla da `sistemaRegia`). */
  private grezza(l: Lavoro): Record<string, unknown> { return { scene: l.regia.scene, chiusura: l.regia.chiusura, nuove: l.regia.nuove, musica: l.regia.musica, volumeMusica: l.regia.volumeMusica }; }

  private async genera(mio: number): Promise<void> {
    const l = this.l!, p = this.preventivo;
    if (!p) throw new ErroreCrea("Il costo è scaduto.", "Premi di nuovo «Crea il video».");
    const testo = testoVoce(l.regia), nuove = [...l.regia.nuove], serveVoce = p.voce !== null, t0 = Date.now();
    this.fase = "genero"; this.preventivo = null;
    this.passo("genero", nuove.length ? `Genero ${serveVoce ? "la voce e " : ""}${nuove.length} clip con Higgsfield` : "Genero la voce con Higgsfield");
    l.generaDa = new Date().toISOString(); this.salva(); this.pubblica(true);
    const g = await this.op.higgsfield.genera(p.id, (fatti, totale) => { if (mio === this.giro) { this.parte = fatti / Math.max(1, totale); this.messaggio = `Higgsfield: ${fatti} di ${totale} pronti`; this.pubblica(); } });
    // da qui tutto quello che e' arrivato e' pagato: si tiene anche se nel frattempo Alex ha premuto Annulla
    await this.incassa(l, testo, nuove, g.voce, g.clip, g.motivi);
    this.tempi.higgsfield = secondiDa(t0);
    if (mio !== this.giro) return;
    if (!l.fileVoce) throw new ErroreCrea("La voce non è arrivata da Higgsfield.", "Premi «Rifai»: prima di generare ti mostro di nuovo il costo.");
    await this.disegna(mio, "anteprima");
  }

  /** Mette al loro posto la voce e le clip arrivate: la voce tra quelle gia' pagate, le clip nell'archivio per sempre. */
  private async incassa(l: Lavoro, testo: string, nuove: ClipNuova[], voce: string | null, clip: (string | null)[], motivi: string[]): Promise<void> {
    // la voce pagata si tiene sempre; si usa subito solo se il testo e' ancora quello (una modifica annullata a meta' torna al testo di prima)
    if (voce) { const f = this.tieniVoce(voce, testo, l.voce.id); if (testoVoce(l.regia) === testo) { l.fileVoce = f; l.testoDetto = testo; } }
    const nomi = new Map<string, string>(); let mancate = 0;
    for (let i = 0; i < nuove.length; i++) {
      const f = clip[i], n = nuove[i]!;
      if (!f) { mancate++; continue; }
      try { nomi.set(n.id, (await this.op.archivio.aggiungi(f, { tipo: n.tipo, descrizione: n.descrizione, origine: "generata", nome: n.descrizione })).id); }
      catch { mancate++; this.op.annota("crea: clip generata non leggibile"); }
    }
    const cambia = (id: string | undefined): string | undefined => (id ? nomi.get(id) ?? id : id);
    const scene = l.regia.scene.map((s) => ({ ...s, clip: cambia(s.clip)!, ...(s.clip2 ? { clip2: cambia(s.clip2) } : {}), ...(s.luogo ? { luogo: cambia(s.luogo) } : {}), ...(s.clips ? { clips: s.clips.map((c) => cambia(c)!) } : {}) }));
    l.generaDa = null;
    try {
      // le clip non arrivate vengono sostituite da clip vere dell'archivio (mai da una grafica) e lo si dice
      l.regia = sistemaRegia({ ...this.grezza(l), scene, nuove: [] }, this.note(), { idea: this.ideaDi(l), maxNuove: 0, brani: this.brani().map((b) => b.id) });
      if (mancate) l.avvisi.push(`${mancate === 1 ? "Una clip non è stata generata" : `${mancate} clip non sono state generate`}${motivi[0] ? `: ${motivi[0].slice(0, 140)}` : "."} ${mancate === 1 ? "Al suo posto ho usato una clip del tuo archivio, non una grafica." : "Al loro posto ho usato clip del tuo archivio, non grafiche."}`);
    } finally { this.salva(); }
  }

  /** Dopo una chiusura a meta': si prende quello che Higgsfield ha gia' fatto e pagato, e si chiede il costo solo di quello che manca. */
  riprendi(): StatoCrea {
    const l = this.l;
    if (!l?.generaDa) throw new ErroreCrea("Non c'è niente da riprendere.");
    this.controlli();
    const sospesi = this.op.higgsfield.inSospeso(l.generaDa);
    if (sospesi > 0) throw new ErroreCrea(`Higgsfield sta ancora finendo ${sospesi === 1 ? "un lavoro già pagato" : `${sospesi} lavori già pagati`}.`, "Aspetta un minuto e premi di nuovo «Riprendi»: non lo rimando, per non pagarlo due volte.");
    this.nuovoLavoro(l.richiesta);
    this.fase = "scrivo"; this.passo("costo", "Recupero quello che è già pagato");
    this.avvia(async (mio) => {
      const pagati = this.op.higgsfield.pagati(l.generaDa!), testo = testoVoce(l.regia), nuove = [...l.regia.nuove];
      const voce = pagati.find((x) => x.tipo === "audio" && x.richiesta === testo.slice(0, 200))?.file ?? null;
      const clip = nuove.map((n) => pagati.find((x) => x.tipo === "clip" && x.richiesta === richiestaClip(n).slice(0, 200))?.file ?? null);
      // le clip non ancora arrivate restano da chiedere: tornano nel conto, col loro costo
      const arrivate = nuove.filter((_, i) => clip[i] !== null), mancanti = nuove.filter((_, i) => clip[i] === null);
      l.regia = { ...l.regia, nuove: arrivate };
      await this.incassa(l, testo, arrivate, voce, clip.filter((c): c is string => c !== null), []);
      if (mancanti.length) l.avvisi.push(`${mancanti.length} clip non erano ancora partite: ho usato clip del tuo archivio.`);
      if (mio !== this.giro) return;
      await this.conto(mio);
    });
    return this.stato();
  }

  // ---------- il motore che disegna ----------

  private ricetta(l: Lavoro): string {
    const clip = this.op.archivio.elenco(), cliente = this.op.regista.clienti().find((c) => c.nome === l.richiesta.cliente);
    const apex = !cliente || /^apex/i.test(cliente.nome);
    const brano = this.op.brani().find((b) => b.id === l.regia.musica);
    const file = path.join(this.lavoroDir, "ricetta.json");
    fs.mkdirSync(this.lavoroDir, { recursive: true });
    fs.writeFileSync(file, JSON.stringify({
      durata: l.richiesta.durata, voce: l.fileVoce,
      clip: { cartella: this.op.archivio.cartella, tipi: Object.fromEntries(clip.map((c) => [c.id, c.tipo])), durate: Object.fromEntries(clip.map((c) => [c.id, c.secondi])) },
      musica: brano ? { file: brano.file, volume: l.regia.volumeMusica } : null,
      colori: { ...APEX, ...(cliente?.colore ? { accento: cliente.colore } : {}) },
      marchio: apex ? { nome: "Apex Media", sito: "infoapex.eu", logo: path.join(this.op.risorse, "film", "apex-logo.svg") } : { nome: cliente.nome, sito: "", logo: cliente.logo },
      caratteri: path.join(this.op.risorse, "font"), chiusura: l.regia.chiusura,
      scene: l.regia.scene.map((s) => ({ voce: s.voce, modello: s.modello, clip: s.clip, clip2: s.clip2 ?? null, luogo: s.luogo ?? null, clips: s.clips ?? null, grande: s.grande, testo: s.testo, fondo: s.fondo, esci: s.esci, forte: s.forte, silenzio: s.silenzio })),
    }));
    return file;
  }

  /** Lancia il motore fisso: prima l'anteprima piccola (540x960), poi il video finale. Le scene gia' disegnate non si rifanno. */
  private disegna(mio: number, cosa: "anteprima" | "finale", cambio: number | null = null): Promise<void> {
    const l = this.l!, anteprima = cosa === "anteprima", t0 = Date.now();
    if (!l.fileVoce || !fs.existsSync(l.fileVoce)) throw new ErroreCrea("Non trovo più la voce di questo video.", "Premi «Rifai».");
    if (anteprima) { this.fase = "disegno"; this.passo("tempo"); this.scene = []; l.fatto = null; l.versione++; }
    else { this.finale = { stato: "in corso", parte: 0 }; this.passo("finale"); }
    const uscita = path.join(this.lavoroDir, anteprima ? "anteprima.mp4" : "finale.mp4");
    fs.rmSync(uscita, { force: true });
    const argomenti = ["-I", path.join(this.op.risorse, "film", "reel.py"), this.ricetta(l), this.lavoroDir, uscita, ...(anteprima ? ["--anteprima"] : []), ...(process.platform === "darwin" ? ["--codifica", "mac"] : [])];
    const figlio = spawn(this.python, argomenti, { stdio: ["ignore", "pipe", "pipe"] });
    this.figlio = figlio;
    let resto = "", coda = "", detto: string | null = null, fine: { durata: number; scene: number; modelli: number; avvisi: string[] } | null = null;
    const riga = (r: string): void => {
      if (mio !== this.giro) return;
      try {
        if (r.startsWith("@passo ")) {
          const p = JSON.parse(r.slice(7)) as { passo: string };
          if (anteprima && p.passo === "video") this.passo("disegno");
        } else if (r.startsWith("@scena ")) {
          const p = JSON.parse(r.slice(7)) as { n: number; di: number; miniatura: string | null };
          if (anteprima && Number.isInteger(p.n) && p.di <= 80) {
            while (this.scene.length < p.di) this.scene.push({ n: this.scene.length + 1, miniatura: null });
            this.scene[p.n - 1] = { n: p.n, miniatura: p.miniatura ? path.basename(p.miniatura) : null };
            this.messaggio = `Disegno le scene: ${this.scene.filter((s) => s.miniatura).length} di ${p.di}`;
          }
        } else if (r.startsWith("@avanzamento ")) {
          const p = JSON.parse(r.slice(13)) as { fatti: number; totale: number };
          const q = p.fatti / Math.max(1, p.totale);
          if (anteprima) this.parte = q; else this.finale = { stato: "in corso", parte: q };
        } else if (r.startsWith("@finito ")) fine = JSON.parse(r.slice(8)) as typeof fine;
        else if (r.startsWith("@errore ")) detto = r.slice(8, 300);
      } catch { /* riga non prevista */ }
      this.pubblica();
    };
    figlio.stdout!.on("data", (d: Buffer) => { resto += d.toString("utf8"); const righe = resto.split("\n"); resto = righe.pop() ?? ""; righe.forEach(riga); });
    figlio.stderr!.on("data", (d: Buffer) => { coda = (coda + d.toString("utf8")).slice(-600); });
    return new Promise<void>((ok, no) => {
      const chiuso = (codice: number | null): void => {
        if (this.figlio === figlio) this.figlio = null;
        if (mio !== this.giro) return ok();
        if (codice !== 0 || !fine || !fs.existsSync(uscita)) {
          // nel registro solo l'ultima riga tecnica, senza percorsi ne' testi
          this.op.annota(`crea: motore ${cosa} errore ${codice ?? "?"} ${(coda.trim().split("\n").pop() ?? "").replace(/\/[^\s'"]+/g, "…").slice(0, 160)}`);
          if (anteprima) return no(new ErroreCrea(detto ?? "Non sono riuscito a disegnare il video.", "Premi «Rifai». Se succede ancora, usa «Copia dettagli errore» nelle Impostazioni."));
          this.finale = { stato: "errore", parte: 0 };
          for (const p of this.passi) if (p.stato === "ora") p.stato = "saltato";
          this.pubblica(true);
          return ok();
        }
        if (anteprima) {
          l.fatto = { durata: fine.durata, scene: fine.scene, modelli: fine.modelli, finale: false };
          for (const a of fine.avvisi) if (!l.avvisi.includes(a)) l.avvisi.push(a);
          this.tempi.anteprima = secondiDa(t0);
          if (cambio !== null) this.tempi.cambio = secondiDa(cambio);
          this.fase = "fatto"; this.messaggio = ""; this.indietro = null; this.salva();
          // il video si vede subito; intanto parte da solo quello in alta qualita'
          let poi: Promise<void> | null = null;
          try { poi = this.disegna(mio, "finale"); } catch { this.finale = { stato: "errore", parte: 0 }; }
          this.pubblica(true);
          return ok(poi ?? undefined);
        }
        l.fatto = { ...l.fatto!, finale: true };
        this.tempi.finale = secondiDa(t0); this.finale = { stato: "pronto", parte: 1 };
        for (const p of this.passi) if (p.stato === "ora") { p.stato = "fatto"; p.secondi = this.tempi.finale; }
        this.salva();
        if (this.scaricaDopo) { this.scaricaDopo = false; try { this.scarica(); } catch { /* lo dice il tasto */ } }
        this.pubblica(true);
        ok();
      };
      figlio.on("close", chiuso);
      figlio.on("error", () => chiuso(-1));
    });
  }

  private fermaFiglio(): void {
    const f = this.figlio;
    this.figlio = null;
    f?.kill("SIGTERM");
  }

  /** Via i pezzi di scena e le voci di giorni fa: i ritagli delle clip restano, cosi' non si rifanno mai. */
  private pulisci(): void {
    const vecchi = (cartella: string, giorni: number): void => {
      try { for (const n of fs.readdirSync(cartella)) { const f = path.join(cartella, n); if (Date.now() - fs.statSync(f).mtimeMs > giorni * 864e5) fs.rmSync(f, { force: true }); } } catch { /* cartella non ancora creata */ }
    };
    vecchi(path.join(this.lavoroDir, "scene"), 2); vecchi(path.join(this.lavoroDir, "miniature"), 2); vecchi(path.join(this.dir, "voci"), 30);
  }

  // ---------- dopo il video ----------

  /** «Cambia qualcosa»: una riga di testo. Si ridisegnano solo le scene toccate; la voce si rigenera solo se cambiano le parole. */
  cambia(testo: string): StatoCrea {
    const l = this.l, richiesta = testo.replace(/\s+/g, " ").trim();
    if (!l?.fatto || this.fase !== "fatto") throw new ErroreCrea("Non c'è un video da cambiare.", "Prima crea un video.");
    if (richiesta.length < 3) throw new ErroreCrea("Scrivi che cosa vuoi cambiare.", "Per esempio: «la terza scena più corta», «cambia la parola grande», «musica più forte».");
    this.controlli(false);
    this.giro++; this.fermaFiglio();
    const inizio = Date.now(), prima = testoVoce(l.regia);
    this.indietro ??= { regia: l.regia, avvisi: [...l.avvisi], richieste: [...l.richieste] };
    this.passi = PASSI.map(([id, t]) => ({ id, testo: id === "scrivo" ? "Applico la modifica" : t, stato: "dopo", secondi: null }));
    this.errore = null; this.scaricato = null; this.scaricaDopo = false; this.finale = { stato: "no", parte: 0 }; this.tempi = { ...this.tempi, cambio: null, anteprima: null, finale: null, higgsfield: null };
    this.fase = "scrivo"; this.passo("scrivo");
    this.avvia(async (mio) => {
      const archivio = this.note(), brani = this.brani(), maxNuove = this.maxNuove();
      const risposta = await this.op.regista.cambia(l.regia, richiesta, { clip: archivio, maxNuove, brani });
      if (mio !== this.giro) return;
      l.richieste.push(richiesta);
      const regia = sistemaRegia(applicaCambi(l.regia, risposta), archivio, { idea: this.ideaDi(l), maxNuove, brani: brani.map((b) => b.id) });
      l.regia = regia; l.avvisi = [...regia.avvisi];
      this.salva();
      // stesse parole e nessuna clip nuova: si ridisegna subito, e il tempo del cambio e' quello che conta
      if (testoVoce(regia) === prima && regia.nuove.length === 0) return this.disegna(mio, "anteprima", inizio);
      await this.conto(mio);
    });
    return this.stato();
  }

  /** «Rifai»: stessa idea, un'altra versione. La voce nuova si paga: prima si vede il costo. */
  rifai(): StatoCrea {
    const l = this.l;
    if (!l) throw new ErroreCrea("Non c'è un video da rifare.");
    this.giro++; this.fermaFiglio();
    if (this.occupato()) this.fase = "fermo";
    return this.crea(l.richiesta, l.regia.scene[0]?.voce ?? null);
  }

  /** «Scarica»: una copia del video finale nella cartella Download. Se non e' ancora pronto, parte appena lo e'. */
  scarica(): StatoCrea {
    const l = this.l;
    if (!l?.fatto) throw new ErroreCrea("Non c'è un video da scaricare.");
    if (this.finale.stato !== "pronto") {
      if (this.finale.stato === "errore") throw new ErroreCrea("Il video in alta qualità non è riuscito.", "Premi «Rifai».");
      this.scaricaDopo = true;
      return this.finale.stato === "no" && !this.figlio ? this.finisci() : this.stato();
    }
    const d = new Date(), due = (x: number): string => String(x).padStart(2, "0");
    const base = l.richiesta.idea.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "reel";
    const dest = path.join(this.op.scaricati, `ApexCut-${base}-${d.getFullYear()}${due(d.getMonth() + 1)}${due(d.getDate())}-${due(d.getHours())}${due(d.getMinutes())}${due(d.getSeconds())}.mp4`);
    try { fs.mkdirSync(this.op.scaricati, { recursive: true }); fs.copyFileSync(path.join(this.lavoroDir, "finale.mp4"), dest); }
    catch { throw new ErroreCrea("Non sono riuscito a salvare il video nella cartella Download.", "Controlla lo spazio libero sul Mac e riprova."); }
    this.scaricato = dest;
    this.pubblica(true);
    return this.stato();
  }

  /** «Annulla» e «Modifica»: si ferma tutto e si torna all'idea (o al video di prima, se c'era). Quello gia' pagato resta. */
  annulla(): StatoCrea {
    this.giro++; this.fermaFiglio();
    this.preventivo = null; this.errore = null; this.messaggio = "";
    if (this.indietro && this.l) { this.l.regia = this.indietro.regia; this.l.avvisi = this.indietro.avvisi; this.l.richieste = this.indietro.richieste; this.l.generaDa = null; this.indietro = null; this.salva(); }
    const visto = this.l?.fatto && fs.existsSync(path.join(this.lavoroDir, "anteprima.mp4"));
    this.fase = visto ? "fatto" : "fermo";
    if (this.finale.stato === "in corso") this.finale = { stato: "no", parte: 0 };
    this.pubblica(true);
    return this.stato();
  }

  /** «Nuovo video»: si torna alla schermata dell'idea. */
  nuovo(): StatoCrea {
    this.giro++; this.fermaFiglio();
    this.preventivo = null; this.errore = null; this.messaggio = ""; this.fase = "fermo"; this.bozza = null; this.scaricaDopo = false;
    this.pubblica(true);
    return this.stato();
  }

  /** Il finale non c'e' (app riaperta, o annullato): lo si rifa' senza ridisegnare l'anteprima. */
  finisci(): StatoCrea {
    if (this.fase !== "fatto" || !this.l?.fatto || this.figlio || this.finale.stato === "pronto") return this.stato();
    this.passi = PASSI.map(([id, testo]) => ({ id, testo, stato: id === "finale" ? "dopo" : "fatto", secondi: null }));
    this.avvia((mio) => this.disegna(mio, "finale"));
    return this.stato();
  }

  ferma(): void { this.fermaFiglio(); }
}
