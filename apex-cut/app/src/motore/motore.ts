// Il motore interno: tiene il progetto aperto, esegue i comandi, salva, serve l'anteprima,
// prepara i media ed esporta. Gira in un processo separato dalla finestra.
import { spawn, type ChildProcess } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { avvisiEsportazione, comandoSulRitmo, mettiMusica, type AvvisoEsportazione } from "../agente/musica";
import { controlla } from "../agente/qualita";
import type { RuoloCursore } from "../agente/strumenti";
import { compila, type OpzioniCompila } from "../core/compila";
import { ErroreComando, type Comando, type Esito } from "../core/comandi";
import { Richiesta, type ErroreLeggibile, type Evento, type Lavoro, type Risposta, type Sistema, type StatoParlato, type StatoProgetto, type VoceElenco } from "../core/protocollo";
import { progettoVuoto, type Media, type Progetto } from "../core/schema";
import { annulla, fai, nuovaStoria, puoAnnullare, puoRipetere, ripeti, type Storia } from "../core/storia";
import { Agente, ErroreAgenteLeggibile } from "./agente";
import { apri, creaCartelle, ErroreArchivio, FILE_PROGETTO, salva, salvaVersione, spazioOccupato, svuotaCache } from "./archivio";
import { copiaLogo } from "./loghi";
import { creaProxy, ErroreMedia, haCodificaHardware, leggi, versione, type InfoMedia } from "./media";
import { ErroreMusica, GENERI, Musica, treProposte, type Brano } from "./musica";
import { preparaVoce } from "./voce";
import { portaAlVolume } from "./volume";
import { srt } from "../core/sottotitoli";
import { ErroreTrascrizione, MODELLI, scaricaModello, trascrivi, trovaWhisper, type Modello, type QualeModello } from "./trascrivi";
import { allineaEffetti } from "../agente/effetti";
import { comandiStile, stileDi } from "../scena/stili";
import { suona, wav, type Effetto } from "../audio/effetti";
import { mettiVoce, togliVoce } from "../agente/voce";
import { ErroreHiggsfield, Higgsfield, leggiConfig } from "./higgsfield";
import { ErroreFilm, Film } from "./film";
import { Crea, ErroreCrea } from "./crea";
import { ArchivioClip, ErroreClip } from "./clip";
import { ErroreRegia } from "../core/regia";

export interface OpzioniMotore {
  /** Dove stanno i progetti (sul Mac: Filmati/Apex Cut). */
  cartellaProgetti: string;
  /** Cartella con font e file inclusi nell'app. */
  risorse: string;
  /** File gsap.min.js da servire alle scene. */
  gsap: string;
  /** Comando per lanciare la CLI di HyperFrames: [programma, ...argomenti]. */
  hyperframes: { programma: string; argomenti: string[]; ambiente?: Record<string, string> };
  /** Cartella dei dati dell'app: impostazioni dell'agente e conto delle spese. Mai la chiave. */
  dati: string;
  /** Cartella della libreria musicale (i brani di Alex, copiati qui). Se manca: dentro `dati`. */
  musica?: string;
  /** Cartella dei loghi dei clienti (file ufficiali caricati da Alex). Se manca: dentro `dati`. */
  loghi?: string;
  /** Higgsfield: come aprire il browser e come consegnare i segreti al processo principale. Senza, resta spento. */
  higgsfield?: { apri: (indirizzo: string) => void; salva: (segreti: string | null) => void; indirizzoProva?: string | null };
  /** Il Python del motore video, se non e' quello incluso nell'app (solo prove e sviluppo). */
  python?: string | null;
  /** La cartella Download del Mac: li' finiscono i reel scaricati. Se manca: dentro i progetti. */
  scaricati?: string;
  /** Solo per le prove: finto server di Claude sul computer stesso. */
  indirizzoProva?: string | null;
  /** Il programma whisper.cpp, se non va cercato nel sistema; la cartella dei modelli (se manca: dentro `dati`). */
  whisper?: string | null;
  modelli?: string;
  /** Solo per le prove: da dove scaricare i modelli e quali. */
  origineModelli?: string;
  elencoModelli?: Record<QualeModello, Modello>;
  invia: (evento: Evento) => void;
}

const OGNI_QUANTI_VERSIONE = 20;
const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mp4": "video/mp4", ".webm": "video/webm", ".mov": "video/quicktime",
  ".m4a": "audio/mp4", ".aac": "audio/aac", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf",
  ".png": "image/png", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
};
const FONT_INCLUSI: OpzioniCompila["font"] = [
  { famiglia: "Anton", peso: 400, url: "font/anton-latin-400-normal.woff2", formato: "woff2" },
  { famiglia: "Plus Jakarta Sans", peso: 300, url: "font/plus-jakarta-sans-latin-300-normal.woff2", formato: "woff2" },
  { famiglia: "Plus Jakarta Sans", peso: 700, url: "font/plus-jakarta-sans-latin-700-normal.woff2", formato: "woff2" },
];

function leggibile(e: unknown): ErroreLeggibile {
  if (e instanceof ErroreComando) return { messaggio: e.message, cosaFare: null };
  if (e instanceof ErroreAgenteLeggibile) return { messaggio: e.message, cosaFare: e.cosaFare };
  if (e instanceof ErroreFotogrammi) return { messaggio: e.message, cosaFare: null };
  if (e instanceof ErroreHiggsfield) return { messaggio: e.message, cosaFare: e.cosaFare };
  if (e instanceof ErroreFilm) return { messaggio: e.message, cosaFare: e.cosaFare };
  if (e instanceof ErroreCrea || e instanceof ErroreClip || e instanceof ErroreRegia) return { messaggio: e.message, cosaFare: e.cosaFare };
  if (e instanceof ErroreArchivio || e instanceof ErroreMedia || e instanceof ErroreMusica || e instanceof ErroreTrascrizione) return { messaggio: e.message, cosaFare: e.cosaFare || null };
  return { messaggio: "Qualcosa non ha funzionato.", cosaFare: "Riprova. Se succede ancora, usa \"Copia dettagli errore\" nelle Impostazioni e incollali a Claude." };
}

/** Nome di cartella sicuro: tiene lettere accentate e spazi, toglie cio' che il disco non accetta. */
/** Copia di lavoro di un originale: clone senza spazio dove il disco lo permette, altrimenti copia vera dopo aver controllato lo spazio. */
function copiaDiLavoro(origine: string, dest: string, nome: string): void {
  try { fs.copyFileSync(origine, dest, fs.constants.COPYFILE_FICLONE_FORCE); return; } catch { /* disco senza cloni o disco diverso */ }
  const serve = fs.statSync(origine).size;
  const libero = fs.statfsSync(path.dirname(dest));
  if (serve + 1_000_000_000 > libero.bavail * libero.bsize) {
    throw new ErroreMedia(`Non c'è abbastanza spazio per preparare "${nome}".`, `Servono circa ${(serve / 1e9 + 1).toFixed(1)} GB liberi. Libera spazio (Impostazioni → Svuota cache) e riprova.`);
  }
  fs.copyFileSync(origine, dest);
}

/** I fotogrammi chiesti dall'agente non sono arrivati. Il messaggio torna all'agente, che si regola. */
export class ErroreFotogrammi extends Error {
  constructor(messaggio: string) { super(messaggio); this.name = "ErroreFotogrammi"; }
}

export function nomeCartella(nome: string): string {
  return nome.normalize("NFC").replace(/[\/\\:*?"<>|\u0000-\u001f]/g, " ").replace(/\s+/g, " ").replace(/^\.+/, "").trim().slice(0, 60) || "Progetto";
}

export class Motore {
  private storia: Storia | null = null;
  private cartella = "";
  private revisione = 0;
  private avviso: string | null = null;
  private dalUltimaVersione = 0;
  private readonly segreto = crypto.randomBytes(24).toString("hex");
  private server: http.Server | null = null;
  private porta = 0;
  private cachePagina: { revisione: number; html: string } | null = null;
  private lavori: Lavoro[] = [];
  private coda: Promise<void> = Promise.resolve();
  private fermi = new Map<string, () => void>();
  private nLavoro = 0;
  /** Ultimi errori, senza contenuti dei clienti: solo tipo di operazione e messaggio. */
  readonly registroErrori: string[] = [];

  readonly agente: Agente;
  readonly musica: Musica;
  readonly higgsfield: Higgsfield;
  readonly film: Film;
  readonly crea: Crea;
  readonly clip: ArchivioClip;
  private readonly cartellaMusica: string;
  private readonly cartellaLoghi: string;

  constructor(private readonly op: OpzioniMotore) {
    this.agente = new Agente(
      { dati: op.dati, risorse: op.risorse, indirizzoProva: op.indirizzoProva ?? null, pubblica: (stato) => op.invia({ tipo: "agente", stato }) },
      {
        doc: () => this.storia?.doc ?? null,
        cartella: () => this.cartella,
        comando: (comando, gruppo, ruolo) => this.comandoAgente(comando, gruppo, ruolo),
        fotogrammi: (secondi) => this.fotogrammi(secondi),
        registraErrore: (riga) => this.annota(riga),
        musica: { elenco: () => this.musica.elenco(), file: (id) => this.musica.file(id), proposte: (esclusi) => treProposte(this.musica.elenco(), esclusi) },
        cartellaLoghi: () => this.cartellaLoghi,
        effetto: (tipo) => this.fileEffetto(tipo),
      },
    );
    this.cartellaLoghi = op.loghi ?? path.join(op.dati, "loghi");
    this.cartellaMusica = op.musica ?? path.join(op.dati, "musica");
    this.musica = new Musica(this.cartellaMusica);
    this.film = new Film({
      dati: op.dati, risorse: op.risorse, cartellaProgetti: op.cartellaProgetti, python: op.python ?? null,
      pubblica: (stato) => op.invia({ tipo: "film", stato }), annota: (riga) => this.annota(riga),
      scrivi: (idea) => this.agente.scriviReel(idea),
      preventivo: (testo, voce, foto) => this.higgsfield.preventivoPacchetto(testo, voce, foto),
      genera: (id, suPasso) => this.higgsfield.generaPacchetto(id, suPasso),
      indirizzo: () => `http://127.0.0.1:${this.porta}/${this.segreto}/reel/`,
    });
    const cfg = leggiConfig(path.join(op.risorse, "higgsfield.json"));
    this.higgsfield = new Higgsfield({
      dati: op.dati, config: op.higgsfield?.indirizzoProva ? { ...cfg, indirizzo: op.higgsfield.indirizzoProva } : cfg,
      apri: (u) => op.higgsfield?.apri(u), salva: (s) => op.higgsfield?.salva(s),
      pubblica: (stato) => { op.invia({ tipo: "higgsfield", stato }); this.crea?.aggiorna(); }, annota: (riga) => this.annota(riga),
    });
    this.clip = new ArchivioClip(op.dati);
    this.crea = new Crea({
      dati: op.dati, risorse: op.risorse, python: op.python ?? null, scaricati: op.scaricati ?? path.join(op.cartellaProgetti, "Reel"), archivio: this.clip,
      regista: {
        pronto: () => this.agente.haChiave(),
        scrivi: (r) => this.agente.scriviRegia(r),
        cambia: (regia, richiesta, r) => this.agente.cambiaRegia(regia, richiesta, r),
        descrivi: (clip) => this.agente.descriviClip(clip),
        clienti: () => this.agente.clienti().map((c) => ({ nome: c.nome, preferenze: c.preferenze, colore: c.colore ?? null, logo: c.loghi[0] ? path.join(this.cartellaLoghi, c.loghi[0].file) : null })),
      },
      higgsfield: {
        collegato: () => this.higgsfield.stato().collegato,
        saldo: () => this.higgsfield.leggiSaldo(),
        voci: () => this.higgsfield.voci(),
        preventivo: (testo, voce, clip) => this.higgsfield.preventivoReel(testo, voce, clip),
        genera: (id, suPasso) => this.higgsfield.generaReel(id, suPasso),
        pagati: (da) => this.higgsfield.pagati(da),
        inSospeso: (da) => this.higgsfield.inSospeso(da),
        spesoNelMese: () => this.higgsfield.spesoNelMese(),
      },
      brani: () => this.musica.elenco().map((b) => ({ id: b.id, titolo: b.titolo, file: this.musica.file(b.id) ?? "" })).filter((b) => b.file),
      pubblica: (stato) => op.invia({ tipo: "crea", stato }), annota: (riga) => this.annota(riga),
      indirizzo: () => `http://127.0.0.1:${this.porta}/${this.segreto}/crea/`,
    });
  }

  /** La libreria musicale e l'indirizzo da cui la finestra puo' ascoltare un brano. */
  private libreriaMusica(): { brani: Brano[]; ascolto: string; generi: readonly string[] } {
    return { brani: this.musica.elenco(), ascolto: `http://127.0.0.1:${this.porta}/${this.segreto}/musica/`, generi: GENERI };
  }

  private async aggiungiBrani(percorsi: string[]): Promise<ReturnType<Motore["libreriaMusica"]> & { saltati: string[] }> {
    const saltati: string[] = [];
    for (const p of percorsi) {
      try { await this.musica.aggiungi(p); } catch (e) { saltati.push(`${path.basename(p)}: ${e instanceof Error ? e.message : "non letto"}`); }
    }
    return { ...this.libreriaMusica(), saltati };
  }

  /** Metto io un brano nel progetto (tasto «Usa questo»): un solo Annulla lo toglie. */
  private async usaBrano(id: string): Promise<{ titolo: string }> {
    const brano = this.musica.trova(id), file = this.musica.file(id);
    if (!brano || !file) throw new ErroreComando("Questo brano non è più in libreria.");
    const gruppo = `musica-${crypto.randomBytes(4).toString("hex")}`;
    await mettiMusica(() => this.aperta().doc, (c) => { const { storia, esito } = fai(this.aperta(), c, { autore: "utente", gruppo, quando: new Date().toISOString() }); this.cambia(storia); return esito; }, brano, file);
    return { titolo: brano.titolo };
  }

  // ---------- voce registrata ----------

  /** Una registrazione arrivata dal microfono: pulita, salvata nel progetto e messa sulla sua scena. Un solo Annulla la toglie. */
  private async salvaVoce(scena: string, audio: Uint8Array): Promise<{ secondi: number; allungata: boolean }> {
    this.aperta();
    const cartella = this.cartella;
    const voce = await preparaVoce(cartella, audio);
    if (this.cartella !== cartella || !this.storia) throw new ErroreComando("Nel frattempo il progetto è stato chiuso."); // la registrazione resta nella sua cartella
    const gruppo = `voce-${crypto.randomBytes(4).toString("hex")}`;
    const r = await mettiVoce(() => this.aperta().doc, (c) => { const { storia, esito } = fai(this.aperta(), c, { autore: "utente", gruppo, quando: new Date().toISOString() }); this.cambia(storia); return esito; }, scena, voce);
    return { secondi: voce.secondi, allungata: r.allungata };
  }

  private async viaVoce(scena: string | null): Promise<{ tolte: number }> {
    const gruppo = `voce-${crypto.randomBytes(4).toString("hex")}`;
    return { tolte: await togliVoce(() => this.aperta().doc, (c) => { const { storia, esito } = fai(this.aperta(), c, { autore: "utente", gruppo, quando: new Date().toISOString() }); this.cambia(storia); return esito; }, scena) };
  }

  private sulRitmo(): { fatto: boolean; motivo?: string; spostati?: number } {
    const r = comandoSulRitmo(this.aperta().doc);
    if ("motivo" in r) return { fatto: false, motivo: r.motivo };
    if (r.spostati) this.comando(r.comando);
    return { fatto: true, spostati: r.spostati };
  }

  private avvisi(): AvvisoEsportazione[] {
    const musica = this.cartellaMusica + path.sep, loghi = this.cartellaLoghi + path.sep;
    // licenza e motivo si leggono come sono scritti ADESSO nelle Impostazioni, non com'erano quando il file e' entrato nel progetto
    return avvisiEsportazione(this.aperta().doc, (file) => {
      if (file.startsWith(musica)) return this.musica.trova(path.basename(file, path.extname(file)))?.licenza ?? null;
      if (file.startsWith(loghi)) return this.agente.loghi().find((l) => l.file === path.basename(file))?.motivo ?? null;
      return undefined;
    });
  }

  /** Copia nel kit del cliente i loghi scelti da Alex. I file non vengono toccati ne' ridisegnati. */
  private async aggiungiLoghi(cliente: string, percorsi: string[]): Promise<{ aggiunti: number; saltati: string[] }> {
    const saltati: string[] = [];
    let aggiunti = 0;
    for (const p of percorsi) {
      try { this.agente.aggiungiLogo(cliente, await copiaLogo(this.cartellaLoghi, p)); aggiunti++; }
      catch (e) { saltati.push(`${path.basename(p)}: ${e instanceof Error && (e instanceof ErroreMedia || e instanceof ErroreAgenteLeggibile) ? e.message : "non letto"}`); }
    }
    return { aggiunti, saltati };
  }

  private annota(riga: string): void {
    this.registroErrori.push(riga);
    if (this.registroErrori.length > 100) this.registroErrori.shift();
  }

  async avvia(): Promise<void> {
    fs.mkdirSync(this.op.cartellaProgetti, { recursive: true });
    this.server = http.createServer((req, res) => void this.servi(req, res));
    await new Promise<void>((ok) => this.server!.listen(0, "127.0.0.1", ok));
    this.porta = (this.server.address() as { port: number }).port;
  }

  async ferma(): Promise<void> {
    for (const f of this.fermi.values()) f();
    this.film.ferma(); this.crea.ferma();
    await new Promise<void>((ok) => (this.server ? this.server.close(() => ok()) : ok()));
  }

  /** Punto d'ingresso unico: ogni richiesta viene validata prima di fare qualsiasi cosa. */
  async gestisci(grezzo: unknown): Promise<Risposta> {
    const letto = Richiesta.safeParse(grezzo);
    if (!letto.success) return { ok: false, errore: { messaggio: "Richiesta non valida.", cosaFare: null } };
    const r = letto.data;
    try {
      switch (r.tipo) {
        case "sistema": return { ok: true, dati: await this.sistema() };
        case "progetti.elenco": return { ok: true, dati: this.elenco() };
        case "progetti.nuovo": return { ok: true, dati: this.nuovo(r.nome, r) };
        case "progetti.apri": return { ok: true, dati: this.apri(r.cartella) };
        case "progetti.chiudi": this.storia = null; this.cartella = ""; this.agente.cambiaProgetto(); this.op.invia({ tipo: "stato", stato: null }); return { ok: true, dati: null };
        case "comando": return { ok: true, dati: await this.comandoMio(r.comando, r.gruppo) };
        case "stile.applica": return { ok: true, dati: await this.applicaStile(r.stile) };
        case "annulla": this.cambia(annulla(this.aperta())); return { ok: true, dati: null };
        case "ripeti": this.cambia(ripeti(this.aperta())); return { ok: true, dati: null };
        case "media.importa": return { ok: true, dati: this.importa(r.percorsi) };
        case "parlato.stato": return { ok: true, dati: this.statoParlato() };
        case "parlato.imposta": this.scriviParlato({ ...(r.modello ? { modello: r.modello } : {}), ...(r.dizionario ? { dizionario: [...new Set(r.dizionario)] } : {}) }); return { ok: true, dati: this.statoParlato() };
        case "parlato.scarica": return { ok: true, dati: this.scaricaModello(r.modello) };
        case "parlato.trascrivi": return { ok: true, dati: this.trascrivi(r.media, r.modello) };
        case "sottotitoli.srt": return { ok: true, dati: this.scriviSrt(r.media) };
        case "lavoro.annulla": this.fermi.get(r.lavoro)?.(); return { ok: true, dati: null };
        case "esporta": return { ok: true, dati: this.esporta() };
        case "agente.stato": return { ok: true, dati: this.agente.stato() };
        case "crea.stato": return { ok: true, dati: this.crea.stato() };
        case "crea.vai": return { ok: true, dati: this.crea.crea({ idea: r.idea, durata: r.durata, voce: r.voce, cliente: r.cliente }) };
        case "crea.conferma": return { ok: true, dati: this.crea.conferma() };
        case "crea.riduci": return { ok: true, dati: this.crea.riduci() };
        case "crea.annulla": return { ok: true, dati: this.crea.annulla() };
        case "crea.nuovo": return { ok: true, dati: this.crea.nuovo() };
        case "crea.riprendi": return { ok: true, dati: this.crea.riprendi() };
        case "crea.cambia": return { ok: true, dati: this.crea.cambia(r.testo) };
        case "crea.rifai": return { ok: true, dati: this.crea.rifai() };
        case "crea.scarica": return { ok: true, dati: this.crea.scarica() };
        case "crea.scelte": return { ok: true, dati: this.crea.scegli({ voci: r.voci, soglia: r.soglia, perVideo: r.perVideo, perMese: r.perMese }) };
        case "crea.clip.aggiungi": return { ok: true, dati: await this.crea.aggiungiClip(r.percorsi) };
        case "crea.clip.modifica": return { ok: true, dati: this.crea.modificaClip(r.id, { tipo: r.genere, descrizione: r.descrizione }) };
        case "crea.clip.togli": return { ok: true, dati: this.crea.togliClip(r.id) };
        case "film.stato": return { ok: true, dati: this.film.stato() };
        case "film.scrivi": return { ok: true, dati: this.film.scrivi({ testo: r.testo, marchio: r.marchio, chiusura: r.chiusura }) };
        case "film.aggiungi": return { ok: true, dati: this.film.aggiungi(r.cosa, r.percorsi, r.genere ?? "persona") };
        case "film.togli": return { ok: true, dati: this.film.togli(r.cosa, r.indice ?? 0) };
        case "film.genere": return { ok: true, dati: this.film.tipo(r.indice, r.genere) };
        case "film.crea": return { ok: true, dati: this.film.crea(r.anteprima) };
        case "film.auto.prepara": return { ok: true, dati: this.film.autoPrepara(r.idea, r.voce) };
        case "film.auto.vai": return { ok: true, dati: this.film.autoVai() };
        case "film.auto.annulla": return { ok: true, dati: this.film.autoAnnulla() };
        case "film.voci": return { ok: true, dati: await this.higgsfield.voci() };
        case "film.voce.preventivo": return { ok: true, dati: await this.higgsfield.preventivoVoce(this.film.testoDaDire(), r.voce) };
        case "film.voce.genera": { const g = await this.higgsfield.generaVoce(r.preventivo); return { ok: true, dati: this.film.aggiungi("voce", [g.file]) }; }
        case "film.annulla": return { ok: true, dati: this.film.annulla() };
        case "higgsfield.stato": return { ok: true, dati: this.higgsfield.stato() };
        case "higgsfield.collega": void this.higgsfield.collega(); return { ok: true, dati: this.higgsfield.stato() };
        case "higgsfield.annulla": this.higgsfield.annulla(); return { ok: true, dati: this.higgsfield.stato() };
        case "higgsfield.scollega": return { ok: true, dati: await this.higgsfield.scollega() };
        case "higgsfield.saldo": await this.higgsfield.leggiSaldo(); return { ok: true, dati: this.higgsfield.stato() };
        case "higgsfield.foto.preventivo": return { ok: true, dati: await this.higgsfield.preventivoFoto(r.richiesta) };
        case "higgsfield.foto.genera": { const g = await this.higgsfield.generaFoto(r.preventivo); return { ok: true, dati: { ...g, immagine: this.higgsfield.anteprima(g.file) } }; }
        case "agente.chiedi": this.agente.chiedi(r.testo, r.selezione, r.fotogramma); return { ok: true, dati: null };
        case "agente.pausa": this.agente.pausa(); return { ok: true, dati: null };
        case "agente.riprendi": this.agente.riprendi(); return { ok: true, dati: null };
        case "agente.ferma": this.agente.ferma(); return { ok: true, dati: null };
        case "agente.pulisci": this.agente.pulisci(); return { ok: true, dati: null };
        case "agente.verifica": return { ok: true, dati: await this.agente.verifica() };
        case "agente.impostazioni": return { ok: true, dati: this.agente.cambiaImpostazioni(r.modifiche) };
        case "controlla": return { ok: true, dati: controlla(this.aperta().doc) };
        case "musica.elenco": return { ok: true, dati: this.libreriaMusica() };
        case "musica.aggiungi": return { ok: true, dati: await this.aggiungiBrani(r.percorsi) };
        case "musica.modifica": this.musica.modifica(r.id, r.modifiche as Partial<Pick<Brano, "titolo" | "genere" | "licenza">>); return { ok: true, dati: this.libreriaMusica() };
        case "musica.rimuovi": this.musica.rimuovi(r.id); return { ok: true, dati: this.libreriaMusica() };
        case "musica.usa": return { ok: true, dati: await this.usaBrano(r.id) };
        case "musica.ritmo": return { ok: true, dati: this.sulRitmo() };
        case "esporta.avvisi": return { ok: true, dati: this.avvisi() };
        case "loghi.aggiungi": return { ok: true, dati: await this.aggiungiLoghi(r.cliente, r.percorsi) };
        case "voce.salva": return { ok: true, dati: await this.salvaVoce(r.scena, r.audio) };
        case "voce.togli": return { ok: true, dati: await this.viaVoce(r.scena) };
        case "loghi.indirizzo": return { ok: true, dati: `http://127.0.0.1:${this.porta}/${this.segreto}/loghi/` };
        case "cache.svuota": { this.aperta(); const liberati = svuotaCache(this.cartella); this.pubblica(); return { ok: true, dati: liberati }; }
      }
    } catch (e) {
      const err = leggibile(e);
      this.annota(`${r.tipo}: ${e instanceof Error ? `${e.name}: ${err.messaggio}` : "errore sconosciuto"}`);
      return { ok: false, errore: err };
    }
  }

  // ---------- progetti ----------

  private aperta(): Storia {
    if (!this.storia) throw new ErroreComando("Nessun progetto aperto.");
    return this.storia;
  }

  private elenco(): VoceElenco[] {
    const base = this.op.cartellaProgetti;
    return fs.readdirSync(base, { withFileTypes: true })
      .filter((v) => v.isDirectory() && fs.existsSync(path.join(base, v.name, FILE_PROGETTO)))
      .map((v) => {
        const cartella = path.join(base, v.name);
        return { nome: v.name, cartella, modificato: fs.statSync(path.join(cartella, FILE_PROGETTO)).mtimeMs, spazio: spazioOccupato(cartella) };
      })
      .sort((a, b) => b.modificato - a.modificato);
  }

  private nuovo(nome: string, scelte: { larghezza?: number; altezza?: number; secondi?: number; cliente?: string | null } = {}): StatoProgetto {
    const base = nomeCartella(nome);
    let cartella = path.join(this.op.cartellaProgetti, base);
    for (let i = 2; fs.existsSync(cartella); i++) cartella = path.join(this.op.cartellaProgetti, `${base} ${i}`);
    creaCartelle(cartella);
    const doc = progettoVuoto(crypto.randomBytes(6).toString("hex"), nome);
    if (scelte.larghezza) doc.impostazioni.larghezza = scelte.larghezza;
    if (scelte.altezza) doc.impostazioni.altezza = scelte.altezza;
    if (scelte.secondi) doc.impostazioni.durata = Math.max(1, Math.round(scelte.secondi * doc.impostazioni.fps));
    if (scelte.cliente) doc.impostazioni.cliente = scelte.cliente;
    salva(cartella, doc);
    return this.apri(cartella);
  }

  private apri(cartella: string): StatoProgetto {
    const esito = apri(cartella);
    creaCartelle(cartella);
    this.cartella = cartella;
    this.storia = nuovaStoria(esito.doc);
    this.avviso = esito.messaggio;
    this.dalUltimaVersione = 0;
    salvaVersione(cartella, esito.doc, this.etichetta());
    const stato = this.pubblica();
    this.agente.cambiaProgetto();
    return stato;
  }

  private etichetta(): string {
    return `${new Date().toISOString().replace(/[:.]/g, "-")}_${String(this.revisione).padStart(6, "0")}`;
  }

  // ---------- comandi ----------

  private comando(comando: unknown, gruppo?: string): { creati: string[] } {
    const { storia, esito } = fai(this.aperta(), comando, { autore: "utente", gruppo, quando: new Date().toISOString() });
    this.cambia(storia);
    return { creati: esito.creati };
  }

  /** Un mio comando dalla finestra: dopo, gli effetti sonori si rimettono in linea con le scene nello stesso Annulla. */
  private async comandoMio(comando: unknown, gruppo?: string): Promise<{ creati: string[] }> {
    const g = gruppo ?? `c-${crypto.randomBytes(4).toString("hex")}`;
    const r = this.comando(comando, g);
    await this.effettiInLinea(g);
    return r;
  }

  /** Uno stile completo su tutto il video: le scene si rivestono tutte insieme, poi sottotitoli e suoni. Un solo Annulla. */
  private async applicaStile(id: string): Promise<{ scene: number }> {
    if (!stileDi(id)) throw new ErroreComando("Questo stile non esiste.");
    const comandi = comandiStile(this.aperta().doc, id);
    const gruppo = `stile-${crypto.randomBytes(4).toString("hex")}`;
    let storia = this.aperta();
    for (const c of comandi) storia = fai(storia, c, { autore: "utente", gruppo, quando: new Date().toISOString() }).storia;
    this.cambia(storia);
    await this.effettiInLinea(gruppo);
    return { scene: comandi.filter((c) => c.tipo === "vesti_scena").length };
  }

  private effettiInLinea(gruppo: string): Promise<boolean> {
    return allineaEffetti(() => this.aperta().doc, (c) => { const { storia, esito } = fai(this.aperta(), c, { autore: "utente", gruppo, quando: new Date().toISOString() }); this.cambia(storia); return esito; }, (tipo) => this.fileEffetto(tipo));
  }

  /** Il suono di un effetto, generato dal codice e scritto dentro il progetto la prima volta che serve. */
  private fileEffetto(tipo: Effetto): string {
    this.aperta();
    const file = path.join(this.cartella, "effetti", `${tipo}.wav`);
    if (!fs.existsSync(file)) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, wav(suona(tipo))); }
    return file;
  }

  /** Un comando dell'agente: stesso percorso dei miei, ma segnato come suo (rispetta le clip bloccate) e nel gruppo della richiesta. */
  private comandoAgente(comando: Comando, gruppo: string, ruolo: RuoloCursore): Esito {
    const { storia, esito } = fai(this.aperta(), comando, { autore: "agente", gruppo, ruolo, quando: new Date().toISOString() });
    this.cambia(storia);
    return esito;
  }

  /** Ogni cambiamento del documento passa di qui: salva subito, poi avvisa la finestra. */
  private cambia(storia: Storia): void {
    if (storia === this.storia) return;
    salva(this.cartella, storia.doc); // se il salvataggio fallisce, il documento in memoria resta quello di prima
    this.storia = storia;
    if (++this.dalUltimaVersione >= OGNI_QUANTI_VERSIONE) { this.dalUltimaVersione = 0; salvaVersione(this.cartella, storia.doc, this.etichetta()); }
    this.pubblica();
  }

  private pubblica(): StatoProgetto {
    const s = this.aperta();
    this.revisione += 1;
    const stato: StatoProgetto = {
      cartella: this.cartella, doc: s.doc, revisione: this.revisione,
      puoAnnullare: puoAnnullare(s), puoRipetere: puoRipetere(s),
      anteprima: `http://127.0.0.1:${this.porta}/${this.segreto}/anteprima/index.html?r=${this.revisione}`,
      spazio: spazioOccupato(this.cartella), avviso: this.avviso,
    };
    this.avviso = null;
    this.op.invia({ tipo: "stato", stato });
    return stato;
  }

  // ---------- sistema ----------

  private async sistema(): Promise<Sistema> {
    let discoLibero: number | null = null;
    try { const s = fs.statfsSync(this.op.cartellaProgetti); discoLibero = s.bavail * s.bsize; } catch { /* non disponibile */ }
    return { piattaforma: `${process.platform} ${process.arch}`, ffmpeg: await versione("ffmpeg"), ffprobe: await versione("ffprobe"), codificaHardware: await haCodificaHardware(), discoLibero, cartellaProgetti: this.op.cartellaProgetti };
  }

  // ---------- lavori in coda ----------

  private nuovoLavoro(tipo: Lavoro["tipo"], nome: string): Lavoro {
    const l: Lavoro = { id: `l${++this.nLavoro}`, tipo, nome, stato: "in coda", avanzamento: 0, messaggio: null, risultato: null };
    this.lavori = [...this.lavori.slice(-30), l];
    this.pubblicaLavori();
    return l;
  }

  private aggiorna(l: Lavoro, modifiche: Partial<Lavoro>): void {
    Object.assign(l, modifiche);
    this.pubblicaLavori();
  }

  private pubblicaLavori(): void { this.op.invia({ tipo: "lavori", lavori: this.lavori.map((l) => ({ ...l })) }); }

  /** Un lavoro alla volta, in ordine: cosi' il computer resta usabile. */
  private accoda(l: Lavoro, lavoro: () => Promise<void>): void {
    this.coda = this.coda.then(async () => {
      if (l.stato === "annullato") return;
      this.aggiorna(l, { stato: "in corso" });
      try { await lavoro(); if (l.stato === "in corso") this.aggiorna(l, { stato: "finito", avanzamento: 1 }); }
      catch (e) {
        const err = leggibile(e);
        if ((l.stato as Lavoro["stato"]) !== "annullato") this.aggiorna(l, { stato: "errore", messaggio: [err.messaggio, err.cosaFare].filter(Boolean).join(" ") });
      } finally { this.fermi.delete(l.id); }
    });
  }

  /** Aspetta che la coda sia vuota (usato dai test). */
  async codaVuota(): Promise<void> { let c; do { c = this.coda; await c; } while (c !== this.coda); }

  // ---------- parlato: trascrizione sul computer ----------

  private get cartellaModelli(): string { return this.op.modelli ?? path.join(this.op.dati, "modelli"); }
  private get elencoModelli(): Record<QualeModello, Modello> { return this.op.elencoModelli ?? MODELLI; }

  /** Scelte e misure del parlato: modello preferito, dizionario personale, tempi misurati su questo computer. Niente testi dei video. */
  private leggiParlato(): { modello: QualeModello; dizionario: string[]; tempi: Partial<Record<QualeModello, number>> } {
    const base = { modello: "veloce" as QualeModello, dizionario: ["Apex Media"], tempi: {} };
    try {
      const l = JSON.parse(fs.readFileSync(path.join(this.op.dati, "parlato.json"), "utf8")) as Partial<typeof base>;
      return {
        modello: l.modello === "preciso" ? "preciso" : "veloce",
        dizionario: Array.isArray(l.dizionario) ? l.dizionario.filter((d): d is string => typeof d === "string").slice(0, 200) : base.dizionario,
        tempi: typeof l.tempi === "object" && l.tempi ? l.tempi : {},
      };
    } catch { return base; }
  }

  private scriviParlato(modifiche: Partial<ReturnType<Motore["leggiParlato"]>>): void {
    fs.mkdirSync(this.op.dati, { recursive: true });
    const file = path.join(this.op.dati, "parlato.json");
    fs.writeFileSync(`${file}.tmp`, JSON.stringify({ ...this.leggiParlato(), ...modifiche }, null, 2));
    fs.renameSync(`${file}.tmp`, file);
  }

  private pronto(quale: QualeModello): string | null {
    const m = this.elencoModelli[quale];
    try { return fs.statSync(path.join(this.cartellaModelli, m.file)).size === m.byte ? path.join(this.cartellaModelli, m.file) : null; } catch { return null; }
  }

  private statoParlato(): StatoParlato {
    const p = this.leggiParlato();
    const di = (q: QualeModello): StatoParlato["modelli"][QualeModello] => ({ nome: this.elencoModelli[q].nome, megabyte: Math.round(this.elencoModelli[q].byte / 1e6), pronto: this.pronto(q) !== null, secondiPerMinuto: p.tempi[q] ?? null });
    return { whisper: trovaWhisper(this.op.whisper) !== null, modello: p.modello, modelli: { veloce: di("veloce"), preciso: di("preciso") }, dizionario: p.dizionario };
  }

  /** Scarica un modello: parte solo quando lo chiedo io, e il file viene usato solo se e' proprio quello atteso. */
  private scaricaModello(quale: QualeModello): { lavoro: string | null } {
    if (this.pronto(quale)) return { lavoro: null };
    const l = this.nuovoLavoro("modello", `Modello ${this.elencoModelli[quale].nome.toLowerCase()} (${Math.round(this.elencoModelli[quale].byte / 1e6)} MB)`);
    const ferma = new AbortController();
    this.fermi.set(l.id, () => { this.aggiorna(l, { stato: "annullato" }); ferma.abort(); });
    this.accoda(l, async () => {
      await scaricaModello(this.cartellaModelli, quale, { segnale: ferma.signal, suAvanzamento: (v) => this.aggiorna(l, { avanzamento: v }), ...(this.op.origineModelli ? { origine: this.op.origineModelli } : {}), modelli: this.elencoModelli });
    });
    return { lavoro: l.id };
  }

  /** Trascrive il parlato di un file del progetto. Il risultato entra nel documento con un comando: si annulla come tutto il resto. */
  private trascrivi(mediaId: string, scelto?: QualeModello): { lavoro: string } {
    const m = this.aperta().doc.media[mediaId];
    if (!m || m.tipo === "immagine" || !m.haAudio) throw new ErroreTrascrizione("Questo file non ha un audio da trascrivere.");
    const whisper = trovaWhisper(this.op.whisper);
    if (!whisper) throw new ErroreTrascrizione("Manca il programma di trascrizione (whisper.cpp).", "Nel Terminale scrivi «brew install whisper-cpp», poi riprova.");
    const quale = scelto ?? this.leggiParlato().modello;
    const modello = this.pronto(quale);
    if (!modello) throw new ErroreTrascrizione(`Il modello ${this.elencoModelli[quale].nome.toLowerCase()} non è ancora sul computer.`, "Scaricalo dal pannello Trascrizione (serve Internet una volta sola).");
    const cartella = this.cartella;
    // al dizionario personale si aggiunge da solo il nome del cliente del progetto: e' il nome che whisper sbaglia piu' spesso
    const cliente = this.aperta().doc.impostazioni.cliente?.trim();
    const dizionario = [...new Set([...this.leggiParlato().dizionario, ...(cliente ? [cliente] : [])])];
    const l = this.nuovoLavoro("trascrizione", m.nome);
    this.fermi.set(l.id, () => this.aggiorna(l, { stato: "annullato" }));
    this.accoda(l, async () => {
      const t = trascrivi({ whisper, modello, nomeModello: quale, file: m.originale, lingua: "it", dizionario, suAvanzamento: (v) => this.aggiorna(l, { avanzamento: v }) });
      this.fermi.set(l.id, () => { this.aggiorna(l, { stato: "annullato" }); t.annulla(); });
      const r = await t.promessa;
      if (this.cartella !== cartella || !this.storia || !this.storia.doc.media[mediaId]) return; // progetto chiuso o file tolto nel frattempo
      if (!r.trascrizione.parole.length) throw new ErroreTrascrizione("Non ho trovato parole in questo file.", "Controlla che si senta qualcuno parlare.");
      const { storia } = fai(this.storia, { tipo: "imposta_trascrizione", media: mediaId, trascrizione: r.trascrizione }, { quando: new Date().toISOString() });
      this.cambia(storia);
      // quanto ci ha messo su questo computer, per minuto di parlato: lo mostro accanto al modello
      const minuti = m.durata / this.storia.doc.impostazioni.fps / 60;
      if (minuti > 0.05) this.scriviParlato({ tempi: { ...this.leggiParlato().tempi, [quale]: Math.round(r.secondi / minuti) } });
      this.aggiorna(l, { risultato: mediaId });
    });
    return { lavoro: l.id };
  }

  // ---------- importazione ----------

  private importa(percorsi: string[]): { lavori: string[] } {
    this.aperta();
    const cartella = this.cartella;
    const ids: string[] = [];
    for (const origine of percorsi) {
      const l = this.nuovoLavoro("proxy", path.basename(origine));
      ids.push(l.id);
      this.fermi.set(l.id, () => this.aggiorna(l, { stato: "annullato" }));
      this.accoda(l, async () => {
        const info = await leggi(origine);
        if (this.cartella !== cartella || !this.storia) return; // nel frattempo il progetto e' stato chiuso
        const fps = this.storia.doc.impostazioni.fps;
        let proxy: string | null = null;
        if (info.tipo === "video") {
          proxy = `proxy/${crypto.createHash("sha1").update(origine).digest("hex").slice(0, 12)}.mp4`;
          const dest = path.join(cartella, proxy);
          if (!fs.existsSync(dest)) {
            const p = creaProxy(origine, dest, info, fps, (v) => this.aggiorna(l, { avanzamento: v }));
            this.fermi.set(l.id, () => { this.aggiorna(l, { stato: "annullato" }); p.annulla(); });
            await p.promessa;
          }
        }
        if (this.cartella !== cartella || !this.storia) return;
        const media: Omit<Media, "id" | "trascrizione"> = {
          tipo: info.tipo, nome: path.basename(origine), originale: origine, proxy,
          durata: Math.floor(info.secondi * fps), larghezza: info.larghezza, altezza: info.altezza, haAudio: info.haAudio, maschera: null, licenza: null, ritmo: null, logo: false,
        };
        const { storia, esito } = fai(this.storia, { tipo: "aggiungi_media", media }, { quando: new Date().toISOString() });
        this.cambia(storia);
        this.aggiorna(l, { risultato: esito.creati[0] ?? null });
      });
    }
    return { lavori: ids };
  }

  // ---------- anteprima ed esportazione: stessa funzione di disegno ----------

  private pagina(doc: Progetto, modo: "anteprima" | "esportazione"): string {
    return compila(doc, {
      modo, vendor: "vendor", font: FONT_INCLUSI,
      percorso: (m) => (modo === "anteprima" && m.proxy ? `media/${m.proxy}` : `originali/${m.id}${path.extname(m.originale).toLowerCase()}`),
    });
  }

  private async paginaAnteprima(): Promise<string> {
    const s = this.aperta();
    if (this.cachePagina?.revisione === this.revisione) return this.cachePagina.html;
    const revisione = this.revisione;
    const dir = path.join(this.cartella, "cache", "anteprima");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), this.pagina(s.doc, "anteprima"));
    const { bundleToSingleHtml } = await import("@hyperframes/core/compiler");
    const html = await bundleToSingleHtml(dir, { runtime: "inline", inlineAssets: false });
    this.cachePagina = { revisione, html };
    return html;
  }

  private async servi(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
    try {
      const url = decodeURIComponent((req.url ?? "").split("?")[0]!);
      const prefisso = `/${this.segreto}/anteprima/`, ascolto = `/${this.segreto}/musica/`;
      const vetrina = `/${this.segreto}/loghi/`;
      const reel = `/${this.segreto}/reel/`;
      if (req.method === "GET" && url.startsWith(reel)) return void this.manda(req, res, this.film.file(url.slice(reel.length))); // solo i reel in elenco
      const crea = `/${this.segreto}/crea/`;
      if (req.method === "GET" && url.startsWith(crea)) return void this.manda(req, res, this.crea.file(url.slice(crea.length))); // solo il video in lavorazione e le sue miniature
      const perAscolto = url.startsWith(ascolto); // un brano della libreria, da sentire prima di sceglierlo
      const perVetrina = url.startsWith(vetrina); // un logo del kit di un cliente, da vedere nelle Impostazioni
      if (req.method !== "GET" || (!perAscolto && !perVetrina && (!url.startsWith(prefisso) || !this.storia))) { res.statusCode = 403; return void res.end(); }
      const rel = perAscolto || perVetrina ? "" : url.slice(prefisso.length);
      res.setHeader("Cache-Control", "no-store");
      if (rel === "index.html") { res.setHeader("Content-Type", MIME[".html"]!); return void res.end(await this.paginaAnteprima()); }
      let file: string | null = null;
      if (perAscolto) file = this.musica.file(url.slice(ascolto.length)); // solo brani in elenco: l'id non e' un percorso
      else if (perVetrina) { const l = this.agente.loghi().find((x) => x.file === url.slice(vetrina.length)); file = l ? path.join(this.cartellaLoghi, l.file) : null; } // solo loghi in elenco
      else if (rel === "vendor/gsap.min.js") file = this.op.gsap;
      else if (rel === "vendor/apex-scena.js") file = path.join(this.op.risorse, "scena", "apex-scena.js");
      else if (rel.startsWith("font/")) file = path.join(this.op.risorse, "font", path.basename(rel));
      else if (rel.startsWith("media/")) {
        const p = path.resolve(this.cartella, rel.slice(6));
        if (p.startsWith(path.resolve(this.cartella) + path.sep)) file = p; // mai fuori dalla cartella del progetto
      } else if (rel.startsWith("originali/")) {
        const m = this.storia!.doc.media[path.basename(rel, path.extname(rel))];
        if (m) file = m.originale; // solo file che il progetto conosce
      }
      this.manda(req, res, file);
    } catch { res.statusCode = 500; res.end(); }
  }

  /** Manda un file alla finestra, anche a pezzi (per scorrere un video). */
  private manda(req: http.IncomingMessage, res: http.ServerResponse, file: string | null): void {
    res.setHeader("Cache-Control", "no-store");
    if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.statusCode = 404; return void res.end(); }
    const dim = fs.statSync(file).size;
    res.setHeader("Content-Type", MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream");
    res.setHeader("Accept-Ranges", "bytes");
    const intervallo = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? "");
    if (intervallo) {
      const da = intervallo[1] ? Number(intervallo[1]) : 0;
      const a = intervallo[2] ? Math.min(Number(intervallo[2]), dim - 1) : dim - 1;
      if (da > a || da >= dim) { res.statusCode = 416; return void res.end(); }
      res.statusCode = 206;
      res.setHeader("Content-Range", `bytes ${da}-${a}/${dim}`);
      res.setHeader("Content-Length", a - da + 1);
      return void fs.createReadStream(file, { start: da, end: a }).pipe(res);
    }
    res.setHeader("Content-Length", dim);
    fs.createReadStream(file).pipe(res);
  }

  /**
   * Cartella di lavoro con la pagina e una copia di lavoro dei file veri. Su APFS la copia e' un "clone":
   * istantanea e senza occupare spazio. Gli originali restano dove sono e nessuno li apre in scrittura.
   */
  private preparaCartella(doc: Progetto, dir: string): void {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(path.join(dir, "originali"), { recursive: true });
    fs.mkdirSync(path.join(dir, "vendor"), { recursive: true });
    fs.copyFileSync(this.op.gsap, path.join(dir, "vendor", "gsap.min.js"));
    if (Object.values(doc.clip).some((c) => c.tipo === "scena")) {
      const scena = path.join(this.op.risorse, "scena", "apex-scena.js");
      if (!fs.existsSync(scena)) throw new ErroreMedia("Manca il motore delle scene.", "L'app non è stata preparata fino in fondo. Rilancia la preparazione (npm run build) e riprova.");
      fs.copyFileSync(scena, path.join(dir, "vendor", "apex-scena.js"));
    }
    fs.cpSync(path.join(this.op.risorse, "font"), path.join(dir, "font"), { recursive: true });
    const usati = new Set<string | undefined>(Object.values(doc.clip).flatMap((c) => [c.sorgente?.media, ...(c.scena?.elementi.map((e) => e.media ?? undefined) ?? [])]).filter(Boolean));
    for (const m of Object.values(doc.media)) {
      if (!usati.has(m.id)) continue;
      if (!fs.existsSync(m.originale)) throw new ErroreMedia(`Non trovo più "${m.nome}".`, "Il file originale è stato spostato o il disco è scollegato. Rimettilo al suo posto e riprova.");
      copiaDiLavoro(m.originale, path.join(dir, "originali", `${m.id}${path.extname(m.originale).toLowerCase()}`), m.nome);
    }
    fs.writeFileSync(path.join(dir, "index.html"), this.pagina(doc, "esportazione"));
  }

  /** Fotogrammi veri del video (gli stessi dell'esportazione), rimpiccioliti: e' cosi' che l'agente "guarda". */
  private async fotogrammi(secondi: number[]): Promise<string[]> {
    const doc = this.aperta().doc;
    const dir = path.join(this.cartella, "cache", "fotogrammi");
    const uscita = path.join(dir, "_scatti");
    try {
      try { this.preparaCartella(doc, dir); } catch (e) { throw new ErroreFotogrammi(e instanceof ErroreMedia ? e.message : "Non riesco a preparare i fotogrammi."); }
      const { programma, argomenti, ambiente } = this.op.hyperframes;
      const tempi = secondi.map((s) => Math.round(s * 1000) / 1000);
      const lancia = (prog: string, arg: string[], env?: NodeJS.ProcessEnv): Promise<number | null> => new Promise((ok) => {
        const f = spawn(prog, arg, { env, stdio: "ignore" });
        const t = setTimeout(() => f.kill("SIGKILL"), 240_000);
        f.on("close", (c) => { clearTimeout(t); ok(c); }); f.on("error", () => { clearTimeout(t); ok(-1); });
      });
      const codice = await lancia(programma, [...argomenti, "snapshot", dir, "--output", uscita, "--at", tempi.join(","), "--no-end", "--keep", "--timeout", "120000"], { ...process.env, ...ambiente, HYPERFRAMES_NO_TELEMETRY: "1" });
      if (codice !== 0) throw new ErroreFotogrammi("Non sono riuscito a catturare i fotogrammi.");
      const lato = doc.impostazioni.larghezza >= doc.impostazioni.altezza ? "scale=640:-2" : "scale=-2:640";
      const immagini: string[] = [];
      for (const t of tempi) {
        const png = path.join(uscita, `at-${String(t)}s.png`), jpg = path.join(uscita, `at-${String(t)}s.jpg`);
        if (!fs.existsSync(png) || (await lancia("ffmpeg", ["-v", "error", "-y", "-i", png, "-vf", lato, "-q:v", "5", jpg])) !== 0) throw new ErroreFotogrammi("Non sono riuscito a preparare i fotogrammi.");
        immagini.push(fs.readFileSync(jpg).toString("base64"));
      }
      return immagini;
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  }

  /** I sottotitoli del video montato in un file SRT accanto alle esportazioni. E' un file calcolato: si riscrive ogni volta. */
  private scriviSrt(media?: string): { percorso: string; cartelli: number } {
    const s = this.aperta();
    const testo = srt(s.doc, media);
    if (!testo) throw new ErroreMedia("Non ci sono ancora sottotitoli da scrivere.", "Trascrivi prima il parlato dal pannello «Parlato».");
    const percorso = path.join(this.cartella, "esportazioni", `${nomeCartella(s.doc.nome).replace(/ /g, "-")}_sottotitoli.srt`);
    fs.writeFileSync(percorso, testo, "utf8");
    return { percorso, cartelli: testo.trim().split("\n\n").length };
  }

  private esporta(): { lavoro: string } {
    const s = this.aperta();
    const doc = s.doc, cartella = this.cartella;
    const nomeFile = `${nomeCartella(doc.nome).replace(/ /g, "-")}_${doc.impostazioni.larghezza}x${doc.impostazioni.altezza}_v${String(fs.readdirSync(path.join(cartella, "esportazioni")).filter((n) => n.endsWith(".mp4")).length + 1)}.mp4`;
    const l = this.nuovoLavoro("esportazione", nomeFile);
    this.accoda(l, async () => {
      const dir = path.join(cartella, "cache", "esporta");
      this.preparaCartella(doc, dir);
      const uscita = path.join(cartella, "esportazioni", nomeFile);
      const parziale = `${uscita}.parziale.mp4`;
      const { programma, argomenti, ambiente } = this.op.hyperframes;
      const figlio: ChildProcess = spawn(programma, [...argomenti, "render", dir, "--output", parziale, "--fps", String(doc.impostazioni.fps)], { env: { ...process.env, ...ambiente, HYPERFRAMES_NO_TELEMETRY: "1" }, stdio: ["ignore", "pipe", "pipe"] });
      this.fermi.set(l.id, () => { this.aggiorna(l, { stato: "annullato" }); figlio.kill("SIGTERM"); });
      let coda = "", nonCaricato = false;
      const ascolta = (b: Buffer) => {
        coda = (coda + b.toString()).slice(-4000);
        if (coda.includes("media_load_failed")) nonCaricato = true;
        const tutti = [...coda.matchAll(/@hf-progress (\{[^\n]*\})/g)];
        const ultimo = tutti[tutti.length - 1];
        if (ultimo) try { const p = JSON.parse(ultimo[1]!) as { pct?: number }; if (typeof p.pct === "number") this.aggiorna(l, { avanzamento: Math.min(0.99, p.pct / 100) }); } catch { /* riga incompleta */ }
      };
      figlio.stdout!.on("data", ascolta); figlio.stderr!.on("data", ascolta);
      const codice = await new Promise<number | null>((ok) => { figlio.on("close", ok); figlio.on("error", () => ok(-1)); });
      fs.rmSync(dir, { recursive: true, force: true });
      if (l.stato === "annullato") { fs.rmSync(parziale, { force: true }); return; }
      if (nonCaricato) {
        fs.rmSync(parziale, { force: true });
        throw new ErroreMedia("Un video o un audio non si è caricato durante l'esportazione.", "Controlla che i file originali si aprano ancora, poi riprova.");
      }
      if (codice !== 0 || !fs.existsSync(parziale)) {
        fs.rmSync(parziale, { force: true });
        throw new ErroreMedia("L'esportazione non è riuscita.", /No space left|ENOSPC/i.test(coda) ? "Il disco è pieno: libera spazio e riprova." : "Riprova. Se succede ancora, usa \"Copia dettagli errore\" nelle Impostazioni.");
      }
      // controllo del file prima di dichiararlo finito
      const info: InfoMedia = await leggi(parziale);
      const attesa = doc.impostazioni.durata / doc.impostazioni.fps;
      if (info.larghezza !== doc.impostazioni.larghezza || info.altezza !== doc.impostazioni.altezza || Math.abs(info.secondi - attesa) > 1.5 / doc.impostazioni.fps + 0.05) {
        fs.rmSync(parziale, { force: true });
        throw new ErroreMedia("Il video esportato non ha la durata o le dimensioni attese.", "Riprova l'esportazione.");
      }
      // volume finale: vicino a -14 LUFS, picco entro -1 dBTP (il video non viene ricodificato)
      if (info.haAudio) {
        // con i soli effetti sonori (niente voce, musica o video con audio) non si alza: devono restare discreti
        const effetti = doc.tracce.find((t) => t.tipo === "effetti")?.id;
        const altro = Object.values(doc.clip).some((c) => c.traccia !== effetti && c.sorgente && doc.media[c.sorgente.media]?.haAudio && c.volume > 0 && !doc.tracce.find((t) => t.id === c.traccia)?.muta);
        const v = await portaAlVolume(parziale, altro).catch(() => null);
        if ((l.stato as string) === "annullato") { fs.rmSync(parziale, { force: true }); return; } // fermato mentre regolavo il volume
        if (v) this.annota(`esportazione: volume da ${v.prima.lufs.toFixed(1)} a ${v.dopo.lufs.toFixed(1)} LUFS, picco ${v.dopo.picco.toFixed(1)} dBTP`);
      }
      fs.renameSync(parziale, uscita);
      // con i sottotitoli accesi, accanto al video c'e' anche il file SRT con gli stessi tempi (serve a chi carica il video sui social)
      const testoSrt = doc.sottotitoli ? srt(doc) : "";
      if (testoSrt) fs.writeFileSync(uscita.replace(/\.mp4$/, ".srt"), testoSrt, "utf8");
      this.aggiorna(l, { risultato: uscita });
    });
    return { lavoro: l.id };
  }
}
