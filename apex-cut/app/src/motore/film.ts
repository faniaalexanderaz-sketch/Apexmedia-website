// Il reel fatto col motore del kit di Alex (Python + OpenCV): dal testo, dalla voce e dalle clip al video finito.
// Qui si tiene la bozza (testo e file scelti), si lancia il lavoro e si legge l'avanzamento. I file restano dove sono: non si copiano ne' si toccano.
import { spawn, execFile, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export type TipoClip = "persona" | "ambiente";
interface Bozza { testo: string; voce: string | null; clip: { file: string; tipo: TipoClip }[]; musica: string | null; logo: string | null; marchio: string; chiusura: string }
export interface LavoroFilm {
  stato: "fermo" | "in corso" | "finito" | "errore" | "annullato";
  /** Da 0 a 1 su tutto il lavoro. */
  parte: number;
  testo: string;
  anteprima: boolean;
  /** Nome del file finito (sta in Filmati/Apex Cut/Reel). */
  risultato: string | null;
  secondi: number | null;
  durata: number | null;
  inquadrature: number | null;
  avvisi: string[];
  errore: string | null;
}
/** Il percorso automatico: idea -> copione -> preventivo -> (clic) -> voce e immagini -> montaggio. */
export interface Automatico {
  fase: "fermo" | "scrivo" | "conto" | "pronto" | "genero" | "errore";
  messaggio: string;
  /** Voce + immagini: costo in crediti, saldo e quanto resta. Si genera solo dopo il clic. */
  preventivo: { id: string; richiesta: string; costo: number; saldo: number; dopo: number } | null;
  immagini: number;
  errore: string | null; cosaFare: string | null;
}
export interface StatoFilm {
  auto: Automatico;
  /** Il motore video e' pronto su questo computer. Se no, `manca` dice cosa fare. */
  pronto: boolean;
  manca: string | null;
  bozza: { testo: string; voce: string | null; clip: { nome: string; tipo: TipoClip }[]; musica: string | null; logo: string | null; marchio: string; chiusura: string };
  lavoro: LavoroFilm;
  /** I reel gia' fatti, dal piu' recente. */
  fatti: { nome: string; quando: number; megabyte: number }[];
  cartella: string;
  /** Indirizzo locale da cui la finestra puo' vedere un reel finito: aggiungere il nome del file. */
  indirizzo: string;
}

export class ErroreFilm extends Error {
  constructor(message: string, readonly cosaFare: string | null = null) { super(message); }
}

const VIDEO = [".mp4", ".mov", ".m4v", ".webm", ".mkv"], FOTO = [".png", ".jpg", ".jpeg", ".webp"], AUDIO = [".mp3", ".wav", ".m4a", ".aac"];
const FERMO: LavoroFilm = { stato: "fermo", parte: 0, testo: "", anteprima: false, risultato: null, secondi: null, durata: null, inquadrature: null, avvisi: [], errore: null };
// quanto pesa ogni passo sul totale: il video e' quasi tutto
const PASSI: Record<string, [number, number]> = { clip: [0, .25], voce: [.25, .03], regia: [.28, .02], audio: [.3, .05], video: [.35, .65] };

export interface OpzioniFilm {
  dati: string; risorse: string; cartellaProgetti: string;
  /** Il Python da usare, se non e' quello incluso nell'app. */
  python?: string | null;
  pubblica: (stato: StatoFilm) => void;
  /** Chi scrive il copione (Claude) e chi genera voce e immagini (Higgsfield). */
  scrivi: (idea: string) => Promise<{ righe: string[]; clip: { tipo: TipoClip; richiesta: string }[]; chiusura: string }>;
  preventivo: (testo: string, voce: string, foto: { tipo: TipoClip; richiesta: string }[]) => Promise<{ id: string; richiesta: string; costo: number; saldo: number; dopo: number }>;
  genera: (id: string, suPasso: (fatti: number, totale: number) => void) => Promise<{ voce: string; foto: { file: string; tipo: TipoClip }[]; saltate: string[] }>;
  annota: (riga: string) => void;
  indirizzo: () => string;
}

export class Film {
  private bozza: Bozza = { testo: "", voce: null, clip: [], musica: null, logo: null, marchio: "APEX MEDIA", chiusura: "" };
  private lavoro: LavoroFilm = { ...FERMO };
  private auto: Automatico = { fase: "fermo", messaggio: "", preventivo: null, immagini: 0, errore: null, cosaFare: null };
  private giro = 0;
  private ultimo: { voce: string; clip: { tipo: TipoClip; richiesta: string }[] } | null = null;
  private figlio: ChildProcess | null = null;
  private pronto = false;
  private manca: string | null = "Sto controllando il motore video…";
  private readonly python: string;
  private readonly dir: string;
  private ultimoInvio = 0;

  constructor(private readonly op: OpzioniFilm) {
    this.dir = path.join(op.dati, "film");
    const incluso = path.join(op.risorse, "python", "bin", "python3");
    this.python = op.python || (fs.existsSync(incluso) ? incluso : "python3");
    try {
      const b = JSON.parse(fs.readFileSync(path.join(this.dir, "bozza.json"), "utf8")) as Partial<Bozza>;
      this.bozza = { ...this.bozza, ...b, clip: Array.isArray(b.clip) ? b.clip.filter((c) => c && typeof c.file === "string" && (c.tipo === "persona" || c.tipo === "ambiente")) : [] };
    } catch { /* nessuna bozza salvata */ }
    this.controlla();
  }

  /** Il motore video ha bisogno di Python con quattro librerie: lo provo una volta all'avvio. */
  private controlla(): void {
    execFile(this.python, ["-I", "-c", "import cv2, numpy, scipy, PIL"], { timeout: 60_000 }, (e) => {
      this.pronto = !e;
      this.manca = e ? "Il motore video non parte su questo computer (manca Python con le sue librerie). Riscarica Apex Cut: nella versione per Mac è già incluso." : null;
      if (e) this.op.annota("film: python non disponibile");
      this.pubblica(true);
    });
  }

  private get cartellaReel(): string { return path.join(this.op.cartellaProgetti, "Reel"); }

  private fatti(): StatoFilm["fatti"] {
    try {
      return fs.readdirSync(this.cartellaReel).filter((n) => n.endsWith(".mp4") && !n.includes(".parziale") && !n.includes(".pezzo"))
        .map((n) => { const s = fs.statSync(path.join(this.cartellaReel, n)); return { nome: n, quando: s.mtimeMs, megabyte: Math.round(s.size / 1e5) / 10 }; })
        .sort((a, b) => b.quando - a.quando).slice(0, 30);
    } catch { return []; }
  }

  /** Solo i reel in elenco: il nome non e' un percorso. */
  file(nome: string): string | null {
    return this.fatti().some((f) => f.nome === nome) ? path.join(this.cartellaReel, nome) : null;
  }

  stato(): StatoFilm {
    const b = this.bozza, n = (f: string | null): string | null => (f ? path.basename(f) : null);
    return {
      auto: this.auto, pronto: this.pronto, manca: this.manca,
      bozza: { testo: b.testo, voce: n(b.voce), clip: b.clip.map((c) => ({ nome: path.basename(c.file), tipo: c.tipo })), musica: n(b.musica), logo: n(b.logo), marchio: b.marchio, chiusura: b.chiusura },
      lavoro: this.lavoro, fatti: this.fatti(), cartella: this.cartellaReel, indirizzo: this.op.indirizzo(),
    };
  }

  private pubblica(subito = false): void {
    const ora = Date.now();
    if (!subito && ora - this.ultimoInvio < 250) return;
    this.ultimoInvio = ora;
    this.op.pubblica(this.stato());
  }

  private salva(): void {
    fs.mkdirSync(this.dir, { recursive: true });
    fs.writeFileSync(path.join(this.dir, "bozza.json"), JSON.stringify(this.bozza));
    this.pubblica(true);
  }

  scrivi(m: { testo?: string | undefined; marchio?: string | undefined; chiusura?: string | undefined }): StatoFilm {
    const cambiato = m.testo !== undefined && m.testo !== this.bozza.testo;
    if (m.testo !== undefined) this.bozza.testo = m.testo;
    // testo corretto dopo il preventivo: la voce deve dire il testo nuovo, quindi il costo si richiede di nuovo
    if (cambiato && this.auto.fase === "pronto" && this.ultimo) {
      const mio = ++this.giro, u = this.ultimo;
      this.auto = { ...this.auto, fase: "conto", messaggio: "Ricalcolo il costo col testo nuovo…", preventivo: null };
      void (async () => {
        const p = await this.op.preventivo(this.testoDaDire(), u.voce, u.clip);
        if (mio === this.giro) { this.auto = { ...this.auto, fase: "pronto", messaggio: "", preventivo: p }; this.pubblica(true); }
      })().catch((e) => { if (mio === this.giro) this.fallito(e); });
    }
    if (m.marchio !== undefined) this.bozza.marchio = m.marchio;
    if (m.chiusura !== undefined) this.bozza.chiusura = m.chiusura;
    this.salva();
    return this.stato();
  }

  /** Il testo da far dire alla voce: le frasi di seguito, senza gli asterischi delle parole grandi. */
  testoDaDire(): string {
    const t = this.bozza.testo.split("\n").map((r) => r.replace(/\*/g, "").trim()).filter(Boolean).join("\n");
    if (t.length < 3) throw new ErroreFilm("Manca il testo della voce.", "Scrivi prima il testo: una frase per riga.");
    if (t.length > 3000) throw new ErroreFilm("Il testo è troppo lungo per una voce sola.", "Accorcialo sotto i 3000 caratteri.");
    return t;
  }

  aggiungi(cosa: "voce" | "clip" | "musica" | "logo", percorsi: string[], tipo: TipoClip = "persona"): StatoFilm {
    const ammesse = cosa === "clip" ? [...VIDEO, ...FOTO] : cosa === "logo" ? [".png"] : AUDIO;
    const buoni = percorsi.filter((p) => path.isAbsolute(p) && ammesse.includes(path.extname(p).toLowerCase()) && fs.existsSync(p) && fs.statSync(p).isFile());
    if (buoni.length === 0) throw new ErroreFilm("Non posso usare questo file.", cosa === "logo" ? "Il logo deve essere un PNG con fondo trasparente." : cosa === "clip" ? "Servono video (mp4, mov) o foto (png, jpg)." : "Serve un file audio (mp3, wav, m4a).");
    if (cosa === "clip") {
      for (const f of buoni) if (this.bozza.clip.length < 24 && !this.bozza.clip.some((c) => c.file === f)) this.bozza.clip.push({ file: f, tipo });
    } else this.bozza[cosa] = buoni[0]!;
    this.salva();
    return this.stato();
  }

  togli(cosa: "voce" | "clip" | "musica" | "logo", indice = 0): StatoFilm {
    if (cosa === "clip") this.bozza.clip.splice(indice, 1); else this.bozza[cosa] = null;
    this.salva();
    return this.stato();
  }

  tipo(indice: number, tipo: TipoClip): StatoFilm {
    const c = this.bozza.clip[indice];
    if (c) c.tipo = tipo;
    this.salva();
    return this.stato();
  }

  crea(anteprima: boolean): StatoFilm {
    if (this.figlio) throw new ErroreFilm("Sto già creando un reel.", "Aspetta che finisca, oppure annullalo.");
    if (!this.pronto) throw new ErroreFilm("Il motore video non è pronto.", this.manca);
    const b = this.bozza, righe = b.testo.split("\n").map((r) => r.trim()).filter(Boolean);
    if (righe.length === 0) throw new ErroreFilm("Manca il testo della voce.", "Scrivi il testo: una frase per riga.");
    const clip = b.clip.filter((c) => fs.existsSync(c.file));
    // niente forme al posto delle clip: senza clip il reel non si fa
    if (clip.length === 0) throw new ErroreFilm("Mancano le clip.", "Aggiungi almeno una clip o una foto: persone su fondo verde, oppure ambienti a tutto schermo.");
    for (const f of [b.voce, b.musica, b.logo]) if (f && !fs.existsSync(f)) throw new ErroreFilm(`Non trovo più «${path.basename(f)}».`, "Sceglilo di nuovo: forse è stato spostato.");
    const lavoro = path.join(this.dir, "lavoro");
    fs.mkdirSync(lavoro, { recursive: true }); fs.mkdirSync(this.cartellaReel, { recursive: true });
    const font = path.join(this.op.risorse, "font");
    const ricetta = path.join(lavoro, "ricetta.json");
    fs.writeFileSync(ricetta, JSON.stringify({
      testo: righe, voce: b.voce, clip, musica: b.musica, logo: b.logo, marchio: b.marchio.trim().slice(0, 24), chiusura: b.chiusura.trim().slice(0, 22),
      caratteri: { grande: path.join(font, "archivo-black.ttf"), piccolo: path.join(font, "bricolage-grotesque-extrabold.ttf") },
    }));
    const base = (righe[0] ?? "reel").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "reel";
    const d = new Date(), due = (x: number): string => String(x).padStart(2, "0");
    const nome = `${base}-${d.getFullYear()}${due(d.getMonth() + 1)}${due(d.getDate())}-${due(d.getHours())}${due(d.getMinutes())}${due(d.getSeconds())}${anteprima ? "-anteprima" : ""}.mp4`;
    const uscita = path.join(this.cartellaReel, nome), inizio = Date.now();
    this.lavoro = { ...FERMO, stato: "in corso", testo: "Preparo…", anteprima };
    const figlio = spawn(this.python, ["-I", path.join(this.op.risorse, "film", "fai.py"), ricetta, lavoro, uscita, "--scala", anteprima ? "0.5" : "1"], { stdio: ["ignore", "pipe", "pipe"] });
    this.figlio = figlio;
    let resto = "", passo = "clip", coda = "";
    const riga = (r: string): void => {
      try {
        if (r.startsWith("@passo ")) { const p = JSON.parse(r.slice(7)) as { passo: string; parte: number; testo: string }; passo = p.passo; const [da, quanto] = PASSI[passo] ?? [0, 0]; this.lavoro.parte = da + quanto * p.parte; this.lavoro.testo = p.testo; }
        else if (r.startsWith("@avanzamento ")) { const p = JSON.parse(r.slice(13)) as { fatti: number; totale: number }; const [da, quanto] = PASSI["video"]!; this.lavoro.parte = da + quanto * (p.fatti / Math.max(1, p.totale)); this.lavoro.testo = `Giro il video: ${Math.round(100 * p.fatti / Math.max(1, p.totale))}%`; }
        else if (r.startsWith("@fatto ")) { const p = JSON.parse(r.slice(7)) as { durata: number; inquadrature: number; avvisi: string[] }; this.lavoro.durata = p.durata; this.lavoro.inquadrature = p.inquadrature; this.lavoro.avvisi = p.avvisi.slice(0, 10); }
        else if (r.startsWith("@errore ")) this.lavoro.errore = r.slice(8, 300);
      } catch { /* riga non prevista */ }
      this.pubblica();
    };
    figlio.stdout!.on("data", (d: Buffer) => { resto += d.toString("utf8"); const righe = resto.split("\n"); resto = righe.pop() ?? ""; righe.forEach(riga); });
    figlio.stderr!.on("data", (d: Buffer) => { coda = (coda + d.toString("utf8")).slice(-600); });
    const fine = (codice: number | null): void => {
      if (this.figlio !== figlio) return;
      this.figlio = null;
      if (this.lavoro.stato === "annullato") { /* gia' detto */ }
      else if (codice === 0 && fs.existsSync(uscita)) this.lavoro = { ...this.lavoro, stato: "finito", parte: 1, testo: "Fatto", risultato: nome, secondi: Math.round((Date.now() - inizio) / 1000) };
      else {
        // nel registro va solo l'ultima riga tecnica, senza percorsi ne' testi
        this.op.annota(`film: errore ${codice ?? "?"} ${(coda.trim().split("\n").pop() ?? "").replace(/\/[^\s'"]+/g, "…").slice(0, 160)}`);
        this.lavoro = { ...this.lavoro, stato: "errore", errore: this.lavoro.errore ?? "Non sono riuscito a creare il reel.", testo: "" };
      }
      for (const f of fs.existsSync(this.cartellaReel) ? fs.readdirSync(this.cartellaReel) : []) if (f.startsWith(nome + ".")) fs.rmSync(path.join(this.cartellaReel, f), { force: true });
      this.pubblica(true);
    };
    figlio.on("close", fine);
    figlio.on("error", () => fine(-1));
    this.pubblica(true);
    return this.stato();
  }

  private fallito(e: unknown): void {
    const x = e as { message?: string; cosaFare?: string | null };
    const noto = e instanceof Error && typeof x.cosaFare !== "undefined";
    if (!noto) this.op.annota(`film: automatico ${e instanceof Error ? e.name : "errore"}`);
    this.auto = { ...this.auto, fase: "errore", messaggio: "", errore: noto ? x.message! : "Qualcosa è andato storto mentre preparavo il video.", cosaFare: noto ? x.cosaFare ?? null : "Riprova." };
    this.pubblica(true);
  }

  /** Dall'idea al preventivo: Claude scrive voce e immagini, Higgsfield dice quanto costa. Non spende crediti. */
  autoPrepara(idea: string, voce: string): StatoFilm {
    if (this.figlio || this.auto.fase === "scrivo" || this.auto.fase === "conto" || this.auto.fase === "genero") throw new ErroreFilm("Sto già lavorando a un reel.", "Aspetta che finisca, oppure annullalo.");
    if (!this.pronto) throw new ErroreFilm("Il motore video non è pronto.", this.manca);
    const mio = ++this.giro;
    this.auto = { fase: "scrivo", messaggio: "Scrivo il testo e scelgo le immagini…", preventivo: null, immagini: 0, errore: null, cosaFare: null };
    void (async () => {
      const c = await this.op.scrivi(idea);
      if (mio !== this.giro) return;
      this.bozza.testo = c.righe.join("\n"); this.bozza.chiusura = c.chiusura || this.bozza.chiusura;
      this.auto = { ...this.auto, fase: "conto", messaggio: "Chiedo il costo a Higgsfield…", immagini: c.clip.length };
      this.salva();
      this.ultimo = { voce, clip: c.clip };
      const p = await this.op.preventivo(this.testoDaDire(), voce, c.clip);
      if (mio !== this.giro) return;
      this.auto = { ...this.auto, fase: "pronto", messaggio: "", preventivo: p };
      this.pubblica(true);
    })().catch((e) => { if (mio === this.giro) this.fallito(e); });
    this.pubblica(true);
    return this.stato();
  }

  /** Dopo il clic sul preventivo: genera voce e immagini, le mette nel reel e lo monta. */
  autoVai(): StatoFilm {
    const p = this.auto.preventivo;
    if (this.auto.fase !== "pronto" || !p) throw new ErroreFilm("Non c'è un preventivo da confermare.", "Scrivi l'idea e premi «Prepara il video».");
    const mio = ++this.giro;
    this.auto = { ...this.auto, fase: "genero", messaggio: "Genero la voce e le immagini…", preventivo: null };
    void (async () => {
      const g = await this.op.genera(p.id, (fatti, totale) => { this.auto = { ...this.auto, messaggio: `Genero la voce e le immagini: ${fatti} di ${totale}` }; this.pubblica(); });
      // i file generati sono pagati: entrano nella bozza anche se nel frattempo e' stato premuto Annulla
      this.bozza.voce = g.voce; this.bozza.clip = g.foto.map((f) => ({ file: f.file, tipo: f.tipo }));
      this.salva();
      if (mio !== this.giro) return;
      this.auto = { fase: "fermo", messaggio: "", preventivo: null, immagini: 0, errore: null, cosaFare: null };
      this.crea(false);
      if (g.saltate.length) { this.lavoro.avvisi = [`${g.saltate.length} immagini non generate: ${g.saltate[0]}`]; this.pubblica(true); }
    })().catch((e) => { if (mio === this.giro) this.fallito(e); });
    this.pubblica(true);
    return this.stato();
  }

  autoAnnulla(): StatoFilm {
    this.giro++;
    this.auto = { fase: "fermo", messaggio: "", preventivo: null, immagini: 0, errore: null, cosaFare: null };
    this.pubblica(true);
    return this.stato();
  }

  annulla(): StatoFilm {
    if (this.figlio) { this.lavoro = { ...this.lavoro, stato: "annullato", testo: "Annullato" }; this.figlio.kill("SIGTERM"); }
    this.pubblica(true);
    return this.stato();
  }

  ferma(): void { this.figlio?.kill("SIGTERM"); }
}
