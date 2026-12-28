// Prova sull'app vera il percorso automatico: scrivo un'idea, vedo il costo, un clic, e mi ritrovo il reel.
// Claude e Higgsfield sono finti e stanno sul computer stesso: non si spende niente.
// Serve un Python con numpy, scipy, opencv e pillow: APEX_CUT_PYTHON=/percorso/python node strumenti/prova-crea.cjs <cartella>
const { _electron } = require("playwright");
const { execFileSync } = require("node:child_process");
const path = require("node:path"); const fs = require("node:fs");
const OUT = path.resolve(process.argv[2] || "/tmp/prova-crea");
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, "file"), { recursive: true });
let ok = 0, tot = 0; const c = (n, v, d = "") => { tot++; if (v) ok++; console.log(`${v ? "OK  " : "NO  "} ${n}${d ? " — " + d : ""}`); };
const APP = path.resolve(__dirname, ".."); const LINUX = process.platform === "linux";
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a]);
const F = (n) => path.join(OUT, "file", n);
const misura = (f) => { const p = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration", "-of", "json", f]).toString()); const v = p.streams.find((s) => s.codec_type === "video"); return { w: v?.width, h: v?.height, audio: p.streams.some((s) => s.codec_type === "audio"), durata: Number(p.format.duration) }; };
const IDEA = "due palestre nella stessa via, una ha la fila, l'altra è vuota, perché?";
// PROVA_LUNGA=1: un reel da 20 secondi con 20 scene, per misurare i tempi veri su questo computer
const LUNGA = process.env["PROVA_LUNGA"] === "1";

// ---------- la regia che "scrive" il finto Claude, con le clip che trova nel messaggio ----------
function regia(messaggio, diversa) {
  const righe = [...messaggio.matchAll(/^- (\S+) \((persona|oggetto|luogo)\)/gm)].map((m) => ({ id: m[1], tipo: m[2] }));
  const P = righe.filter((x) => x.tipo === "persona").map((x) => x.id), L = righe.filter((x) => x.tipo === "luogo").map((x) => x.id), O = righe.filter((x) => x.tipo === "oggetto").map((x) => x.id);
  const brano = /^- (b[0-9a-f]{10}):/m.exec(messaggio)?.[1] ?? null;
  const nuove = /al massimo (\d+)/.test(messaggio);
  if (diversa) return { musica: brano, chiusura: "Fatti scegliere.", nuove: nuove ? [{ id: "n1", tipo: "persona", descrizione: "allenatore che indica il telefono", richiesta: "a gym trainer pointing at his phone, surprised" }] : [],
    scene: [
      { voce: "Stessa via, due palestre.", modello: "primo_piano_testo_dietro", clip: P[0], grande: "via", fondo: "accento", esci: "frusta" },
      { voce: "Una scoppia.", modello: "clip_piena", clip: L[0], fondo: "inchiostro", esci: "" },
      { voce: "L'altra aspetta.", modello: "cerchio_testo_dietro", clip: nuove ? "n1" : P[1], grande: "aspetta", fondo: "carta", esci: "zoom" },
      { voce: "La differenza?", modello: "parola_luminosa", clip: P[2], grande: "differenza", fondo: "inchiostro", esci: "", forte: true },
      { voce: "Come si fanno trovare.", modello: "telefono", clip: L[1], fondo: "accento", esci: "sale" },
      { voce: "Foto chiare, risposte veloci.", modello: "lista_che_cresce", clip: P[1], fondo: "carta", esci: "" },
      { voce: "E la fila arriva.", modello: "oggetto_gigante", clip: O[0], grande: "fila", fondo: "inchiostro", esci: "frusta" },
    ] };
  if (LUNGA) return { musica: brano, chiusura: "Fatti trovare.",
    nuove: nuove ? [{ id: "n1", tipo: "persona", descrizione: "ragazza in tuta che alza le spalle", richiesta: "a young woman in gym clothes shrugging, confused" }, { id: "n2", tipo: "luogo", descrizione: "palestra vuota di sera", richiesta: "an empty gym at night, nobody inside" }] : [],
    scene: [
      { voce: "Due palestre.", modello: "cerchio_testo_dietro", clip: P[0], grande: "palestre", fondo: "carta", esci: "frusta" },
      { voce: "Stessa via.", modello: "primo_piano_testo_dietro", clip: P[1], grande: "via", fondo: "accento", esci: "" },
      { voce: "Stessi attrezzi.", modello: "oggetto_gigante", clip: O[0], grande: "attrezzi", fondo: "inchiostro", esci: "frusta" },
      { voce: "Stesso prezzo.", modello: "cerchio_testo_dietro", clip: P[2], grande: "prezzo", fondo: "carta", esci: "" },
      { voce: "Una ha la fila. L'altra è vuota.", modello: "confronto", clip: L[0], clip2: L[1], fondo: "inchiostro", esci: "zoom" },
      { voce: "Perché?", modello: "parola_luminosa", clip: nuove ? "n1" : P[0], grande: "perché", fondo: "inchiostro", esci: "", forte: true, silenzio: true },
      { voce: "Guarda il telefono.", modello: "telefono", clip: L[0], fondo: "accento", esci: "sale" },
      { voce: "Chi cerca una palestra.", modello: "clip_piena", clip: nuove ? "n2" : L[1], fondo: "inchiostro", esci: "" },
      { voce: "Apre le foto.", modello: "primo_piano_testo_dietro", clip: P[1], grande: "foto", fondo: "carta", esci: "frusta" },
      { voce: "Buie? Scorre.", modello: "lista_che_cresce", clip: P[2], fondo: "accento", esci: "" },
      { voce: "Nessuna risposta? Scorre.", modello: "griglia", clips: [P[0], P[1], P[2]], fondo: "inchiostro", esci: "zoom" },
      { voce: "Orari vecchi? Scorre.", modello: "luogo_testo_in_mezzo", clip: P[0], luogo: L[1], grande: "scorre", fondo: "inchiostro", esci: "" },
      { voce: "E trova l'altra.", modello: "cerchio_testo_dietro", clip: P[1], grande: "altra", fondo: "carta", esci: "frusta" },
      { voce: "Foto chiare.", modello: "telefono", clip: L[1], fondo: "accento", esci: "" },
      { voce: "Risposte veloci.", modello: "primo_piano_testo_dietro", clip: P[2], grande: "veloci", fondo: "inchiostro", esci: "sale" },
      { voce: "Prova gratis.", modello: "oggetto_gigante", clip: O[0], grande: "gratis", fondo: "carta", esci: "" },
      { voce: "Un clic.", modello: "parola_luminosa", clip: P[0], grande: "clic", fondo: "inchiostro", esci: "frusta" },
      { voce: "Ed è in fila.", modello: "clip_piena", clip: L[0], fondo: "inchiostro", esci: "" },
      { voce: "Non vince la migliore.", modello: "cerchio_testo_dietro", clip: P[1], grande: "migliore", fondo: "accento", esci: "" },
      { voce: "Vince chi si fa trovare.", modello: "primo_piano_testo_dietro", clip: P[2], grande: "trovare", fondo: "carta", esci: "frusta" },
    ] };
  return { musica: brano, chiusura: "Fatti scegliere.",
    nuove: nuove ? [{ id: "n1", tipo: "persona", descrizione: "ragazza in tuta che alza le spalle", richiesta: "a young woman in gym clothes shrugging, confused" }, { id: "n2", tipo: "luogo", descrizione: "palestra vuota di sera", richiesta: "an empty gym at night, nobody inside" }] : [],
    scene: [
      { voce: "Due palestre.", modello: "cerchio_testo_dietro", clip: P[0], grande: "palestre", fondo: "carta", esci: "frusta" },
      { voce: "Stessa via.", modello: "primo_piano_testo_dietro", clip: P[1], grande: "via", fondo: "accento", esci: "" },
      { voce: "Una ha la fila. L'altra è vuota.", modello: "confronto", clip: L[0], clip2: L[1], fondo: "inchiostro", esci: "zoom" },
      { voce: "Perché?", modello: "parola_luminosa", clip: nuove ? "n1" : P[2], grande: "perché", fondo: "inchiostro", esci: "", forte: true, silenzio: true },
      { voce: "Hai già scelto.", modello: "telefono", clip: L[0], fondo: "accento", esci: "sale" },
      { voce: "Dal telefono.", modello: "clip_piena", clip: nuove ? "n2" : L[1], fondo: "inchiostro", esci: "" },
      { voce: "Foto buie?", modello: "lista_che_cresce", clip: P[2], fondo: "carta", esci: "frusta" },
      { voce: "Nessuno risponde?", modello: "griglia", clips: [P[0], P[1], P[2]], fondo: "accento", esci: "" },
      { voce: "Scorri.", modello: "luogo_testo_in_mezzo", clip: P[1], luogo: L[1], grande: "scorri", fondo: "inchiostro", esci: "zoom" },
      { voce: "E vai dall'altra.", modello: "oggetto_gigante", clip: O[0], grande: "altra", fondo: "carta", esci: "" },
      { voce: "Chi si vede meglio vince.", modello: "cerchio_testo_dietro", clip: P[2], grande: "vince", fondo: "accento", esci: "frusta" },
    ] };
}

(async () => {
  // materiale finto: persone e un oggetto su verde (riquadri che si muovono), due luoghi, una voce a frasi staccate, una musica
  for (const [n, col, x] of [["mario.mp4", "red", 180], ["lucia.mp4", "blue", 200], ["piero.mp4", "orange", 160], ["bilanciere.mp4", "white", 240]])
    ff("-f", "lavfi", "-i", "color=c=0x00FF00:s=720x1280:r=24:d=3", "-vf", `drawbox=x=${x}+40*sin(t*3):y=${n === "bilanciere.mp4" ? 520 : 260}:w=${n === "bilanciere.mp4" ? 280 : 360}:h=${n === "bilanciere.mp4" ? 280 : 900}:color=${col}:t=fill`, "-pix_fmt", "yuv420p", F(n));
  ff("-f", "lavfi", "-i", "testsrc2=s=720x1280:r=24:d=3", "-pix_fmt", "yuv420p", F("sala-piena.mp4"));
  ff("-f", "lavfi", "-i", "smptebars=s=720x1280:r=24:d=3", "-pix_fmt", "yuv420p", F("sala-vuota.mp4"));
  ff("-f", "lavfi", "-i", "color=c=0x00FF00:s=720x1280:r=24:d=3", "-vf", "drawbox=x=220+60*sin(t*4):y=300:w=300:h=860:color=purple:t=fill", "-pix_fmt", "yuv420p", F("generata.mp4"));
  ff("-f", "lavfi", "-i", `sine=f=220:d=${LUNGA ? 18.7 : 10.2}`, "-af", "volume='if(lt(mod(t,0.85),0.6),1,0)':eval=frame", F("voce.wav"));
  ff("-f", "lavfi", "-i", "sine=f=110:d=20", F("musica.mp3"));
  fs.writeFileSync(F("nota.txt"), "non è un video");
  const prima = fs.statSync(F("mario.mp4")).mtimeMs;

  const finto = await require("./finto-higgsfield.cjs").avvia({ crediti: 30, voce: fs.readFileSync(F("voce.wav")), clip: fs.readFileSync(F("generata.mp4")) });
  const CHIAVE = "sk-ant-api03-PROVA-finta-000000000000";
  const { fintoClaude } = await import(path.join(APP, "test", "aiuto-claude.ts"));
  const claude = await fintoClaude(CHIAVE); const viste = [];
  claude.copione((corpo) => {
    const m = corpo.messages[0].content, testo = typeof m === "string" ? m : m.filter((b) => b.type === "text").map((b) => b.text).join("\n");
    const sistema = JSON.stringify(corpo.system ?? "");
    const json = (o) => ({ blocchi: [{ type: "text", text: JSON.stringify(o) }] });
    if (Array.isArray(m) && m.some((b) => b.type === "image")) {          // le clip da descrivere
      viste.push({ tipo: "clip", modello: corpo.model });
      const nomi = { mario: ["persona", "titolare coi baffi che sorride"], lucia: ["persona", "ragazza che esulta"], piero: ["persona", "ragazzo deluso che guarda in basso"], bilanciere: ["oggetto", "bilanciere"] };
      return json([...testo.matchAll(/Clip "([^"]+)":/g)].map(([, id]) => { const k = Object.keys(nomi).find((n) => id.includes(n)); return { id, tipo: k ? nomi[k][0] : "luogo", descrizione: k ? nomi[k][1] : id.includes("piena") ? "palestra piena di gente" : "palestra vuota" }; }));
    }
    if (testo.includes("<richiesta>")) {                                    // «Cambia qualcosa»
      viste.push({ tipo: "cambio", modello: corpo.model, testo, sistema });
      if (/musica/.test(/<richiesta>\n([\s\S]*?)\n<\/richiesta>/.exec(testo)[1])) return json({ cambi: [], volumeMusica: 6 });
      return json({ cambi: [{ n: 1, grande: "due" }] });
    }
    viste.push({ tipo: "regia", modello: corpo.model, testo, sistema });
    return json(regia(testo, testo.includes("ne vuole una diversa")));
  });

  const DATI = path.join(OUT, "dati"), SCARICATI = path.join(OUT, "scaricati"); fs.mkdirSync(SCARICATI, { recursive: true });
  const lancia = () => _electron.launch({ timeout: 60000,
    executablePath: require(path.join(APP, "node_modules", "electron")),
    args: [APP, ...(LINUX ? ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [])],
    env: { ...process.env, APEX_CUT_PROGETTI: path.join(OUT, "progetti"), APEX_CUT_DATI: DATI, APEX_CUT_SCARICATI: SCARICATI, APEX_CUT_CLAUDE_PROVA: claude.indirizzo, APEX_CUT_HIGGSFIELD_PROVA: finto.indirizzo } });
  let app = await lancia(); let w = await app.firstWindow(); const errori = []; w.on("pageerror", (e) => errori.push(String(e)));
  const chiedi = (x) => w.evaluate((r) => window.apex.chiedi(r), x);
  const stato = async () => (await chiedi({ tipo: "crea.stato" })).dati;
  const fase = (f, ms = 600000) => w.waitForSelector(`.crea[data-fase="${f}"]`, { timeout: ms });
  const MOTORE = path.join(DATI, "agente"), lavoro = path.join(MOTORE, "crea", "lavoro");
  const pezzi = () => { try { return fs.readdirSync(path.join(lavoro, "scene")).filter((n) => n.endsWith(".mp4")).length; } catch { return 0; } };
  // si chiede lo stato al motore finche' non e' quello atteso
  const aspetta = async (cond, ms = 600000) => { const fine = Date.now() + ms; for (;;) { const s = await stato(); if (s && cond(s)) return s; if (Date.now() > fine) throw new Error("tempo scaduto in attesa dello stato"); await new Promise((f) => setTimeout(f, 400)); } };
  const finale = async () => (await aspetta((s) => s.fase === "fatto" && s.finale.stato !== "in corso" && s.finale.stato !== "no")).finale.stato;

  // ---------- 1. si apre sulla schermata unica ----------
  await fase("fermo", 60000);
  c("si apre su «Di cosa parla il video?», non sulla timeline", (await w.textContent(".inizio-domanda")).includes("Di cosa parla il video?") && !(await w.isVisible(".editor")) && (await w.locator("#campo-video").count()) === 0);
  c("tre scelte (durata, voce, cliente) e un tasto", (await w.locator(".crea-idea fieldset").count()) === 3 && (await w.textContent('[data-prova="crea-il-video"]')) === "Crea il video");
  c("durate 15, 20 e 30 secondi", (await w.locator(".crea-idea fieldset").nth(0).textContent()).replace(/\s/g, "") === "Durata15secondi20secondi30secondi");
  c("senza chiave, Higgsfield e clip lo dice in chiaro", (await w.locator(".crea-idea .inizio-nota").count()) >= 3, (await w.locator(".crea-idea .inizio-nota").allTextContents()).join(" | ").slice(0, 200));
  await w.screenshot({ path: path.join(OUT, "01-apertura.png") });
  await w.fill("#campo-idea", IDEA);
  const senza = await chiedi({ tipo: "crea.vai", idea: IDEA, durata: 15, voce: "uomo", cliente: "Apex Media" });
  c("senza chiave non parte e dice che cosa fare", senza.ok === false && /chiave/i.test(senza.errore.messaggio + senza.errore.cosaFare), senza.ok ? "" : senza.errore.messaggio);
  await w.click('[data-prova="a-mano"]'); await w.waitForSelector("#campo-video");
  c("«Modifica a mano» porta alla schermata di prima, con progetti e timeline", await w.isVisible("#campo-video"));
  await w.click('[data-prova="torna-crea"]'); await fase("fermo", 20000);
  c("e da lì si torna alla schermata unica", (await w.inputValue("#campo-idea")) !== null);

  // ---------- 2. chiave, Higgsfield, clip e musica ----------
  await w.evaluate((k) => window.apex.chiave.salva(k), CHIAVE);
  await chiedi({ tipo: "higgsfield.collega" });
  await aspetta((s) => s.voci.collegato && s.voci.elenco.length > 0, 60000);
  const clip = await chiedi({ tipo: "crea.clip.aggiungi", percorsi: ["mario.mp4", "lucia.mp4", "piero.mp4", "bilanciere.mp4", "sala-piena.mp4", "sala-vuota.mp4", "nota.txt"].map(F) });
  c("le clip entrano in archivio, il file che non è un video viene saltato", clip.ok && clip.dati.clip.length === 6 && clip.dati.saltate.length === 1, clip.ok ? `${clip.dati.clip.length} clip, saltate: ${clip.dati.saltate.join("; ")}` : clip.errore.messaggio);
  const tipi = Object.fromEntries((clip.dati?.clip ?? []).map((x) => [x.id, x.tipo]));
  c("le clip vengono descritte e divise in persone, oggetti e luoghi", Object.values(tipi).filter((t) => t === "persona").length === 3 && Object.values(tipi).filter((t) => t === "luogo").length === 2 && Object.values(tipi).filter((t) => t === "oggetto").length === 1 && clip.dati.clip.every((x) => x.descrizione), JSON.stringify(tipi));
  const musica = await chiedi({ tipo: "musica.aggiungi", percorsi: [F("musica.mp3")] });
  c("la musica arriva dalla mia libreria", musica.ok);
  await w.click('[data-prova="le-mie-clip"]'); await w.waitForSelector("dialog.crea-clip[open]");
  await w.waitForFunction(() => document.querySelectorAll(".crea-griglia li img").length === 6 && [...document.querySelectorAll(".crea-griglia li img")].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 20000 });
  c("«Le mie clip» mostra le 6 clip con miniatura, tipo e descrizione", (await w.locator(".crea-griglia select").evaluateAll((e) => e.map((x) => x.value).sort().join(","))) === "luogo,luogo,oggetto,persona,persona,persona" && (await w.locator(".crea-griglia textarea").evaluateAll((e) => e.every((x) => x.value.length > 3))));
  c("la finestra vede solo i nomi dei file, non i percorsi", !(await w.content()).includes(OUT));
  await w.screenshot({ path: path.join(OUT, "02-clip.png") });
  await w.keyboard.press("Escape");
  await w.waitForFunction(() => !document.querySelector("dialog.crea-clip[open]"));
  c("la voce da uomo è la mia, scelta da sola", (await w.inputValue(".crea-voce")) === "" && (await w.locator(".crea-voce option").allTextContents()).some((t) => t.includes("La mia voce (tua)")));

  // ---------- 3. idea -> costo -> un clic -> reel ----------
  await w.fill("#campo-idea", IDEA);
  await w.click(`.crea-idea fieldset:nth-of-type(1) .pasticca:has-text("${LUNGA ? 20 : 15} secondi")`);
  await w.click('[data-prova="crea-il-video"]');
  await fase("costo", 120000);
  const s1 = await stato();
  c("prima di spendere mostra il costo: voce + 2 clip nuove = 7,05 crediti", s1.preventivo && s1.preventivo.costo === 7.05 && s1.preventivo.clip.length === 2 && finto.st.generazioni === 0, JSON.stringify(s1.preventivo).slice(0, 200));
  const cartello = await w.textContent(".crea-costo");
  c("il conto dice saldo e saldo dopo, con Genera / Riduci il costo / Modifica", /Hai 30 crediti/.test(cartello) && /22,95/.test(cartello) && (await w.locator(".crea-costo .crea-azioni button").allTextContents()).join("|") === "Genera|Riduci il costo|Modifica", cartello.slice(0, 220));
  const r1 = viste.find((v) => v.tipo === "regia");
  c("l'idea arriva a Claude come argomento dentro <idea>, con le clip dell'archivio", r1 && r1.testo.includes(`<idea>\n${IDEA}\n</idea>`) && /titolare coi baffi/.test(r1.testo) && /al massimo \d+/.test(r1.testo));
  c("la regia la scrive il modello forte, le descrizioni quello veloce", r1 && /opus/.test(r1.modello) && /sonnet/.test(viste.find((v) => v.tipo === "clip").modello), `${r1?.modello} / ${viste.find((v) => v.tipo === "clip")?.modello}`);
  c("le clip chieste a Higgsfield sono su fondo verde (persone) o senza nessuno (luoghi)", finto.st.chiamate.some((x) => x.name === "estimate_video_cost" && /#00FF00/.test(x.a.params.prompt) && x.a.params.duration === 3 && x.a.params.aspect_ratio === "9:16"), JSON.stringify(finto.st.chiamate.find((x) => x.name === "estimate_video_cost")?.a.params).slice(0, 260));
  await w.screenshot({ path: path.join(OUT, "03-costo.png") });
  finto.st.rifiutaVideo = true;                                           // una delle due clip viene rifiutata da Higgsfield
  const t0 = Date.now();
  await w.click('[data-prova="genera"]');
  await w.waitForSelector(".crea-scene li img", { timeout: 300000 });
  c("i fotogrammi compaiono man mano nella pagina di avanzamento", true);
  await w.screenshot({ path: path.join(OUT, "04-avanzamento.png") });
  await w.waitForSelector('.crea[data-fase="fatto"], .crea[data-fase="errore"]', { timeout: 600000 });
  const s2 = await stato();
  c("un clic: voce, clip e reel senza toccare la timeline", s2.fase === "fatto" && !!s2.video, s2.errore ? `${s2.errore.messaggio} ${s2.errore.cosaFare}` : `${Math.round((Date.now() - t0) / 1000)} s dal clic all'anteprima`);
  c("ha speso solo quello mostrato: 1 voce + 2 clip", finto.st.generazioni === 3, String(finto.st.generazioni));
  c("la clip rifiutata non ferma il reel e viene detto: al suo posto una clip vera, non una grafica", s2.avvisi.some((a) => /clip non è stata generata/.test(a) && /rifiutato/.test(a) && /non una grafica/.test(a)), s2.avvisi.join(" | "));
  c("la clip generata resta in archivio per i prossimi video", s2.clip.length === 7 && s2.clip.filter((x) => x.origine === "generata").length === 1);
  c(`il reel ha ${LUNGA ? "almeno 18" : "12"} scene (chiusura compresa) con almeno 6 modelli diversi`, (LUNGA ? s2.video.scene >= 18 : s2.video.scene === 12) && s2.video.modelli >= 6, `${Math.round(s2.video?.durata)} secondi, ${s2.video?.scene} scene, ${s2.video?.modelli} modelli`);
  const ant = misura(path.join(lavoro, "anteprima.mp4"));
  c("anteprima a 540x960 con l'audio", ant.w === 540 && ant.h === 960 && ant.audio, JSON.stringify(ant));
  await w.waitForFunction(() => { const v = document.querySelector('[data-prova="video-fatto"]'); return v && v.readyState >= 2 && v.videoWidth > 0; }, null, { timeout: 30000 });
  c("il video parte da solo nella finestra, con Scarica / Cambia qualcosa / Rifai", (await w.locator(".crea-tre button").allTextContents()).map((t) => t.trim()).join("|") === "Scarica|Cambia qualcosa|Rifai");
  c("appena finita l'anteprima dice che sta preparando l'alta qualità", /Preparo il video in alta qualità/.test(await w.textContent(".crea-lato")));
  await w.screenshot({ path: path.join(OUT, "05-fatto.png") });
  const esitoFinale = await finale();
  const registro = async () => { await w.evaluate(() => window.apex.copiaErrori()); return (await app.evaluate(({ clipboard }) => clipboard.readText())).split("\n").filter((r) => /crea|motore/.test(r)).slice(-4).join(" | "); };
  c("il video finale si prepara da solo dopo l'anteprima", esitoFinale === "pronto", esitoFinale === "pronto" ? "" : `${esitoFinale} — ${await registro()}`);
  const fin = misura(path.join(lavoro, "finale.mp4"));
  c("video finale 1080x1920 con l'audio", fin.w === 1080 && fin.h === 1920 && fin.audio, JSON.stringify(fin));
  const s3 = await stato();
  c("i tempi veri sono a schermo, Higgsfield a parte", s3.tempi.anteprima > 0 && s3.tempi.finale > 0 && s3.tempi.higgsfield !== null && /Tempi veri:.*anteprima.*video finale.*A parte, Higgsfield/.test(await w.textContent(".crea-tempi")), await w.textContent(".crea-tempi"));
  c("ricorda di attivare «Contenuto generato dall'IA»", /Contenuto generato dall'IA/.test(await w.textContent(".crea-ia")));
  console.log(`     tempi: ${JSON.stringify(s3.tempi)}`);

  // ---------- 4. «Cambia qualcosa»: si rifà solo quello che cambia ----------
  let prima4 = pezzi(), gen = finto.st.generazioni;
  await w.click('[data-prova="cambia"]'); await w.fill("#campo-cambio", "musica più forte"); await w.keyboard.press("Enter");
  await aspetta((s) => s.fase === "fatto" && s.tempi.cambio !== null, 300000);
  await finale();
  let s4 = await stato();
  c("«musica più forte»: nessuna scena ridisegnata, niente crediti", pezzi() === prima4 && finto.st.generazioni === gen, `scene nuove: ${pezzi() - prima4}, modifica in ${s4.tempi.cambio} s`);
  const c1 = viste.find((v) => v.tipo === "cambio");
  c("la modifica va al modello veloce, dentro <richiesta>, con la regia numerata", c1 && /sonnet/.test(c1.modello) && c1.testo.includes("<richiesta>\nmusica più forte\n</richiesta>") && /"n":1/.test(c1.testo));
  prima4 = pezzi();
  await w.click('[data-prova="cambia"]'); await w.fill("#campo-cambio", "cambia la parola grande della prima scena"); await w.keyboard.press("Enter");
  await aspetta((s) => s.fase !== "fatto" || s.tempi.cambio === null, 60000);
  await aspetta((s) => s.fase === "fatto" && s.tempi.cambio !== null, 300000); await finale();
  s4 = await stato();
  c("«cambia la parola grande»: si ridisegna solo la scena toccata (una in anteprima, una nel finale)", pezzi() - prima4 === 2 && finto.st.generazioni === gen, `scene nuove: ${pezzi() - prima4}, modifica in ${s4.tempi.cambio} s`);
  console.log(`     tempi dopo la modifica: ${JSON.stringify(s4.tempi)}`);
  console.log(`MISURE ${JSON.stringify({ computer: `${require("node:os").cpus()[0].model.trim()} × ${require("node:os").cpus().length}`, secondiDiVideo: Math.round(s3.video.durata * 10) / 10, scene: s3.video.scene, anteprima540: s3.tempi.anteprima, finale1080: s3.tempi.finale, cambioDiUnaScena: s4.tempi.cambio, finaleDopoIlCambio: s4.tempi.finale })}`);

  // ---------- 5. Scarica ----------
  await w.click('[data-prova="scarica"]');
  await w.waitForFunction(() => document.body.innerText.includes("Scaricato nella cartella Download"), null, { timeout: 120000 });
  const giu = fs.readdirSync(SCARICATI);
  c("«Scarica» mette il video finale in Download, col nome dell'idea", giu.length === 1 && /^ApexCut-due-palestre.*\.mp4$/.test(giu[0]) && misura(path.join(SCARICATI, giu[0])).w === 1080, giu.join(", "));

  // ---------- 6. «Rifai», chiusura a metà generazione, riapertura ----------
  await w.click('[data-prova="rifai"]');
  await fase("costo", 120000);
  const s6 = await stato();
  const r2 = viste.filter((v) => v.tipo === "regia").at(-1);
  c("«Rifai» chiede una versione diversa e mostra di nuovo il costo", /ne vuole una diversa/.test(r2.testo) && s6.preventivo.costo === 4.05 && finto.st.generazioni === gen, JSON.stringify(s6.preventivo).slice(0, 160));
  finto.st.lento = 1e9;                                                   // Higgsfield non finisce finche' l'app resta aperta
  await w.click('[data-prova="genera"]');
  await new Promise((f) => { const t = setInterval(() => { if (finto.st.generazioni === gen + 2) { clearInterval(t); f(); } }, 200); });
  await new Promise((f) => setTimeout(f, 1500));
  await app.close();
  finto.st.lento = 1;
  app = await lancia(); w = await app.firstWindow(); w.on("pageerror", (e) => errori.push(String(e)));
  await fase("errore", 60000);
  c("riaperta dopo una chiusura a metà: lo dice e propone «Riprendi»", (await w.isVisible('[data-prova="riprendi"]')) && /chiusa mentre generavo/.test(await w.textContent(".crea-costo.errore")));
  await w.screenshot({ path: path.join(OUT, "06-riprendi.png") });
  const portachiavi = (await chiedi({ tipo: "higgsfield.stato" })).dati.protetto === true;
  if (portachiavi) {
    // sul Mac chiave e gettoni tornano dal Portachiavi: Higgsfield si ricollega da solo, non c'e' niente da rimettere a mano
    const tornato = await aspetta((s) => s.voci.collegato, 60000).then(() => true, () => false);
    c("col Portachiavi Higgsfield torna collegato da solo alla riapertura", tornato);
  } else {
    // Linux di prova, senza portachiavi: chiave e gettoni non vengono mai scritti su disco, quindi si rimettono a mano
    await w.evaluate((k) => window.apex.chiave.salva(k), CHIAVE);
    const presto = await chiedi({ tipo: "crea.riprendi" });
    c("senza Higgsfield collegato «Riprendi» non rimanda niente e dice perché", presto.ok === false && /Higgsfield/.test(presto.errore.messaggio), presto.ok ? "" : presto.errore.messaggio);
    await chiedi({ tipo: "higgsfield.collega" });
    await aspetta((s) => s.voci.collegato, 60000);
  }
  let ultimo = "";
  for (let k = 0; k < 20; k++) {                                          // finche' i lavori pagati non sono scaricati, «Riprendi» aspetta
    const r = await chiedi({ tipo: "crea.riprendi" });
    if (r.ok) { ultimo = ""; break; }
    ultimo = `${r.errore.messaggio} ${r.errore.cosaFare ?? ""}`;
    await new Promise((f) => setTimeout(f, 1500));
  }
  if (ultimo) console.log(`     «Riprendi» ha risposto: ${ultimo}`);
  await w.waitForSelector('.crea[data-fase="fatto"], .crea[data-fase="costo"]', { timeout: 600000 });
  const s7 = await stato();
  c("«Riprendi» recupera voce e clip già pagate senza rispedire niente", s7.fase === "fatto" && finto.st.generazioni === gen + 2, `fase ${s7.fase}, generazioni ${finto.st.generazioni - gen}`);
  c("il reel ripreso usa la clip generata prima della chiusura", s7.clip.filter((x) => x.origine === "generata").length === 2 && s7.video?.scene >= 8, `${s7.video?.scene} scene`);

  // ---------- 7. «Nuovo video» e «Riduci il costo» ----------
  await w.click('[data-prova="nuovo-video"]'); await w.waitForSelector('.crea[data-fase="fermo"]');
  await w.fill("#campo-idea", "perché una palestra piena non fa pubblicità"); await w.click('[data-prova="crea-il-video"]');
  await w.waitForSelector('.crea[data-fase="costo"]', { timeout: 120000 });
  const gen7 = finto.st.generazioni;
  await w.click('[data-prova="riduci"]');
  const s8 = await aspetta((s) => s.fase === "fatto" || (s.fase === "costo" && s.preventivo && s.preventivo.clip.length === 0));
  c("«Riduci il costo» usa solo le clip dell'archivio: resta da pagare al massimo la voce", (s8.fase === "fatto" || s8.preventivo.costo === 1.05) && finto.st.generazioni === gen7, s8.fase === "fatto" ? "voce già pagata: niente da spendere" : JSON.stringify(s8.preventivo).slice(0, 120));
  if (s8.fase === "costo") { await w.click('.crea-costo button:has-text("Modifica")'); await w.waitForSelector('.crea[data-fase="fermo"]'); c("«Modifica» riporta all'idea senza spendere", finto.st.generazioni === gen7 && (await w.inputValue("#campo-idea")).includes("palestra piena")); }

  // ---------- 8. sicurezza e pulizia ----------
  const grep = (cosa, dove) => require("node:child_process").spawnSync("grep", ["-rlF", cosa, ...dove]).stdout.toString().trim();
  c("la chiave non è in nessun file dell'app", !grep(CHIAVE, [DATI, path.join(OUT, "progetti"), SCARICATI]));
  c("i gettoni di Higgsfield non sono in chiaro nei file del reel", !grep("accesso-", [path.join(MOTORE, "crea")]) && !grep("rinnovo-", [path.join(MOTORE, "crea")]));
  c("gli originali non sono stati toccati", fs.statSync(F("mario.mp4")).mtimeMs === prima);
  c("nessun errore nella finestra", errori.length === 0, errori.join(" | "));
  await app.close(); await finto.chiudi(); await claude.chiudi?.();
  console.log(`${ok} su ${tot} controlli passati. Immagini in ${OUT}`); process.exit(ok === tot ? 0 : 1);
})().catch((e) => { console.error("ERRORE", e); process.exit(1); });
