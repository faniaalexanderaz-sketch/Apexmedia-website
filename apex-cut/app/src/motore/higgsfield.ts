// Higgsfield dentro Apex Cut: il motore fa da client MCP (kit ufficiale) con l'account di Alex.
// Accesso con OAuth nel browser: nessuna chiave da copiare. I gettoni vivono in memoria qui e, cifrati dal Portachiavi,
// nel processo principale: mai in un file in chiaro, mai nei log, mai verso la finestra.
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { UnauthorizedError, type OAuthClientProvider } from "@modelcontextprotocol/sdk/client/auth.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import type { OAuthClientInformationMixed, OAuthClientMetadata, OAuthTokens } from "@modelcontextprotocol/sdk/shared/auth.js";
import { z } from "zod";

export const ConfigHiggsfield = z.object({
  indirizzo: z.url(),
  modelli: z.object({ foto: z.string(), clip: z.string(), voce: z.string(), musica: z.string(), effetti: z.string() }),
  clip: z.object({ secondi: z.number().min(1).max(15), risoluzione: z.string(), formato: z.string() }),
  /** Voce: modello e motore; la voce precisa la sceglie Alex dall'elenco del suo account. */
  voce: z.object({ modello: z.string(), variante: z.string() }),
  strumenti: z.object({
    saldo: z.string(), costoFoto: z.string(), costoClip: z.string(), costoAudio: z.string(),
    foto: z.string(), fotoInsieme: z.string(), clipInsieme: z.string(), audio: z.string(), attesa: z.string(), voci: z.string(),
    /** Una clip sola per volta: cosi' ogni lavoro ha il suo identificativo salvato e si recupera da solo. */
    clip: z.string().default("generate_video"),
  }),
});
export type ConfigHiggsfield = z.infer<typeof ConfigHiggsfield>;

/** Quello che la finestra puo' sapere: mai gettoni, mai indirizzi con codici. */
export interface StatoHiggsfield {
  collegato: boolean;
  /** "in attesa" mentre il browser e' aperto per l'accesso. */
  fase: "scollegato" | "in attesa" | "collegato";
  saldo: number | null;
  piano: string | null;
  /** Quanti strumenti offre il server e quali, tra quelli che servono, mancano. */
  strumenti: number;
  mancanti: string[];
  protetto: boolean;
  errore: string | null;
}

/** Una voce dell'account: `sua` = creata da Alex (per esempio la sua voce clonata). */
export interface Voce { id: string; nome: string; sua: boolean }
export interface Preventivo { id: string; richiesta: string; modello: string; costo: number; saldo: number; dopo: number }
/** Il preventivo di un reel: la voce (0 se e' gia' pagata) piu' le clip nuove. */
export interface PreventivoReel extends Preventivo { costoVoce: number; costoClip: number; clip: number }
export interface Generato { id: string; file: string; lavoro: string; richiesta: string; modello: string; costo: number | null; quando: string; tipo: "foto" | "clip" | "audio" }
/** Un lavoro pagato: si scrive su disco appena parte, cosi' riaprendo l'app si recupera invece di rifarlo. */
interface LavoroPagato { lavoro: string; richiesta: string; modello: string; costo: number | null; tipo: Generato["tipo"]; quando: string; stato: "in corso" | "scaricato" | "fallito" | "incerto"; file: string | null; motivo: string | null }

interface Segreti { client?: OAuthClientInformationMixed; tokens?: OAuthTokens; verifier?: string; stato?: string }

export class ErroreHiggsfield extends Error {
  constructor(messaggio: string, readonly cosaFare: string | null = null) { super(messaggio); this.name = "ErroreHiggsfield"; }
}

export interface OpzioniHiggsfield {
  /** Cartella dei dati dell'app: archivio dei file generati e registro dei lavori pagati. */
  dati: string;
  config: ConfigHiggsfield;
  /** Chiede al processo principale di aprire il browser sull'indirizzo di accesso. */
  apri: (indirizzo: string) => void;
  /** Consegna i segreti (JSON) al processo principale, che li cifra col Portachiavi. null = cancella. */
  salva: (segreti: string | null) => void;
  pubblica: (stato: StatoHiggsfield) => void;
  annota: (riga: string) => void;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ESTENSIONI: Record<string, string> = { "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp", "video/mp4": ".mp4", "video/webm": ".webm", "audio/mpeg": ".mp3", "audio/mp3": ".mp3", "audio/wav": ".wav", "audio/x-wav": ".wav", "audio/wave": ".wav", "audio/mp4": ".m4a", "audio/x-m4a": ".m4a", "audio/aac": ".aac", "audio/ogg": ".ogg", "audio/flac": ".flac", "video/quicktime": ".mov" };

/** Cerca dentro una risposta qualsiasi: i nomi dei campi cambiano, quindi si cerca per forma. */
export function trova<T>(dato: unknown, prova: (chiave: string, valore: unknown) => T | undefined, chiave = "", fatti: T[] = []): T[] {
  const r = prova(chiave, dato);
  if (r !== undefined) fatti.push(r);
  if (Array.isArray(dato)) for (const x of dato) trova(x, prova, chiave, fatti);
  else if (dato && typeof dato === "object") for (const [k, v] of Object.entries(dato)) trova(v, prova, k, fatti);
  return fatti;
}

/** Il testo di una risposta MCP, letto come JSON quando lo e'. */
export function leggiRisposta(r: unknown): { dati: unknown; testo: string; errore: boolean } {
  const x = r as { content?: Array<{ type?: string; text?: string }>; structuredContent?: unknown; isError?: boolean };
  const testo = (x.content ?? []).filter((c) => c.type === "text" && typeof c.text === "string").map((c) => c.text!).join("\n");
  let dati: unknown = x.structuredContent ?? null;
  if (dati === null) { try { dati = JSON.parse(testo); } catch { dati = null; } }
  return { dati, testo, errore: x.isError === true };
}

export function numeroCrediti(dato: unknown, nomi: RegExp): number | null {
  const n = trova(dato, (k, v) => (typeof v === "number" && Number.isFinite(v) && nomi.test(k) ? v : undefined));
  return n.length ? n[0]! : null;
}

export class Higgsfield {
  private segreti: Segreti = {};
  private protetto = false;
  private client: Client | null = null;
  private strumenti = new Map<string, unknown>();
  private fase: StatoHiggsfield["fase"] = "scollegato";
  private saldo: number | null = null;
  private piano: string | null = null;
  private errore: string | null = null;
  private attesa: { server: http.Server; annulla: () => void } | null = null;
  private preventivi = new Map<string, Preventivo>();
  private readonly archivio: string;
  private readonly fileLavori: string;

  constructor(private readonly op: OpzioniHiggsfield) {
    this.archivio = path.join(op.dati, "higgsfield", "archivio");
    this.fileLavori = path.join(op.dati, "higgsfield", "lavori.json");
  }

  // ---------- segreti: arrivano dal processo principale all'avvio, tornano li' a ogni cambio ----------
  /** I segreti letti dal Portachiavi. Se ci sono gettoni, prova subito a ricollegarsi (si rinnovano da soli). */
  async ricevi(json: string | null, protetto: boolean): Promise<void> {
    this.protetto = protetto;
    try { this.segreti = json ? (JSON.parse(json) as Segreti) : {}; } catch { this.segreti = {}; }
    if (this.segreti.tokens && !this.client) await this.apriSessione().catch((e) => this.fallito(e));
    this.pubblica();
  }
  private consegna(): void { this.op.salva(Object.keys(this.segreti).length ? JSON.stringify(this.segreti) : null); }

  private fornitore(ritorno: string): OAuthClientProvider {
    const s = this;
    const dati: OAuthClientMetadata = {
      client_name: "Apex Cut", redirect_uris: [ritorno], grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"], token_endpoint_auth_method: "none",
    };
    return {
      get redirectUrl() { return ritorno; },
      get clientMetadata() { return dati; },
      state: () => { s.segreti.stato = crypto.randomBytes(16).toString("hex"); return s.segreti.stato; },
      clientInformation: () => s.segreti.client,
      saveClientInformation: (c) => { s.segreti.client = c; s.consegna(); },
      tokens: () => s.segreti.tokens,
      saveTokens: (t) => { s.segreti.tokens = t; s.consegna(); },
      redirectToAuthorization: (u) => { s.op.apri(u.toString()); },
      saveCodeVerifier: (v) => { s.segreti.verifier = v; },
      codeVerifier: () => { if (!s.segreti.verifier) throw new Error("verifica mancante"); return s.segreti.verifier; },
      invalidateCredentials: (cosa) => {
        if (cosa === "all") s.segreti = {};
        else if (cosa === "client") delete s.segreti.client;
        else if (cosa === "tokens") delete s.segreti.tokens;
        else if (cosa === "verifier") delete s.segreti.verifier;
        s.consegna();
      },
    };
  }

  // ---------- collegamento ----------
  /** Apre il browser per l'accesso e aspetta il ritorno su 127.0.0.1 (porta casuale, una sola volta, codice di stato controllato). */
  async collega(): Promise<StatoHiggsfield> {
    if (this.fase === "in attesa") return this.stato();
    await this.chiudi();
    this.errore = null;
    // cliente nuovo a ogni collegamento: l'indirizzo di ritorno cambia porta ogni volta
    this.segreti = {};
    const server = http.createServer();
    await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
    const porta = (server.address() as { port: number }).port;
    const ritorno = `http://127.0.0.1:${porta}/ritorno`;
    const codice = new Promise<string>((ok, no) => {
      const scade = setTimeout(() => no(new ErroreHiggsfield("Non hai completato l'accesso in tempo.", "Clicca di nuovo Collega e autorizza nel browser entro 5 minuti.")), 5 * 60_000);
      this.attesa = { server, annulla: () => { clearTimeout(scade); no(new ErroreHiggsfield("Collegamento annullato.")); } };
      server.on("request", (req, res) => {
        const u = new URL(req.url ?? "/", ritorno);
        const pagina = (testo: string): void => { res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" }); res.end(`<!doctype html><meta charset="utf-8"><title>Apex Cut</title><body style="font:18px system-ui;padding:48px"><p>${testo}</p>`); };
        if (u.pathname !== "/ritorno") { res.writeHead(404); return void res.end(); }
        if (!this.segreti.stato || u.searchParams.get("state") !== this.segreti.stato) return pagina("Questa pagina non viene da un accesso avviato da Apex Cut. Puoi chiuderla.");
        clearTimeout(scade);
        const c = u.searchParams.get("code");
        if (!c) { pagina("Accesso non autorizzato. Torna in Apex Cut e riprova."); return no(new ErroreHiggsfield("Higgsfield non ha autorizzato l'accesso.", "Riprova e clicca Autorizza nella pagina di Higgsfield.")); }
        pagina("Fatto. Higgsfield è collegato: puoi chiudere questa pagina e tornare in Apex Cut.");
        ok(c);
      });
    });
    codice.catch(() => { /* gestito sotto */ });
    this.fase = "in attesa";
    this.pubblica();
    try {
      const trasporto = new StreamableHTTPClientTransport(new URL(this.op.config.indirizzo), { authProvider: this.fornitore(ritorno) });
      const cliente = new Client({ name: "apex-cut", version: "1.0.0" });
      try {
        await cliente.connect(trasporto);
        this.client = cliente;       // c'erano gia' gettoni validi
        await this.dopoCollegamento();
      } catch (e) {
        if (!(e instanceof UnauthorizedError)) throw e;
        await trasporto.finishAuth(await codice);
        delete this.segreti.verifier; delete this.segreti.stato;
        this.consegna();
        await this.apriSessione();         // legge anche strumenti e saldo: una volta sola
      }
    } catch (e) {
      this.fallito(e);
    } finally {
      server.close(); this.attesa = null;
      if (this.fase === "in attesa") this.fase = this.client ? "collegato" : "scollegato";
      this.pubblica();
    }
    return this.stato();
  }

  annulla(): void { this.attesa?.annulla(); }

  private async apriSessione(): Promise<void> {
    // nessun browser qui: se i gettoni non valgono piu' e non si rinnovano, serve un nuovo Collega
    const fornitore = this.fornitore("http://127.0.0.1/ritorno");
    fornitore.redirectToAuthorization = () => { /* niente browser senza un clic */ };
    const trasporto = new StreamableHTTPClientTransport(new URL(this.op.config.indirizzo), { authProvider: fornitore });
    const cliente = new Client({ name: "apex-cut", version: "1.0.0" });
    try { await cliente.connect(trasporto); } catch (e) {
      if (e instanceof UnauthorizedError) { delete this.segreti.tokens; this.consegna(); throw new ErroreHiggsfield("L'accesso a Higgsfield è scaduto.", "Clicca Collega nelle Impostazioni."); }
      throw e;
    }
    this.client = cliente;
    await this.dopoCollegamento();
  }

  /** Legge dal server l'elenco vero degli strumenti con i loro schemi, poi il saldo. */
  private async dopoCollegamento(): Promise<void> {
    // l'elenco si sostituisce tutto insieme: mentre lo rileggo, chi chiede uno strumento trova ancora quello di prima
    const letti: [string, unknown][] = [];
    let cursore: string | undefined;
    do {
      const r = await this.client!.listTools(cursore ? { cursor: cursore } : {});
      for (const t of r.tools) letti.push([t.name, t.inputSchema]);
      cursore = r.nextCursor;
    } while (cursore);
    this.strumenti.clear();
    for (const [nome, schema] of letti) this.strumenti.set(nome, schema);
    this.fase = "collegato"; this.errore = null;
    await this.leggiSaldo();
    void this.recupera();
  }

  async scollega(): Promise<StatoHiggsfield> {
    this.annulla();
    await this.chiudi();
    this.segreti = {}; this.consegna();
    this.saldo = null; this.piano = null; this.errore = null; this.fase = "scollegato";
    this.pubblica();
    return this.stato();
  }

  private async chiudi(): Promise<void> {
    const c = this.client; this.client = null; this.strumenti.clear();
    if (c) await c.close().catch(() => { /* gia' chiuso */ });
  }

  private fallito(e: unknown): void {
    const m = e instanceof ErroreHiggsfield ? e.message + (e.cosaFare ? " " + e.cosaFare : "") : e instanceof Error ? e.message : "errore sconosciuto";
    // il messaggio puo' citare l'indirizzo, mai i gettoni: per sicurezza tolgo comunque tutto quello che somiglia a un codice lungo
    this.errore = m.replace(/[A-Za-z0-9_\-.]{40,}/g, "…").slice(0, 300);
    this.op.annota(`higgsfield: ${e instanceof Error ? e.name : "errore"}`);
  }

  stato(): StatoHiggsfield {
    const servono = Object.values(this.op.config.strumenti);
    return {
      collegato: this.client !== null, fase: this.fase, saldo: this.saldo, piano: this.piano, strumenti: this.strumenti.size,
      mancanti: this.client ? servono.filter((n) => !this.strumenti.has(n)) : [], protetto: this.protetto, errore: this.errore,
    };
  }
  private pubblica(): void { this.op.pubblica(this.stato()); }

  // ---------- chiamate ----------
  private async chiama(nome: string, argomenti: Record<string, unknown>, secondi = 60): Promise<{ dati: unknown; testo: string }> {
    if (!this.client) throw new ErroreHiggsfield("Higgsfield non è collegato.", "Apri le Impostazioni e clicca Collega.");
    if (!this.strumenti.has(nome)) throw new ErroreHiggsfield(`Higgsfield non offre più lo strumento «${nome}».`, "Controlla i nomi nelle Impostazioni: il server li ha cambiati.");
    const r = leggiRisposta(await this.client.callTool({ name: nome, arguments: argomenti }, undefined, { timeout: secondi * 1000 }));
    if (r.errore) throw new ErroreHiggsfield(`Higgsfield ha risposto con un errore: ${r.testo.replace(/https?:\/\/\S+/g, "…").slice(0, 240)}`);
    return r;
  }

  async leggiSaldo(): Promise<number | null> {
    const r = await this.chiama(this.op.config.strumenti.saldo, {});
    this.saldo = numeroCrediti(r.dati, /^credits?$|^balance$|credit_balance/i);
    const piani = trova(r.dati, (k, v) => (typeof v === "string" && /plan/i.test(k) ? v : undefined));
    this.piano = piani[0] ?? null;
    this.pubblica();
    return this.saldo;
  }

  /** Quanto costa una foto, senza generarla. Il preventivo vale 10 minuti e una sola generazione. */
  async preventivoFoto(richiesta: string, opzioni: { formato?: string; uso?: string; trasparente?: boolean } = {}): Promise<Preventivo> {
    const modello = this.op.config.modelli.foto;
    const params: Record<string, unknown> = { model: modello, prompt: richiesta, aspect_ratio: opzioni.formato ?? "9:16", use_case: opzioni.uso ?? "people_lifestyle", count: 1, use_unlim: false };
    if (opzioni.trasparente) params["background"] = "transparent";
    const r = await this.chiama(this.op.config.strumenti.costoFoto, { params, context: "Quote one image before asking the user to confirm." });
    const costo = numeroCrediti(r.dati, /cost|credits?_?(required|total|needed)?$|price|total/i);
    if (costo === null) throw new ErroreHiggsfield("Non sono riuscito a leggere il costo dalla risposta di Higgsfield.", "Non genero niente senza sapere il costo. Riprova tra poco.");
    const saldo = (await this.leggiSaldo()) ?? 0;
    const p: Preventivo = { id: crypto.randomBytes(8).toString("hex"), richiesta, modello, costo, saldo, dopo: Math.round((saldo - costo) * 100) / 100 };
    this.preventivi.clear();
    this.preventivi.set(p.id, p);
    this.parametri.set(p.id, params);
    setTimeout(() => { this.preventivi.delete(p.id); this.parametri.delete(p.id); }, 10 * 60_000).unref();
    return p;
  }
  private parametri = new Map<string, Record<string, unknown>>();

  // ---------- voce ----------
  /** Le voci dell'account: prima quelle create da Alex, poi quelle gia' pronte. */
  async voci(): Promise<Voce[]> {
    const r = await this.chiama(this.op.config.strumenti.voci, { size: 100 });
    const fatte: Voce[] = [];
    for (const m of r.testo.matchAll(/^- (.+?) \(voice_id=([0-9a-f-]{36}), voice_type=(preset|element)\)/gim)) fatte.push({ id: m[2]!, nome: m[1]!.slice(0, 60), sua: m[3] === "element" });
    if (fatte.length === 0) {
      // risposta a oggetti invece che a righe
      trova(r.dati, (_k, v) => {
        const o = v as { voice_id?: unknown; id?: unknown; name?: unknown; voice_type?: unknown } | null;
        const id = o && typeof o === "object" ? (typeof o.voice_id === "string" ? o.voice_id : typeof o.id === "string" ? o.id : null) : null;
        if (id && UUID.test(id) && typeof o!.name === "string" && typeof o!.voice_type === "string") fatte.push({ id, nome: o!.name.slice(0, 60), sua: o!.voice_type === "element" });
        return undefined;
      });
    }
    this.elencoVoci = fatte;
    return fatte.sort((a, b) => Number(b.sua) - Number(a.sua));
  }
  private elencoVoci: Voce[] = [];

  /** Quanto costa far dire questo testo a questa voce, senza generarlo. */
  async preventivoVoce(testo: string, voce: string): Promise<Preventivo> {
    const v = this.elencoVoci.find((x) => x.id === voce) ?? (await this.voci()).find((x) => x.id === voce);
    if (!v) throw new ErroreHiggsfield("Questa voce non è più nel tuo account Higgsfield.", "Scegline un'altra dall'elenco.");
    const cfg = this.op.config.voce;
    const params: Record<string, unknown> = { model: cfg.modello, variant: cfg.variante, voice_type: v.sua ? "element" : "preset", voice_id: v.id, prompt: testo, use_unlim: false };
    const r = await this.chiama(this.op.config.strumenti.costoAudio, { params, context: "Quote one voice-over before asking the user to confirm." });
    const costo = numeroCrediti(r.dati, /cost|credits?_?(required|total|needed)?$|price|total/i);
    if (costo === null) throw new ErroreHiggsfield("Non sono riuscito a leggere il costo dalla risposta di Higgsfield.", "Non genero niente senza sapere il costo. Riprova tra poco.");
    const saldo = (await this.leggiSaldo()) ?? 0;
    const p: Preventivo = { id: crypto.randomBytes(8).toString("hex"), richiesta: `Voce «${v.nome}»: ${testo.length} caratteri`, modello: `${cfg.modello} · ${cfg.variante}`, costo, saldo, dopo: Math.round((saldo - costo) * 100) / 100 };
    this.preventivi.clear();
    this.preventivi.set(p.id, p);
    this.parametri.set(p.id, params);
    setTimeout(() => { this.preventivi.delete(p.id); this.parametri.delete(p.id); }, 10 * 60_000).unref();
    return p;
  }
  generaVoce(idPreventivo: string): Promise<Generato> { return this.genera(idPreventivo, "audio"); }

  // ---------- pacchetto: voce e immagini di un reel, un solo preventivo e un solo clic ----------
  private pacchetti = new Map<string, { voce: Record<string, unknown>; foto: { params: Record<string, unknown>; tipo: "persona" | "ambiente" }[]; costoVoce: number; costoFoto: number; totale: number; saldo: number }>();

  async preventivoPacchetto(testo: string, voce: string, foto: { tipo: "persona" | "ambiente"; richiesta: string }[]): Promise<Preventivo> {
    const v = this.elencoVoci.find((x) => x.id === voce) ?? (await this.voci()).find((x) => x.id === voce);
    if (!v) throw new ErroreHiggsfield("Questa voce non è più nel tuo account Higgsfield.", "Scegline un'altra dall'elenco.");
    const cfg = this.op.config;
    const pv: Record<string, unknown> = { model: cfg.voce.modello, variant: cfg.voce.variante, voice_type: v.sua ? "element" : "preset", voice_id: v.id, prompt: testo, use_unlim: false };
    const pf = foto.map((f) => ({ tipo: f.tipo, params: { model: cfg.modelli.foto, prompt: f.richiesta, aspect_ratio: "9:16", use_case: "people_lifestyle", count: 1, use_unlim: false } as Record<string, unknown> }));
    const leggi = (r: { dati: unknown }): number => {
      const c = numeroCrediti(r.dati, /cost|credits?_?(required|total|needed)?$|price|total/i);
      if (c === null) throw new ErroreHiggsfield("Non sono riuscito a leggere il costo dalla risposta di Higgsfield.", "Non genero niente senza sapere il costo. Riprova tra poco.");
      return c;
    };
    const costoVoce = leggi(await this.chiama(cfg.strumenti.costoAudio, { params: pv, context: "Quote the voice-over of a reel before asking the user to confirm." }));
    const costoFoto = pf.length ? leggi(await this.chiama(cfg.strumenti.costoFoto, { params: pf[0]!.params, context: "Quote one image of a reel before asking the user to confirm." })) : 0;
    const totale = Math.round((costoVoce + costoFoto * pf.length) * 100) / 100;
    const saldo = (await this.leggiSaldo()) ?? 0;
    const p: Preventivo = { id: crypto.randomBytes(8).toString("hex"), richiesta: `Voce «${v.nome}» (${costoVoce}) + ${pf.length} immagini (${costoFoto} l'una)`, modello: `${cfg.voce.variante} + ${cfg.modelli.foto}`, costo: totale, saldo, dopo: Math.round((saldo - totale) * 100) / 100 };
    this.pacchetti.clear();
    this.pacchetti.set(p.id, { voce: pv, foto: pf, costoVoce, costoFoto, totale, saldo });
    setTimeout(() => this.pacchetti.delete(p.id), 15 * 60_000).unref();
    return p;
  }

  /** Genera tutto il pacchetto approvato: voce e immagini insieme. La voce e' obbligatoria; un'immagine rifiutata si salta e si dice. */
  async generaPacchetto(id: string, suPasso: (fatti: number, totale: number) => void): Promise<{ voce: string; foto: { file: string; tipo: "persona" | "ambiente" }[]; saltate: string[] }> {
    const k = this.pacchetti.get(id);
    if (!k) throw new ErroreHiggsfield("Il preventivo è scaduto.", "Chiedi di nuovo il costo e conferma entro 15 minuti.");
    this.pacchetti.delete(id);
    if (k.totale > k.saldo) throw new ErroreHiggsfield(`Crediti insufficienti: servono ${k.totale}, ne hai ${k.saldo}.`, "Ricarica i crediti su Higgsfield.");
    let fatti = 0; const totale = 1 + k.foto.length;
    const uno = async (params: Record<string, unknown>, tipo: "foto" | "audio", costo: number): Promise<Generato> => {
      try { return await this.inviaEAspetta(params, tipo, { richiesta: String(params["prompt"]).slice(0, 200), modello: String(params["model"]), costo }); }
      finally { fatti++; suPasso(fatti, totale); }
    };
    const [voce, ...foto] = await Promise.allSettled([uno(k.voce, "audio", k.costoVoce), ...k.foto.map((f) => uno(f.params, "foto", k.costoFoto))]);
    void this.leggiSaldo().catch(() => { /* si rilegge dopo */ });
    if (voce!.status === "rejected") throw voce!.reason;
    const buone: { file: string; tipo: "persona" | "ambiente" }[] = [], saltate: string[] = [];
    foto.forEach((f, i) => { if (f.status === "fulfilled") buone.push({ file: f.value.file, tipo: k.foto[i]!.tipo }); else saltate.push(f.reason instanceof Error ? f.reason.message : "immagine non generata"); });
    if (buone.length === 0) throw new ErroreHiggsfield("Nessuna immagine è stata generata.", saltate[0] ?? "Riprova.");
    return { voce: voce!.value.file, foto: buone, saltate };
  }

  // ---------- il reel nuovo: voce e clip mancanti, un solo preventivo e un solo clic ----------
  private reel = new Map<string, { voce: Record<string, unknown> | null; clip: Record<string, unknown>[]; costoVoce: number; costoClip: number; totale: number; saldo: number }>();

  /** Quanto costano la voce (se serve) e le clip nuove (se servono). Non genera niente. */
  async preventivoReel(testo: string | null, voce: string | null, clip: { richiesta: string }[]): Promise<PreventivoReel> {
    const cfg = this.op.config;
    const leggi = (r: { dati: unknown }): number => {
      const c = numeroCrediti(r.dati, /cost|credits?_?(required|total|needed)?$|price|total/i);
      if (c === null) throw new ErroreHiggsfield("Non sono riuscito a leggere il costo dalla risposta di Higgsfield.", "Non genero niente senza sapere il costo. Riprova tra poco.");
      return c;
    };
    let pv: Record<string, unknown> | null = null, costoVoce = 0, nomeVoce = "";
    if (testo !== null && voce !== null) {
      const v = this.elencoVoci.find((x) => x.id === voce) ?? (await this.voci()).find((x) => x.id === voce);
      if (!v) throw new ErroreHiggsfield("Questa voce non è più nel tuo account Higgsfield.", "Scegline un'altra.");
      nomeVoce = v.nome;
      pv = { model: cfg.voce.modello, variant: cfg.voce.variante, voice_type: v.sua ? "element" : "preset", voice_id: v.id, prompt: testo, use_unlim: false };
      costoVoce = leggi(await this.chiama(cfg.strumenti.costoAudio, { params: pv, context: "Quote the voice-over of a reel before asking the user to confirm." }));
    }
    const pc = clip.map((c) => ({ model: cfg.modelli.clip, prompt: c.richiesta, aspect_ratio: cfg.clip.formato, duration: cfg.clip.secondi, resolution: cfg.clip.risoluzione, count: 1, use_unlim: false } as Record<string, unknown>));
    const costoClip = pc.length ? leggi(await this.chiama(cfg.strumenti.costoClip, { params: pc[0]!, context: "Quote one short clip of a reel before asking the user to confirm." })) : 0;
    const totale = Math.round((costoVoce + costoClip * pc.length) * 100) / 100;
    const saldo = (await this.leggiSaldo()) ?? 0;
    const p: PreventivoReel = {
      id: crypto.randomBytes(8).toString("hex"), richiesta: [pv ? `voce «${nomeVoce}»` : "", pc.length ? `${pc.length} clip` : ""].filter(Boolean).join(" + "),
      modello: [pv ? cfg.voce.variante : "", pc.length ? cfg.modelli.clip : ""].filter(Boolean).join(" + "), costo: totale, saldo, dopo: Math.round((saldo - totale) * 100) / 100,
      costoVoce, costoClip, clip: pc.length,
    };
    this.reel.clear();
    this.reel.set(p.id, { voce: pv, clip: pc, costoVoce, costoClip, totale, saldo });
    setTimeout(() => this.reel.delete(p.id), 15 * 60_000).unref();
    return p;
  }

  /** Genera quello che Alex ha appena approvato. Ogni lavoro si salva appena parte; una clip che fallisce non ferma le altre e si dice quale. */
  async generaReel(id: string, suPasso: (fatti: number, totale: number) => void): Promise<{ voce: string | null; clip: (string | null)[]; motivi: string[] }> {
    const k = this.reel.get(id);
    if (!k) throw new ErroreHiggsfield("Il preventivo è scaduto.", "Chiedi di nuovo il costo e conferma entro 15 minuti.");
    this.reel.delete(id);
    if (k.totale > k.saldo) throw new ErroreHiggsfield(`Crediti insufficienti: servono ${k.totale}, ne hai ${k.saldo}.`, "Ricarica i crediti su Higgsfield, oppure premi «Riduci il costo».");
    let fatti = 0; const totale = (k.voce ? 1 : 0) + k.clip.length;
    const uno = async (params: Record<string, unknown>, tipo: "clip" | "audio", costo: number): Promise<Generato> => {
      try { return await this.inviaEAspetta(params, tipo, { richiesta: String(params["prompt"]).slice(0, 200), modello: String(params["model"]), costo }); }
      finally { fatti++; suPasso(fatti, totale); }
    };
    const voce = k.voce ? uno(k.voce, "audio", k.costoVoce) : null;
    // le clip a due a due: il piano non ne fa partire tante insieme
    const clip: (string | null)[] = k.clip.map(() => null), motivi: string[] = [];
    let prossima = 0;
    const fila = async (): Promise<void> => {
      for (;;) {
        const i = prossima++;
        if (i >= k.clip.length) return;
        try { clip[i] = (await uno(k.clip[i]!, "clip", k.costoClip)).file; }
        catch (e) { motivi.push(e instanceof ErroreHiggsfield ? [e.message, /^Motivo: [^.]*\./.exec(e.cosaFare ?? "")?.[0]].filter(Boolean).join(" ") : "Higgsfield non l'ha consegnata."); }
      }
    };
    const esiti = await Promise.allSettled([voce ?? Promise.resolve(null), fila(), fila()]);
    void this.leggiSaldo().catch(() => { /* si rilegge dopo */ });
    if (esiti[0].status === "rejected") throw esiti[0].reason;
    return { voce: esiti[0].value ? esiti[0].value.file : null, clip, motivi };
  }

  /** Genera la foto di un preventivo gia' mostrato e approvato. Senza preventivo valido non parte niente. */
  generaFoto(idPreventivo: string): Promise<Generato> { return this.genera(idPreventivo, "foto"); }
  private async genera(idPreventivo: string, tipo: "foto" | "audio"): Promise<Generato> {
    const p = this.preventivi.get(idPreventivo); const params = this.parametri.get(idPreventivo);
    if (!p || !params) throw new ErroreHiggsfield("Il preventivo è scaduto.", "Chiedi di nuovo il costo e conferma entro 10 minuti.");
    this.preventivi.delete(idPreventivo); this.parametri.delete(idPreventivo);
    if (p.costo > p.saldo) throw new ErroreHiggsfield(`Crediti insufficienti: servono ${p.costo}, ne hai ${p.saldo}.`, "Ricarica i crediti su Higgsfield oppure scegli qualcosa che costa meno.");
    const fatto = await this.inviaEAspetta(params, tipo, p);
    void this.leggiSaldo().catch(() => { /* il saldo si rilegge al prossimo giro */ });
    return fatto;
  }
  private async inviaEAspetta(params: Record<string, unknown>, tipo: "foto" | "audio" | "clip", p: { richiesta: string; modello: string; costo: number }): Promise<Generato> {
    let risposta: { dati: unknown; testo: string };
    try {
      const st = this.op.config.strumenti;
      risposta = await this.chiama(tipo === "foto" ? st.foto : tipo === "clip" ? st.clip : st.audio, { params, context: "Generate what the user approved after seeing its cost." }, 120);
    } catch (e) {
      // un errore dichiarato dal server vuol dire che non e' partito niente; un silenzio no: in quel caso non si rispedisce
      if (e instanceof ErroreHiggsfield) throw e;
      this.op.annota(`higgsfield: invio ${tipo} senza risposta`);
      throw new ErroreHiggsfield("Non so se la richiesta è partita: Higgsfield non ha risposto.", "Non la rimando da solo, per non pagare due volte. Controlla il saldo: se è sceso, riapri Apex Cut e recupero il risultato.");
    }
    const lavori = [...new Set(trova(risposta.dati ?? risposta.testo, (k, v) => (typeof v === "string" && UUID.test(v) && /job/i.test(k) ? v : undefined)))];
    const daTesto = lavori.length ? lavori : (risposta.testo.match(/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/gi) ?? []).slice(0, 1);
    const lavoro = daTesto[0];
    if (!lavoro) throw new ErroreHiggsfield("Higgsfield non ha restituito l'identificativo del lavoro.", "Controlla il saldo su Higgsfield prima di riprovare.");
    const voce: LavoroPagato = { lavoro, richiesta: p.richiesta, modello: p.modello, costo: p.costo, tipo, quando: new Date().toISOString(), stato: "in corso", file: null, motivo: null };
    this.scriviLavoro(voce);            // subito su disco, prima di aspettare
    const fatto = await this.aspettaEScarica(voce);
    return fatto;
  }

  private async aspettaEScarica(voce: LavoroPagato): Promise<Generato> {
    const fine = Date.now() + 8 * 60_000;
    for (;;) {
      const r = await this.chiama(this.op.config.strumenti.attesa, { jobs: [{ index: 0, job_id: voce.lavoro }], timeout_seconds: 15 }, 40);
      const stati = trova(r.dati, (k, v) => (typeof v === "string" && /^status$|^state$/i.test(k) ? v.toLowerCase() : undefined));
      const indirizzi = trova(r.dati, (k, v) => (typeof v === "string" && /^https?:\/\//.test(v) && /url|result|output|file/i.test(k) ? v : undefined));
      if (stati.some((s) => /fail|error|nsfw|ip_detected|cancel|reject/.test(s))) {
        const motivo = trova(r.dati, (k, v) => (typeof v === "string" && /^error$|reason|message/i.test(k) ? v : undefined))[0] ?? stati[0] ?? "fallito";
        this.scriviLavoro({ ...voce, stato: "fallito", motivo: motivo.slice(0, 200) });
        throw new ErroreHiggsfield(/nsfw|ip_detected|reject/.test(stati.join()) ? "Higgsfield ha rifiutato questo contenuto." : "La generazione è fallita su Higgsfield.", `Motivo: ${motivo.slice(0, 160)}. Non metto una grafica al suo posto: dimmi tu se riprovare.`);
      }
      if (indirizzi.length && stati.some((s) => /complete|success|done|finish/.test(s))) {
        const file = await this.scarica(indirizzi[0]!, voce.lavoro);
        this.scriviLavoro({ ...voce, stato: "scaricato", file });
        return { id: voce.lavoro, file, lavoro: voce.lavoro, richiesta: voce.richiesta, modello: voce.modello, costo: voce.costo, quando: voce.quando, tipo: voce.tipo };
      }
      const finito = stati.some((x) => /complete|success|done|finish/.test(x));
      if (finito && !indirizzi.length) {
        this.scriviLavoro({ ...voce, stato: "incerto", motivo: "finito senza indirizzo del risultato" });
        throw new ErroreHiggsfield("Higgsfield dice che ha finito ma non mi dà il file.", "Il risultato è nel tuo account Higgsfield. Dimmelo: va aggiornata la lettura della risposta.");
      }
      await new Promise((ok) => setTimeout(ok, 1000));
      if (Date.now() > fine) throw new ErroreHiggsfield("La generazione sta impiegando troppo.", "Il lavoro è già pagato e salvato: riapri Apex Cut più tardi e lo recupero senza rifarlo.");
    }
  }

  /** Scarica subito il risultato (gli indirizzi scadono). Solo https, dimensione limitata, nome deciso qui. */
  private async scarica(indirizzo: string, nome: string): Promise<string> {
    const u = new URL(indirizzo);
    if (u.protocol !== "https:" && !(u.protocol === "http:" && u.hostname === "127.0.0.1" && new URL(this.op.config.indirizzo).hostname === "127.0.0.1")) throw new ErroreHiggsfield("Indirizzo del risultato non valido.");
    const r = await fetch(u, { redirect: "follow", signal: AbortSignal.timeout(120_000) });
    if (!r.ok) throw new ErroreHiggsfield(`Non sono riuscito a scaricare il risultato (errore ${r.status}).`, "Riapri Apex Cut: riprovo a recuperarlo.");
    const tipo = (r.headers.get("content-type") ?? "").split(";")[0]!.trim().toLowerCase();
    const est = ESTENSIONI[tipo] ?? (/\.(png|jpe?g|webp|mp4|mov|webm|mp3|wav|m4a|aac|ogg|flac)$/i.exec(u.pathname)?.[0].toLowerCase() ?? null);
    if (!est) throw new ErroreHiggsfield("Il risultato non è una foto, un video o un audio.");
    const dati = Buffer.from(await r.arrayBuffer());
    if (dati.byteLength === 0 || dati.byteLength > 400 * 1024 * 1024) throw new ErroreHiggsfield("Il file scaricato è vuoto o troppo grande.");
    fs.mkdirSync(this.archivio, { recursive: true });
    const file = path.join(this.archivio, `${nome}${est}`);
    fs.writeFileSync(`${file}.parziale`, dati); fs.renameSync(`${file}.parziale`, file);
    return file;
  }

  // ---------- registro dei lavori pagati ----------
  lavori(): LavoroPagato[] {
    try { const l = JSON.parse(fs.readFileSync(this.fileLavori, "utf8")) as LavoroPagato[]; return Array.isArray(l) ? l : []; } catch { return []; }
  }
  private scriviLavoro(v: LavoroPagato): void {
    const tutti = this.lavori().filter((x) => x.lavoro !== v.lavoro); tutti.push(v);
    fs.mkdirSync(path.dirname(this.fileLavori), { recursive: true });
    fs.writeFileSync(`${this.fileLavori}.parziale`, JSON.stringify(tutti, null, 1), { mode: 0o600 }); fs.renameSync(`${this.fileLavori}.parziale`, this.fileLavori);
  }
  /** I risultati gia' pagati e scaricati da un certo momento in poi: per riprendere un reel interrotto senza pagare due volte. */
  pagati(da: string): { tipo: Generato["tipo"]; richiesta: string; file: string }[] {
    return this.lavori().filter((x) => x.stato === "scaricato" && x.file && x.quando >= da && fs.existsSync(x.file)).map((x) => ({ tipo: x.tipo, richiesta: x.richiesta, file: x.file! }));
  }
  /** Crediti spesi dall'app in questo mese (i lavori falliti non contano). */
  spesoNelMese(): number {
    const mese = new Date().toISOString().slice(0, 7);
    return Math.round(this.lavori().filter((x) => x.stato !== "fallito" && x.quando.startsWith(mese)).reduce((s, x) => s + (x.costo ?? 0), 0) * 100) / 100;
  }
  /** Ci sono lavori pagati partiti e non ancora arrivati? */
  inSospeso(da: string): number { return this.lavori().filter((x) => (x.stato === "in corso" || x.stato === "incerto") && x.quando >= da).length; }
  /** Alla riapertura: i lavori pagati e non ancora scaricati si recuperano, non si rifanno. */
  async recupera(): Promise<number> {
    let n = 0;
    for (const v of this.lavori().filter((x) => x.stato === "in corso")) {
      try { await this.aspettaEScarica(v); n++; } catch { /* resta segnato: fallito o ancora in corso */ }
    }
    return n;
  }

  /** L'immagine come indirizzo `data:` per mostrarla nella finestra (solo file dell'archivio). */
  anteprima(file: string): string | null {
    const f = path.resolve(file);
    if (path.dirname(f) !== path.resolve(this.archivio) || !/\.(png|jpe?g|webp)$/i.test(f) || !fs.existsSync(f)) return null;
    if (fs.statSync(f).size > 12 * 1024 * 1024) return null;
    const tipo = f.toLowerCase().endsWith(".png") ? "image/png" : f.toLowerCase().endsWith(".webp") ? "image/webp" : "image/jpeg";
    return `data:${tipo};base64,${fs.readFileSync(f).toString("base64")}`;
  }
}

export function leggiConfig(file: string): ConfigHiggsfield {
  return ConfigHiggsfield.parse(JSON.parse(fs.readFileSync(file, "utf8")));
}
