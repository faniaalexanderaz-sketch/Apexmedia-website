// Processo principale: apre la finestra, tiene vivo il motore e fa passare solo i messaggi previsti.
import { app, BrowserWindow, clipboard, dialog, ipcMain, Menu, safeStorage, session, shell, systemPreferences, utilityProcess, type IpcMainInvokeEvent, type MenuItemConstructorOptions, type UtilityProcess } from "electron";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Richiesta, type Evento, type Risposta } from "../core/protocollo";

const SVILUPPO = !app.isPackaged && Boolean(process.env["ELECTRON_RENDERER_URL"]);
// Solo per le prove automatiche: impostazioni e conto delle spese in una cartella a parte, cosi' non toccano quelle vere.
if (!app.isPackaged && process.env["APEX_CUT_DATI"]) app.setPath("userData", path.resolve(process.env["APEX_CUT_DATI"]));
const MAC = process.platform === "darwin";
const ESTENSIONI = ["mp4", "mov", "m4v", "webm", "mkv", "mp3", "wav", "m4a", "aac", "png", "jpg", "jpeg", "webp"];

app.setName("Apex Cut");
// l'anteprima deve poter suonare appena premo Spazio, senza altri clic
app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");

let finestra: BrowserWindow | null = null;
let motore: UtilityProcess | null = null;
let motorePronto: Promise<void> = Promise.resolve();
let inChiusura = false;
let ultimaCartella: string | null = null;
let nRichiesta = 0;
const attese = new Map<number, (r: Risposta) => void>();
const riavvii: number[] = [];

function cartellaProgetti(): string {
  const scelta = process.env["APEX_CUT_PROGETTI"];
  if (scelta) return path.resolve(scelta);
  try { return path.join(app.getPath("videos"), "Apex Cut"); } catch { return path.join(app.getPath("home"), "Apex Cut"); }
}

function cartellaRisorse(): string {
  return app.isPackaged ? path.join(process.resourcesPath, "risorse") : path.join(app.getAppPath(), "risorse");
}

/** Un'app aperta dal Dock non vede i programmi installati con Homebrew: aggiungo le loro cartelle. */
function percorsoProgrammi(): string {
  // prima i programmi inclusi nell'app (ffmpeg e ffprobe in risorse/bin), poi quelli installati sul Mac
  const extra = [path.join(cartellaRisorse(), "bin"), ...(MAC ? ["/usr/local/bin", "/opt/homebrew/bin"] : [])];
  return [...extra, ...(process.env["PATH"] ?? "").split(path.delimiter)].filter((v, i, a) => v && a.indexOf(v) === i).join(path.delimiter);
}

// ---------- password all'apertura ----------
// Finche' non scrivo la password giusta, la finestra non puo' chiedere niente al motore e il motore non riceve
// ne' la chiave di Claude ne' l'accesso a Higgsfield. Su disco c'e' solo l'impronta della password (scrypt), mai la password.

// nelle prove automatiche (app non installata, cartella dati a parte) il blocco c'e' solo se lo chiedo
const BLOCCO_ATTIVO = app.isPackaged || !process.env["APEX_CUT_DATI"] || process.env["APEX_CUT_BLOCCO"] === "1";
const fileAccesso = (): string => path.join(app.getPath("userData"), "accesso.json");
let sbloccata = !BLOCCO_ATTIVO;
let sbagli = 0;
let fermaFino = 0;

function improntaDi(password: string, sale: Buffer): Promise<Buffer> {
  return new Promise((ok, no) => crypto.scrypt(password.normalize("NFKC"), sale, 32, { N: 32768, r: 8, p: 1, maxmem: 128 * 1024 * 1024 }, (e, k) => (e ? no(e) : ok(k))));
}
function leggiAccesso(): { sale: Buffer; impronta: Buffer } | null {
  try {
    const d = JSON.parse(fs.readFileSync(fileAccesso(), "utf8")) as { sale?: unknown; impronta?: unknown };
    if (typeof d.sale !== "string" || typeof d.impronta !== "string") return null;
    const sale = Buffer.from(d.sale, "base64"), impronta = Buffer.from(d.impronta, "base64");
    return sale.length === 16 && impronta.length === 32 ? { sale, impronta } : null;
  } catch { return null; }
}
function statoAccesso(): { stato: "aperta" | "bloccata" | "da-creare"; attesa: number } {
  if (sbloccata) return { stato: "aperta", attesa: 0 };
  return { stato: leggiAccesso() ? "bloccata" : "da-creare", attesa: Math.max(0, Math.ceil((fermaFino - Date.now()) / 1000)) };
}
/** Dopo la password giusta: il motore riceve i segreti e la finestra puo' lavorare. */
function apriTutto(): void {
  sbloccata = true; sbagli = 0; fermaFino = 0;
  consegnaSegreti();
}
function consegnaSegreti(): void {
  const m = motore;
  if (!m || !sbloccata) return;
  void motorePronto.then(() => {
    void caricaChiave().then((chiave) => { if (motore === m) m.postMessage({ chiave }); });
    void Promise.all([caricaHiggsfield(), portachiaviVero()]).then(([segreti, protetto]) => { if (motore === m) m.postMessage({ higgsfield: { segreti, protetto } }); });
  });
}
const BLOCCATA: Risposta = { ok: false, errore: { messaggio: "Apex Cut è bloccata.", cosaFare: "Scrivi la password per aprirla." } };

// ---------- chiave API ----------
// La chiave sta su disco solo cifrata dal Portachiavi di macOS (safeStorage). In chiaro esiste soltanto in memoria:
// qui, per il tempo di passarla al motore, e nel motore. Non va mai nei log, nei progetti o verso la finestra.

const fileChiave = (): string => path.join(app.getPath("userData"), "chiave.bin");
let chiaveInMemoria: string | null = null;

/**
 * C'e' un portachiavi vero? Su macOS e' il Portachiavi di sistema. Il cifrario "basic_text" di Linux
 * non protegge davvero: li' la chiave resta solo in memoria e non viene scritta su disco.
 */
async function portachiaviVero(): Promise<boolean> {
  try { if (!(await safeStorage.isAsyncEncryptionAvailable())) return false; } catch { return false; }
  return process.platform !== "linux" || safeStorage.getSelectedStorageBackend() !== "basic_text";
}

async function caricaChiave(): Promise<string | null> {
  if (chiaveInMemoria) return chiaveInMemoria;
  try {
    if (!fs.existsSync(fileChiave()) || !(await portachiaviVero())) return null;
    const letto = await safeStorage.decryptStringAsync(fs.readFileSync(fileChiave()));
    // il sistema ha cambiato la sua chiave di cifratura: riscrivo il file con quella nuova
    if (letto.shouldReEncrypt) fs.writeFileSync(fileChiave(), await safeStorage.encryptStringAsync(letto.result), { mode: 0o600 });
    chiaveInMemoria = letto.result;
    return chiaveInMemoria;
  } catch { return null; }
}

async function salvaChiave(chiave: string): Promise<{ protetta: boolean }> {
  let protetta = false;
  if (await portachiaviVero()) {
    const file = fileChiave();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, await safeStorage.encryptStringAsync(chiave), { mode: 0o600 });
    protetta = true;
  }
  chiaveInMemoria = chiave;
  motore?.postMessage({ chiave });
  return { protetta };
}

function rimuoviChiave(): void {
  chiaveInMemoria = null;
  fs.rmSync(fileChiave(), { force: true });
  motore?.postMessage({ chiave: null });
}

// ---------- Higgsfield ----------
// Gettoni di accesso e dati del collegamento: un solo file cifrato dal Portachiavi. Senza Portachiavi restano in memoria.
const fileHiggsfield = (): string => path.join(app.getPath("userData"), "higgsfield.bin");
let higgsfieldInMemoria: string | null = null;
const HIGGSFIELD_PROVA = !app.isPackaged && /^http:\/\/127\.0\.0\.1:\d+\/mcp$/.test(process.env["APEX_CUT_HIGGSFIELD_PROVA"] ?? "") ? process.env["APEX_CUT_HIGGSFIELD_PROVA"]! : null;

async function caricaHiggsfield(): Promise<string | null> {
  if (higgsfieldInMemoria) return higgsfieldInMemoria;
  try {
    if (!fs.existsSync(fileHiggsfield()) || !(await portachiaviVero())) return null;
    const letto = await safeStorage.decryptStringAsync(fs.readFileSync(fileHiggsfield()));
    if (letto.shouldReEncrypt) fs.writeFileSync(fileHiggsfield(), await safeStorage.encryptStringAsync(letto.result), { mode: 0o600 });
    higgsfieldInMemoria = letto.result;
    return higgsfieldInMemoria;
  } catch { return null; }
}
async function salvaHiggsfield(segreti: string | null): Promise<void> {
  higgsfieldInMemoria = segreti;
  try {
    if (segreti === null || !(await portachiaviVero())) return void fs.rmSync(fileHiggsfield(), { force: true });
    fs.mkdirSync(path.dirname(fileHiggsfield()), { recursive: true });
    fs.writeFileSync(fileHiggsfield(), await safeStorage.encryptStringAsync(segreti), { mode: 0o600 });
  } catch { /* resta in memoria fino alla chiusura */ }
}
/** Il motore chiede di aprire la pagina di accesso: si apre solo un indirizzo https di Higgsfield. */
function apriAccessoHiggsfield(indirizzo: unknown): void {
  if (typeof indirizzo !== "string" || indirizzo.length > 4000) return;
  let u: URL;
  try { u = new URL(indirizzo); } catch { return; }
  if (HIGGSFIELD_PROVA && u.origin === new URL(HIGGSFIELD_PROVA).origin) return void fetch(u).catch(() => { /* solo nelle prove: il finto server risponde da solo */ });
  if (u.protocol !== "https:" || !(u.hostname === "higgsfield.ai" || u.hostname.endsWith(".higgsfield.ai"))) return;
  void shell.openExternal(u.toString());
}

function manda(evento: Evento): void {
  if (finestra && !finestra.isDestroyed()) finestra.webContents.send("apex:evento", evento);
}

// ---------- motore ----------

function avviaMotore(): void {
  const moduli = path.join(app.getAppPath(), "node_modules");
  const conf = {
    cartellaProgetti: cartellaProgetti(),
    dati: path.join(app.getPath("userData"), "agente"),
    musica: path.join(app.getPath("userData"), "musica"),
    loghi: path.join(app.getPath("userData"), "loghi"),
    // solo per le prove automatiche, mai nell'app installata: un finto server di Claude sullo stesso computer
    indirizzoProva: !app.isPackaged && /^http:\/\/127\.0\.0\.1:\d+$/.test(process.env["APEX_CUT_CLAUDE_PROVA"] ?? "") ? process.env["APEX_CUT_CLAUDE_PROVA"] : null,
    // i modelli di trascrizione stanno tra i dati dell'app; solo nelle prove automatiche si puo' indicare un'altra cartella o un altro programma
    modelli: !app.isPackaged && process.env["APEX_CUT_MODELLI"] ? path.resolve(process.env["APEX_CUT_MODELLI"]) : path.join(app.getPath("userData"), "modelli"),
    ...(!app.isPackaged && process.env["APEX_CUT_WHISPER"] ? { whisper: path.resolve(process.env["APEX_CUT_WHISPER"]) } : {}),
    risorse: cartellaRisorse(),
    // il Python del motore video: nell'app installata e' incluso; in sviluppo e nelle prove si indica da fuori
    python: !app.isPackaged && process.env["APEX_CUT_PYTHON"] ? path.resolve(process.env["APEX_CUT_PYTHON"]) : null,
    higgsfieldProva: HIGGSFIELD_PROVA,
    // i reel finiti vanno nella cartella Download (nelle prove automatiche: dove dice la prova)
    scaricati: !app.isPackaged && process.env["APEX_CUT_SCARICATI"] ? path.resolve(process.env["APEX_CUT_SCARICATI"]) : app.getPath("downloads"),
    gsap: path.join(moduli, "gsap", "dist", "gsap.min.js"),
    hyperframes: { programma: process.execPath, argomenti: [path.join(moduli, "hyperframes", "bin", "hyperframes.mjs")], ambiente: { ELECTRON_RUN_AS_NODE: "1" } },
  };
  let pronto: () => void = () => {};
  motorePronto = new Promise<void>((ok) => { pronto = ok; });
  const figlio = utilityProcess.fork(path.join(__dirname, "motore.js"), [], {
    serviceName: "Apex Cut motore",
    stdio: "ignore",
    env: { ...process.env, PATH: percorsoProgrammi(), APEX_CUT_MOTORE: JSON.stringify(conf) },
  });
  motore = figlio;
  figlio.on("message", (m: { pronto?: boolean; evento?: Evento; id?: number; risposta?: Risposta; apri?: unknown; segreti?: unknown }) => {
    if (m.pronto) {
      pronto();
      return consegnaSegreti();
    }
    if ("apri" in m) return apriAccessoHiggsfield(m.apri);
    if ("segreti" in m) return void salvaHiggsfield(typeof m.segreti === "string" && m.segreti.length < 200_000 ? m.segreti : null);
    if (m.evento) {
      if (m.evento.tipo === "stato") ultimaCartella = m.evento.stato?.cartella ?? null;
      return manda(m.evento);
    }
    if (typeof m.id === "number" && m.risposta) { attese.get(m.id)?.(m.risposta); attese.delete(m.id); }
  });
  figlio.on("exit", () => {
    if (motore !== figlio) return;
    motore = null;
    for (const rispondi of attese.values()) rispondi({ ok: false, errore: { messaggio: "Il motore si è fermato mentre lavorava.", cosaFare: "Lo sto riavviando: riprova tra un momento. Il progetto è salvato." } });
    attese.clear();
    if (inChiusura) return;
    const ora = Date.now();
    riavvii.push(ora);
    while (riavvii.length && ora - riavvii[0]! > 60_000) riavvii.shift();
    if (riavvii.length > 3) {
      return manda({ tipo: "motore", attivo: false, messaggio: "Il motore non riparte. Chiudi e riapri Apex Cut: il progetto è salvato." });
    }
    manda({ tipo: "motore", attivo: false, messaggio: "Il motore si è fermato. Lo riavvio…" });
    const daRiaprire = ultimaCartella;
    avviaMotore();
    void motorePronto.then(async () => {
      if (daRiaprire) await chiediMotore({ tipo: "progetti.apri", cartella: daRiaprire });
      manda({ tipo: "motore", attivo: true, messaggio: daRiaprire ? "Motore riavviato. Il progetto è di nuovo aperto." : "Motore riavviato." });
    });
  });
}

async function chiediMotore(richiesta: Richiesta | { domanda: "errori" }): Promise<Risposta> {
  await motorePronto;
  const m = motore;
  if (!m) return { ok: false, errore: { messaggio: "Il motore non è attivo.", cosaFare: "Chiudi e riapri Apex Cut." } };
  const id = ++nRichiesta;
  return new Promise<Risposta>((ok) => {
    attese.set(id, ok);
    m.postMessage("domanda" in richiesta ? { id, domanda: richiesta.domanda } : { id, richiesta });
  });
}

// ---------- finestra ----------

const cartellaPagina = path.join(__dirname, "../renderer");

function daLaFinestra(e: IpcMainInvokeEvent): boolean {
  return Boolean(finestra && !finestra.isDestroyed() && e.senderFrame === finestra.webContents.mainFrame);
}

function creaFinestra(): void {
  finestra = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1100, minHeight: 700,
    title: "Apex Cut",
    backgroundColor: "#111111",
    show: false,
    titleBarStyle: MAC ? "hiddenInset" : "default",
    webPreferences: {
      preload: path.join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      webviewTag: false,
      spellcheck: false,
    },
  });
  finestra.once("ready-to-show", () => finestra?.show());
  finestra.on("closed", () => { finestra = null; });
  if (SVILUPPO) void finestra.loadURL(process.env["ELECTRON_RENDERER_URL"]!);
  else void finestra.loadFile(path.join(cartellaPagina, "index.html"));
}

function voceMenu(voce: string): () => void {
  return () => { if (finestra && !finestra.isDestroyed()) finestra.webContents.send("apex:menu", voce); };
}

function creaMenu(): void {
  const modello: MenuItemConstructorOptions[] = [
    ...(MAC ? [{
      label: "Apex Cut",
      submenu: [
        { role: "about", label: "Informazioni su Apex Cut" },
        { type: "separator" },
        { role: "hide", label: "Nascondi Apex Cut" },
        { role: "hideOthers", label: "Nascondi altre" },
        { role: "unhide", label: "Mostra tutte" },
        { type: "separator" },
        { role: "quit", label: "Esci da Apex Cut" },
      ],
    } as MenuItemConstructorOptions] : []),
    {
      label: "File",
      submenu: [
        { label: "Nuovo progetto", accelerator: "CmdOrCtrl+N", click: voceMenu("nuovo") },
        { label: "Importa file…", accelerator: "CmdOrCtrl+I", click: voceMenu("importa") },
        { type: "separator" },
        { label: "Esporta video", accelerator: "CmdOrCtrl+E", click: voceMenu("esporta") },
        { type: "separator" },
        { label: "Torna ai progetti", accelerator: "CmdOrCtrl+W", click: voceMenu("chiudi") },
        ...(MAC ? [] : [{ type: "separator" } as MenuItemConstructorOptions, { role: "quit", label: "Esci" } as MenuItemConstructorOptions]),
      ],
    },
    {
      label: "Modifica",
      submenu: [
        { label: "Annulla", accelerator: "CmdOrCtrl+Z", click: voceMenu("annulla") },
        { label: "Ripeti", accelerator: "Shift+CmdOrCtrl+Z", click: voceMenu("ripeti") },
        { type: "separator" },
        { role: "cut", label: "Taglia" },
        { role: "copy", label: "Copia" },
        { role: "paste", label: "Incolla" },
        { role: "selectAll", label: "Seleziona tutto" },
      ],
    },
    {
      label: "Vista",
      submenu: [
        { role: "togglefullscreen", label: "Schermo intero" },
        ...(app.isPackaged ? [] : [{ type: "separator" } as MenuItemConstructorOptions, { role: "toggleDevTools", label: "Strumenti di sviluppo" } as MenuItemConstructorOptions]),
      ],
    },
    { label: "Finestra", submenu: [{ role: "minimize", label: "Riduci" }, { role: "zoom", label: "Ingrandisci" }] },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(modello));
}

/** La pagina puo' leggere solo i propri file e parlare solo con l'anteprima locale: niente Internet. */
function chiudiLaRete(): void {
  const s = session.defaultSession;
  const radice = pathToFileURL(cartellaPagina).href.replace(/\/?$/, "/");
  // Un solo permesso: il microfono (solo audio, mai la videocamera), e solo alla pagina dell'app, per registrare la voce.
  const nostra = (wc: Electron.WebContents | null, indirizzo: string): boolean =>
    !!finestra && wc === finestra.webContents && (indirizzo.startsWith(radice) || (SVILUPPO && indirizzo.startsWith(process.env["ELECTRON_RENDERER_URL"]!)));
  s.setPermissionCheckHandler((wc, permesso, origine, dettagli) =>
    permesso === "media" && dettagli.mediaType === "audio" && nostra(wc, dettagli.requestingUrl ?? origine));
  s.setPermissionRequestHandler((wc, permesso, rispondi, dettagli) => {
    const tipi = "mediaTypes" in dettagli ? dettagli.mediaTypes ?? [] : [];
    const soloMicrofono = permesso === "media" && tipi.length > 0 && tipi.every((t) => t === "audio");
    if (!soloMicrofono || !nostra(wc, dettagli.requestingUrl)) return rispondi(false);
    // su macOS la domanda vera la fa il sistema, una volta sola ("Apex Cut vuole usare il microfono")
    if (process.platform === "darwin") void systemPreferences.askForMediaAccess("microphone").then(rispondi, () => rispondi(false));
    else rispondi(true);
  });
  s.webRequest.onBeforeRequest((dettagli, rispondi) => {
    const u = dettagli.url;
    let ok = false;
    if (u.startsWith("file:")) ok = u.startsWith(radice);
    else if (u.startsWith("devtools:") || u.startsWith("data:") || u.startsWith("blob:") || u.startsWith("chrome-extension:")) ok = true;
    else if (/^http:\/\/127\.0\.0\.1:\d+\//.test(u)) ok = true;
    else if (SVILUPPO && /^(http|ws):\/\/(localhost|127\.0\.0\.1)[:/]/.test(u)) ok = true;
    rispondi({ cancel: !ok });
  });
}

// ---------- messaggi dalla finestra ----------

function registraMessaggi(): void {
  ipcMain.handle("apex:accesso", async (e, grezzo: unknown): Promise<Risposta> => {
    if (!daLaFinestra(e)) return { ok: false, errore: { messaggio: "Richiesta non valida.", cosaFare: null } };
    const r = grezzo as { azione?: unknown; password?: unknown } | null;
    const password = typeof r?.password === "string" ? r.password : "";
    if (r?.azione === "stato") return { ok: true, dati: statoAccesso() };
    if (sbloccata) return { ok: true, dati: statoAccesso() };
    if (r?.azione === "crea") {
      if (leggiAccesso()) return { ok: false, errore: { messaggio: "La password c'è già.", cosaFare: "Scrivila per aprire Apex Cut." } };
      if (password.length < 6 || password.length > 200) return { ok: false, errore: { messaggio: "La password deve avere almeno 6 caratteri.", cosaFare: null } };
      const sale = crypto.randomBytes(16);
      const impronta = await improntaDi(password, sale);
      fs.mkdirSync(path.dirname(fileAccesso()), { recursive: true });
      fs.writeFileSync(fileAccesso(), JSON.stringify({ sale: sale.toString("base64"), impronta: impronta.toString("base64") }), { mode: 0o600 });
      apriTutto();
      return { ok: true, dati: statoAccesso() };
    }
    if (r?.azione === "sblocca") {
      const salvato = leggiAccesso();
      if (!salvato) return { ok: true, dati: statoAccesso() };
      if (Date.now() < fermaFino) return { ok: false, errore: { messaggio: "Troppi tentativi sbagliati.", cosaFare: `Aspetta ${Math.ceil((fermaFino - Date.now()) / 1000)} secondi e riprova.` } };
      if (password.length > 200) return { ok: false, errore: { messaggio: "Password sbagliata.", cosaFare: null } };
      const prova = await improntaDi(password, salvato.sale);
      if (!crypto.timingSafeEqual(prova, salvato.impronta)) {
        sbagli += 1;
        // dal quinto errore in poi si aspetta: 30 secondi, poi 60, 120... fino a 15 minuti
        if (sbagli >= 5) fermaFino = Date.now() + Math.min(900, 30 * 2 ** (sbagli - 5)) * 1000;
        return { ok: false, errore: { messaggio: "Password sbagliata.", cosaFare: sbagli >= 5 ? "Troppi tentativi: aspetta prima di riprovare." : null } };
      }
      apriTutto();
      return { ok: true, dati: statoAccesso() };
    }
    if (r?.azione === "azzera") {
      // password dimenticata: si riparte, ma la chiave di Claude e l'accesso a Higgsfield vengono cancellati. I progetti restano.
      if (!finestra) return BLOCCATA;
      const scelta = await dialog.showMessageBox(finestra, {
        type: "warning", buttons: ["Annulla", "Cancella e ricomincia"], defaultId: 0, cancelId: 0,
        message: "Hai dimenticato la password?",
        detail: "Posso farti scegliere una password nuova, ma per sicurezza cancello la chiave di Claude e scollego Higgsfield: dovrai reinserirli. I tuoi progetti e i tuoi video restano dove sono.",
      });
      if (scelta.response !== 1) return { ok: true, dati: statoAccesso() };
      for (const f of [fileAccesso(), fileChiave(), fileHiggsfield()]) fs.rmSync(f, { force: true });
      chiaveInMemoria = null; higgsfieldInMemoria = null; sbagli = 0; fermaFino = 0;
      return { ok: true, dati: statoAccesso() };
    }
    return { ok: false, errore: { messaggio: "Richiesta non valida.", cosaFare: null } };
  });

  ipcMain.handle("apex:motore", async (e, grezzo: unknown): Promise<Risposta> => {
    if (!daLaFinestra(e)) return { ok: false, errore: { messaggio: "Richiesta non valida.", cosaFare: null } };
    const letto = Richiesta.safeParse(grezzo);
    if (!letto.success) return { ok: false, errore: { messaggio: "Richiesta non valida.", cosaFare: null } };
    if (!sbloccata) return BLOCCATA;
    return chiediMotore(letto.data);
  });

  // La finestra consegna la chiave una volta e non la rivede piu': qui non esiste un messaggio per leggerla.
  ipcMain.handle("apex:chiave", async (e, grezzo: unknown): Promise<Risposta> => {
    if (!daLaFinestra(e)) return { ok: false, errore: { messaggio: "Richiesta non valida.", cosaFare: null } };
    if (!sbloccata) return BLOCCATA;
    const r = grezzo as { azione?: unknown; chiave?: unknown } | null;
    if (r?.azione === "stato") return { ok: true, dati: { presente: (await caricaChiave()) !== null, protetta: await portachiaviVero() } };
    if (r?.azione === "rimuovi") { rimuoviChiave(); return { ok: true, dati: { presente: false, protetta: await portachiaviVero() } }; }
    if (r?.azione === "salva") {
      const chiave = typeof r.chiave === "string" ? r.chiave.trim() : "";
      if (!/^sk-ant-[A-Za-z0-9_-]{20,400}$/.test(chiave)) {
        return { ok: false, errore: { messaggio: "Questa non sembra una chiave di Claude.", cosaFare: "Le chiavi iniziano con sk-ant-. Copiala intera da console.anthropic.com, sezione API keys." } };
      }
      try {
        const { protetta } = await salvaChiave(chiave);
        return { ok: true, dati: { presente: true, protetta } };
      } catch { return { ok: false, errore: { messaggio: "Non sono riuscito a salvare la chiave nel Portachiavi.", cosaFare: "Riprova. Se macOS chiede il permesso di usare il Portachiavi, consenti." } }; }
    }
    return { ok: false, errore: { messaggio: "Richiesta non valida.", cosaFare: null } };
  });

  ipcMain.handle("apex:scegli-file", async (e, uso: unknown, cliente: unknown): Promise<Risposta> => {
    if (!daLaFinestra(e) || !finestra) return { ok: false, errore: { messaggio: "Richiesta non valida.", cosaFare: null } };
    if (!sbloccata) return BLOCCATA;
    if (uso === "logo") {
      // loghi ufficiali di un cliente: SVG o PNG, copiati nella cartella dell'app cosi' come sono
      if (typeof cliente !== "string" || !cliente.trim() || cliente.length > 60) return { ok: false, errore: { messaggio: "Richiesta non valida.", cosaFare: null } };
      const loghi = await dialog.showOpenDialog(finestra, {
        title: `Aggiungi i loghi ufficiali di ${cliente}`, buttonLabel: "Aggiungi", properties: ["openFile", "multiSelections"],
        filters: [{ name: "Loghi (SVG o PNG)", extensions: ["svg", "png"] }],
      });
      if (loghi.canceled || loghi.filePaths.length === 0) return { ok: true, dati: { aggiunti: 0, saltati: [] } };
      return chiediMotore({ tipo: "loghi.aggiungi", cliente, percorsi: loghi.filePaths.slice(0, 10) });
    }
    if (uso === "reel-voce" || uso === "reel-musica" || uso === "reel-logo" || uso === "reel-persone" || uso === "reel-ambienti") {
      // file per il reel: restano dove sono, il motore si segna solo dove stanno
      const cosa = uso === "reel-voce" ? "voce" : uso === "reel-musica" ? "musica" : uso === "reel-logo" ? "logo" : "clip";
      const scelti = await dialog.showOpenDialog(finestra, {
        title: cosa === "voce" ? "Scegli la voce" : cosa === "musica" ? "Scegli la musica" : cosa === "logo" ? "Scegli il logo (PNG trasparente)" : uso === "reel-persone" ? "Persone e oggetti su fondo verde" : "Ambienti a tutto schermo",
        buttonLabel: "Usa", properties: cosa === "clip" ? ["openFile", "multiSelections"] : ["openFile"],
        filters: [cosa === "clip" ? { name: "Video e foto", extensions: ["mp4", "mov", "m4v", "webm", "mkv", "png", "jpg", "jpeg", "webp"] } : cosa === "logo" ? { name: "PNG", extensions: ["png"] } : { name: "Audio", extensions: ["mp3", "wav", "m4a", "aac"] }],
      });
      if (scelti.canceled || scelti.filePaths.length === 0) return chiediMotore({ tipo: "film.stato" });
      return chiediMotore({ tipo: "film.aggiungi", cosa, percorsi: scelti.filePaths.slice(0, 24), ...(cosa === "clip" ? { genere: uso === "reel-persone" ? "persona" : "ambiente" } : {}) });
    }
    if (uso === "clip") {
      // le clip di Alex per i reel: si copiano nell'archivio dell'app, gli originali restano dove sono
      const clip = await dialog.showOpenDialog(finestra, {
        title: "Aggiungi le tue clip (persone e oggetti su fondo verde, luoghi a tutto schermo)", buttonLabel: "Aggiungi", properties: ["openFile", "multiSelections"],
        filters: [{ name: "Video", extensions: ["mp4", "mov", "m4v", "webm"] }],
      });
      if (clip.canceled || clip.filePaths.length === 0) return chiediMotore({ tipo: "crea.stato" });
      return chiediMotore({ tipo: "crea.clip.aggiungi", percorsi: clip.filePaths.slice(0, 40) });
    }
    if (uso === "musica") {
      // brani per la libreria musicale: vengono copiati nella cartella dell'app, gli originali restano dove sono
      const brani = await dialog.showOpenDialog(finestra, {
        title: "Aggiungi brani alla libreria musicale", buttonLabel: "Aggiungi", properties: ["openFile", "multiSelections"],
        filters: [{ name: "Musica", extensions: ["mp3", "wav", "m4a", "aac"] }],
      });
      if (brani.canceled || brani.filePaths.length === 0) return chiediMotore({ tipo: "musica.elenco" });
      return chiediMotore({ tipo: "musica.aggiungi", percorsi: brani.filePaths.slice(0, 30) });
    }
    const scelta = await dialog.showOpenDialog(finestra, {
      title: "Importa video, audio o immagini",
      buttonLabel: "Importa",
      properties: ["openFile", "multiSelections"],
      filters: [{ name: "Video, audio e immagini", extensions: ESTENSIONI }],
    });
    if (scelta.canceled || scelta.filePaths.length === 0) return { ok: true, dati: { lavori: [] } };
    return chiediMotore({ tipo: "media.importa", percorsi: scelta.filePaths.slice(0, 50) });
  });

  ipcMain.handle("apex:mostra", (e, percorso: unknown): boolean => {
    if (!daLaFinestra(e) || !sbloccata || typeof percorso !== "string") return false;
    try {
      const vero = fs.realpathSync(percorso);
      const base = fs.realpathSync(cartellaProgetti());
      // anche l'archivio dei file generati con Higgsfield, che sta tra i dati dell'app
      const archivio = path.join(app.getPath("userData"), "agente", "higgsfield", "archivio");
      // e i reel scaricati: solo i file che Apex Cut ha messo nella cartella Download
      const scaricato = path.dirname(vero) === fs.realpathSync(app.getPath("downloads")) && /^ApexCut-[a-z0-9-]+\.mp4$/.test(path.basename(vero));
      if (!scaricato && !vero.startsWith(base + path.sep) && !(fs.existsSync(archivio) && vero.startsWith(fs.realpathSync(archivio) + path.sep))) return false;
      shell.showItemInFolder(vero);
      return true;
    } catch { return false; }
  });

  ipcMain.handle("apex:copia-errori", async (e): Promise<number> => {
    if (!daLaFinestra(e) || !sbloccata) return 0;
    const r = await chiediMotore({ domanda: "errori" });
    const righe = r.ok && Array.isArray(r.dati) ? (r.dati as string[]) : [];
    clipboard.writeText([
      `Apex Cut ${app.getVersion()} · Electron ${process.versions.electron} · ${process.platform} ${process.arch}`,
      righe.length ? righe.join("\n") : "Nessun errore registrato.",
    ].join("\n"));
    return righe.length;
  });
}

// ---------- avvio ----------

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => { if (finestra) { if (finestra.isMinimized()) finestra.restore(); finestra.focus(); } });
  app.on("web-contents-created", (_e, contenuti) => {
    contenuti.on("will-navigate", (ev) => ev.preventDefault());
    contenuti.on("will-attach-webview", (ev) => ev.preventDefault());
    contenuti.setWindowOpenHandler(() => ({ action: "deny" }));
  });
  app.on("before-quit", () => { inChiusura = true; motore?.kill(); });
  app.on("window-all-closed", () => { if (!MAC) app.quit(); });
  app.on("activate", () => { if (!finestra) creaFinestra(); });
  void app.whenReady().then(() => {
    chiudiLaRete();
    registraMessaggi();
    creaMenu();
    avviaMotore();
    creaFinestra();
  });
}
