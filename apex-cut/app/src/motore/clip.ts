// L'archivio delle clip: persone e oggetti su fondo verde, luoghi a tutto schermo. Le clip si copiano qui una volta
// (gli originali non si toccano) e da qui le prende il motore dello stile. Ogni clip ha un tipo e una descrizione:
// e' quello che legge l'agente per decidere quale usare in una scena.
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import type { TipoClip } from "../core/regia";

export interface ClipArchivio {
  id: string;
  /** Nome del file dentro la cartella dell'archivio. */
  file: string;
  tipo: TipoClip;
  descrizione: string;
  secondi: number;
  /** "mia" = caricata da Alex, "generata" = fatta con Higgsfield dopo il suo si'. */
  origine: "mia" | "generata";
  quando: string;
}

export class ErroreClip extends Error {
  constructor(messaggio: string, readonly cosaFare: string | null = null) { super(messaggio); this.name = "ErroreClip"; }
}

const VIDEO = [".mp4", ".mov", ".m4v", ".webm"];
// Le otto clip del pacchetto di Alex: riconosciute dal nome, cosi' non deve descriverle a mano.
const NOTE: Record<string, { tipo: TipoClip; descrizione: string }> = {
  chef: { tipo: "persona", descrizione: "pizzaiolo col grembiule nero che fa volare l'impasto e ride" },
  empty: { tipo: "luogo", descrizione: "ristorante elegante vuoto di sera, un cameriere solo al banco" },
  full: { tipo: "luogo", descrizione: "pizzeria piena di gente che brinda, cameriere sorridente con due pizze" },
  nope: { tipo: "persona", descrizione: "ragazzo riccio con la camicia a righe che guarda il telefono, poco convinto" },
  pizza: { tipo: "oggetto", descrizione: "trancio di pizza con la mozzarella che fila" },
  sad: { tipo: "persona", descrizione: "titolare coi baffi e il grembiule blu che guarda l'orologio, preoccupato" },
  win: { tipo: "persona", descrizione: "titolare coi baffi e il grembiule blu che esulta a braccia conserte, contento" },
  wow: { tipo: "persona", descrizione: "ragazzo riccio con la camicia a righe che guarda il telefono, stupito e contento" },
};

function lancia(programma: string, argomenti: string[]): Promise<Buffer> {
  return new Promise((ok, no) => execFile(programma, argomenti, { encoding: "buffer", maxBuffer: 8 * 1024 * 1024, timeout: 60_000 }, (e, out) => (e ? no(e) : ok(out))));
}

export class ArchivioClip {
  readonly cartella: string;
  private readonly indice: string;
  private readonly miniature: string;
  private clip: ClipArchivio[] = [];

  constructor(dati: string) {
    this.cartella = path.join(dati, "clip");
    this.indice = path.join(this.cartella, "archivio.json");
    this.miniature = path.join(this.cartella, "miniature");
    try {
      const l = JSON.parse(fs.readFileSync(this.indice, "utf8")) as ClipArchivio[];
      if (Array.isArray(l)) this.clip = l.filter((c) => c && typeof c.id === "string" && /^[a-z0-9][a-z0-9-]{0,39}$/.test(c.id) && typeof c.file === "string" && path.basename(c.file) === c.file);
    } catch { /* archivio nuovo */ }
  }

  /** Solo le clip il cui file c'e' ancora. */
  elenco(): ClipArchivio[] { return this.clip.filter((c) => fs.existsSync(path.join(this.cartella, c.file))); }

  private salva(): void {
    fs.mkdirSync(this.cartella, { recursive: true });
    fs.writeFileSync(`${this.indice}.parziale`, JSON.stringify(this.clip, null, 1)); fs.renameSync(`${this.indice}.parziale`, this.indice);
  }

  /** La miniatura di una clip in elenco (l'id non e' un percorso). */
  miniatura(id: string): string | null {
    const f = path.join(this.miniature, `${id}.jpg`);
    return this.clip.some((c) => c.id === id) && fs.existsSync(f) ? f : null;
  }

  private nuovoId(nome: string): string {
    let base = nome.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 28) || "clip";
    if (/^n\d{1,2}$/.test(base)) base = `clip-${base}`;      // "n1", "n2"… sono i nomi provvisori delle clip da generare
    let id = base, k = 2;
    while (this.clip.some((c) => c.id === id)) id = `${base}-${k++}`;
    return id;
  }

  /** Copia una clip in archivio: controlla che sia un video, misura quanto dura, guarda se e' su fondo verde, fa la miniatura. */
  async aggiungi(percorso: string, dati: { tipo?: TipoClip; descrizione?: string; origine?: ClipArchivio["origine"]; nome?: string } = {}): Promise<ClipArchivio> {
    const est = path.extname(percorso).toLowerCase(), nome = dati.nome?.split(/\s+/).slice(0, 4).join(" ") || path.basename(percorso, path.extname(percorso));
    if (!path.isAbsolute(percorso) || !VIDEO.includes(est) || !fs.existsSync(percorso) || !fs.statSync(percorso).isFile()) throw new ErroreClip(`«${path.basename(percorso)}» non è un video che posso usare.`, "Servono clip video: mp4, mov, m4v o webm.");
    if (fs.statSync(percorso).size > 600 * 1024 * 1024) throw new ErroreClip(`«${path.basename(percorso)}» è troppo grande.`, "Le clip durano pochi secondi: tagliala prima di aggiungerla.");
    let secondi = 0;
    try {
      const p = JSON.parse((await lancia("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_type:format=duration", "-of", "json", percorso])).toString("utf8")) as { streams?: unknown[]; format?: { duration?: string } };
      secondi = Number(p.format?.duration ?? 0);
      if (!p.streams?.length || !(secondi > .3)) throw new Error("senza video");
    } catch { throw new ErroreClip(`Non riesco a leggere «${path.basename(percorso)}».`, "Il file è rovinato o non è un video."); }
    const meta = Math.max(0, Math.min(secondi * .4, secondi - .1));
    // fondo verde? guardo il bordo di un fotogramma rimpicciolito
    let verde = false;
    try {
      const W = 36, H = 64, px = await lancia("ffmpeg", ["-v", "error", "-ss", meta.toFixed(2), "-i", percorso, "-frames:v", "1", "-vf", `scale=${W}:${H}`, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]);
      let bordo = 0, verdi = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (x > 1 && x < W - 2 && y > 1 && y < H * .5) continue;      // conta i lati e la fascia alta, dove la persona non arriva
        if (y >= H * .5 && x > 1 && x < W - 2) continue;
        const i = (y * W + x) * 3, r = px[i]!, g = px[i + 1]!, b = px[i + 2]!;
        bordo++; if (g > 110 && g > r * 1.35 && g > b * 1.35) verdi++;
      }
      verde = bordo > 0 && verdi / bordo > .6;
    } catch { /* resta "luogo" */ }
    const nota = NOTE[nome.toLowerCase()];
    const id = this.nuovoId(nome), file = `${id}${est}`;
    fs.mkdirSync(this.miniature, { recursive: true });
    fs.copyFileSync(percorso, path.join(this.cartella, file));
    try { await lancia("ffmpeg", ["-v", "error", "-y", "-ss", meta.toFixed(2), "-i", percorso, "-frames:v", "1", "-vf", "scale=270:-2", "-q:v", "5", path.join(this.miniature, `${id}.jpg`)]); } catch { /* senza miniatura si vede il nome */ }
    const c: ClipArchivio = {
      id, file, secondi: Math.round(secondi * 100) / 100, origine: dati.origine ?? "mia", quando: new Date().toISOString(),
      tipo: dati.tipo ?? nota?.tipo ?? (verde ? "persona" : "luogo"),
      descrizione: (dati.descrizione ?? nota?.descrizione ?? "").slice(0, 160),
    };
    this.clip.push(c); this.salva();
    return c;
  }

  modifica(id: string, m: { tipo?: TipoClip | undefined; descrizione?: string | undefined }): void {
    const c = this.clip.find((x) => x.id === id);
    if (!c) throw new ErroreClip("Questa clip non è più in archivio.");
    if (m.tipo) c.tipo = m.tipo;
    if (m.descrizione !== undefined) c.descrizione = m.descrizione.replace(/\s+/g, " ").trim().slice(0, 160);
    this.salva();
  }

  /** Toglie la clip dall'archivio (la copia dell'app: l'originale di Alex resta dov'era). */
  togli(id: string): void {
    const c = this.clip.find((x) => x.id === id);
    if (!c) return;
    this.clip = this.clip.filter((x) => x.id !== id);
    fs.rmSync(path.join(this.cartella, c.file), { force: true }); fs.rmSync(path.join(this.miniature, `${id}.jpg`), { force: true });
    this.salva();
  }

  /** La miniatura come JPEG, per farla descrivere all'agente. */
  immagine(id: string): Buffer | null {
    const f = this.miniatura(id);
    try { return f ? fs.readFileSync(f) : null; } catch { return null; }
  }
}
