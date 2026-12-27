// La libreria musicale di Alex: solo brani suoi, ognuno con la sua licenza.
// I file che aggiunge vengono copiati nella cartella dell'app (gli originali non si toccano);
// di ogni brano si misura il ritmo, cosi' i tagli possono cadere sulla battuta.
import { execFile } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { analizza } from "../audio/ritmo";
import { leggi } from "./media";

export const GENERI = ["elettronica", "house", "hip hop", "trap", "rock", "cinematica", "pop", "funk", "ambient", "altro"] as const;

export const Brano = z.object({
  id: z.string().regex(/^b[0-9a-f]{10}$/),
  titolo: z.string().min(1).max(120),
  genere: z.enum(GENERI),
  /** Da dove viene il diritto di usarlo (abbonamento, acquisto, autore...). Vuoto = avviso prima di esportare. */
  licenza: z.string().max(300),
  /** Nome del file dentro la cartella della libreria. */
  file: z.string().regex(/^b[0-9a-f]{10}\.[a-z0-9]{2,4}$/),
  secondi: z.number().min(0),
  bpm: z.number().min(0),
  primo: z.number().min(0),
  /** Falso se il battito non e' chiaro: i tagli non vengono agganciati. */
  ritmoSicuro: z.boolean(),
});
export type Brano = z.infer<typeof Brano>;

const HZ = 11025;
const ESTENSIONI = new Set([".mp3", ".wav", ".m4a", ".aac"]);

/** Il suono del brano in mono, per misurare il ritmo (al massimo i primi 90 secondi). */
function suono(file: string): Promise<Float32Array> {
  return new Promise((ok, no) => {
    execFile("ffmpeg", ["-v", "error", "-t", "90", "-i", file, "-vn", "-ac", "1", "-ar", String(HZ), "-f", "f32le", "-"], { encoding: "buffer", maxBuffer: 1 << 26 }, (errore, uscita) => {
      if (errore) return no(new Error("Non riesco a leggere il suono del brano."));
      ok(new Float32Array(uscita.buffer, uscita.byteOffset, Math.floor(uscita.byteLength / 4)).slice());
    });
  });
}

export class ErroreMusica extends Error {
  constructor(messaggio: string, readonly cosaFare: string | null = null) { super(messaggio); }
}

export class Musica {
  private readonly indice: string;

  constructor(private readonly cartella: string) {
    this.indice = path.join(cartella, "brani.json");
  }

  elenco(): Brano[] {
    try {
      const grezzo = z.array(Brano).safeParse(JSON.parse(fs.readFileSync(this.indice, "utf8")));
      return grezzo.success ? grezzo.data.filter((b) => fs.existsSync(path.join(this.cartella, b.file))) : [];
    } catch { return []; }
  }

  trova(id: string): Brano | null { return this.elenco().find((b) => b.id === id) ?? null; }

  /** Percorso del file di un brano, o null se non e' in libreria. Non esce mai dalla cartella della libreria. */
  file(id: string): string | null {
    const b = this.trova(id);
    return b ? path.join(this.cartella, b.file) : null;
  }

  private salva(brani: Brano[]): void {
    fs.mkdirSync(this.cartella, { recursive: true });
    const provvisorio = `${this.indice}.tmp`;
    fs.writeFileSync(provvisorio, JSON.stringify(brani, null, 2));
    fs.renameSync(provvisorio, this.indice);
  }

  /** Copia il file in libreria e ne misura durata e ritmo. L'originale resta dov'e'. */
  async aggiungi(origine: string): Promise<Brano> {
    const est = path.extname(origine).toLowerCase();
    if (!ESTENSIONI.has(est)) throw new ErroreMusica("Questo file non è un brano che so leggere.", "Usa un file MP3, WAV, M4A o AAC.");
    const info = await leggi(origine);
    if (info.tipo !== "audio" || info.secondi < 5) throw new ErroreMusica("Questo file non sembra un brano musicale.", "Serve un file audio di almeno 5 secondi.");
    const id = `b${crypto.createHash("sha1").update(fs.readFileSync(origine)).digest("hex").slice(0, 10)}`;
    const gia = this.trova(id);
    if (gia) return gia; // lo stesso file aggiunto due volte resta uno solo
    const file = `${id}${est}`;
    fs.mkdirSync(this.cartella, { recursive: true });
    fs.copyFileSync(origine, path.join(this.cartella, file));
    const ritmo = analizza(await suono(origine), HZ);
    const titolo = path.basename(origine, path.extname(origine)).replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120) || "Brano";
    const brano: Brano = {
      id, titolo, genere: "altro", licenza: "", file, secondi: Math.round(info.secondi * 100) / 100,
      bpm: ritmo?.bpm ?? 0, primo: ritmo?.primo ?? 0, ritmoSicuro: ritmo?.sicuro ?? false,
    };
    this.salva([...this.elenco(), brano]);
    return brano;
  }

  modifica(id: string, modifiche: Partial<Pick<Brano, "titolo" | "genere" | "licenza">>): Brano {
    const brani = this.elenco();
    const b = brani.find((x) => x.id === id);
    if (!b) throw new ErroreMusica("Questo brano non è più in libreria.");
    Object.assign(b, Brano.pick({ titolo: true, genere: true, licenza: true }).partial().parse(modifiche));
    this.salva(brani);
    return b;
  }

  /** Toglie il brano dalla libreria (la copia dell'app, non il file originale di Alex). */
  rimuovi(id: string): void {
    const brani = this.elenco();
    const b = brani.find((x) => x.id === id);
    if (!b) return;
    this.salva(brani.filter((x) => x.id !== id));
    fs.rmSync(path.join(this.cartella, b.file), { force: true });
  }
}

/**
 * Tre brani da far ascoltare, di genere diverso. Preferisce quelli con licenza scritta e ritmo chiaro;
 * `esclusi` serve per "cambia musica": non ripropone quello che c'e' gia'.
 */
export function treProposte<T extends { id: string; titolo: string; genere: string; licenza: string; ritmoSicuro: boolean }>(brani: T[], esclusi: string[] = []): T[] {
  const voto = (b: T): number => (b.licenza.trim() ? 2 : 0) + (b.ritmoSicuro ? 1 : 0);
  const candidati = brani.filter((b) => !esclusi.includes(b.id)).sort((a, b) => voto(b) - voto(a) || a.titolo.localeCompare(b.titolo, "it"));
  const scelti: T[] = [];
  for (const b of candidati) if (scelti.length < 3 && !scelti.some((s) => s.genere === b.genere)) scelti.push(b);
  for (const b of candidati) if (scelti.length < 3 && !scelti.includes(b)) scelti.push(b); // se i generi non bastano, completo comunque
  return scelti;
}
