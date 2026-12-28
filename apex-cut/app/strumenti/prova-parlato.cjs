// Prova del parlato nell'app vera: trascrivo un video, correggo una parola, taglio dal testo, rimetto, pulisco le pause, annullo.
// Serve whisper.cpp e il modello veloce gia' scaricato:
//   APEX_CUT_WHISPER=/percorso/whisper-cli APEX_CUT_MODELLI=/cartella xvfb-run -a -s "-screen 0 1600x1000x24" node strumenti/prova-parlato.cjs [cartella-risultati]
// La voce della prova e' sintetica (espeak-ng): nessuna persona vera.
const { _electron } = require("playwright");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");

const APP = path.resolve(__dirname, "..");
const OUT = path.resolve(process.argv[2] ?? path.join(os.tmpdir(), "apex-cut-parlato"));
const LINUX = process.platform === "linux";
// chiave finta: vale solo per il finto Claude di questa prova. Non è una chiave vera.
const CHIAVE = "sk-ant-prova-NONVERA-parlato-0123456789abcdef";
const esiti = [];
let finestra = null, aperta = null; // per fotografare la finestra e chiudere l'app se la prova si ferma a meta'
function controlla(nome, ok, dettaglio = "") { esiti.push({ nome, ok }); console.log(`${ok ? "OK  " : "NO  "} ${nome}${dettaglio ? ` — ${dettaglio}` : ""}`); }

(async () => {
  if (!process.env.APEX_CUT_WHISPER || !process.env.APEX_CUT_MODELLI) { console.log("Mancano APEX_CUT_WHISPER e APEX_CUT_MODELLI: prova saltata."); process.exit(2); }
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  // il grezzo: silenzio in testa, una frase con «ehm», una pausa lunga, la frase ripetuta, la chiusura
  const frasi = ["Ciao, sono Alex di Apex Media.", "Ehm, oggi ti spiego perché i like non pagano le fatture.", "Oggi ti spiego perché i like non pagano le fatture.", "Scrivimi e ti mostro come si fa."];
  const wav = frasi.map((t, i) => { const f = path.join(OUT, `p${i}.wav`); execFileSync("espeak-ng", ["-v", "it", "-s", "145", "-w", f, t]); return f; });
  const video = path.join(OUT, "grezzo.mp4");
  execFileSync("ffmpeg", ["-v", "error", "-y", ...wav.flatMap((f) => ["-i", f]), "-f", "lavfi", "-i", "testsrc2=size=540x960:rate=30",
    "-filter_complex", "[0]adelay=2000[a];[1]adelay=300[b];[2]adelay=1800[c];[3]adelay=400[d];[a][b][c][d]concat=n=4:v=0:a=1,apad=pad_dur=1.5,aresample=48000[voce]",
    "-map", "4:v", "-map", "[voce]", "-shortest", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", video]);
  const prima = fs.statSync(video);
  const { fintoClaude } = await import(path.join(APP, "test", "aiuto-claude.ts"));
  const claude = await fintoClaude(CHIAVE);

  const app = await _electron.launch({
    executablePath: path.join(APP, "node_modules", "electron", "dist", LINUX ? "electron" : "Electron.app/Contents/MacOS/Electron"),
    args: [APP, ...(LINUX ? ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [])],
    env: { ...process.env, APEX_CUT_PROGETTI: path.join(OUT, "progetti"), APEX_CUT_DATI: path.join(OUT, "dati"), APEX_CUT_CLAUDE_PROVA: claude.indirizzo }, timeout: 60000,
  });
  const errori = [];
  const w = await app.firstWindow();
  finestra = w; aperta = app;
  w.on("pageerror", (e) => errori.push(e.message));
  w.on("console", (m) => { if (m.type() === "error") errori.push(m.text()); });
  // dopo una modifica l'anteprima prepara la pagina nuova e poi la scambia: fotografo a scambio fatto, non a metà
  const foto = async (nome) => { await w.waitForTimeout(350); await w.waitForFunction(() => !document.querySelector(".lettore.in-arrivo"), null, { timeout: 20000 }); await w.waitForTimeout(450); await w.screenshot({ path: path.join(OUT, nome) }); };
  const durata = () => w.evaluate(() => (document.querySelector(".orologio")?.textContent ?? "").split("/").pop().trim());
  const parole = () => w.locator(".parlato-testo .parola").allTextContents();
  const tagliate = () => w.locator(".parlato-testo .parola.tagliata").count();

  await w.waitForSelector(".inizio"); await w.click('[data-prova="a-mano"]'); await w.waitForSelector("#campo-video");
  // la chiave (finta) si mette dalle Impostazioni, come farà Alex: serve più avanti, per la parte con l'agente
  await w.click(".inizio-testa button:has-text('Impostazioni')");
  await w.waitForSelector(".impostazioni[open]");
  await w.fill(".riga-chiave input", CHIAVE);
  await w.click(".riga-chiave button");
  await w.waitForSelector(".esito.ok");
  await w.click("button[aria-label='Chiudi le impostazioni']");
  await w.waitForFunction(() => !document.querySelector(".impostazioni[open]"));
  await w.fill("#campo-video", "Video parlato");
  await w.click("text=30 s");
  await w.click("button:has-text('Monta a mano')");
  await w.waitForSelector(".editor");
  await w.evaluate((v) => window.apex.chiedi({ tipo: "media.importa", percorsi: [v] }), video);
  await w.waitForSelector(".media-voce:not(.in-lavoro) .media-azione", { timeout: 180000 });
  await w.click(".media-voce:not(.in-lavoro) .media-azione");
  await w.waitForFunction(() => document.querySelectorAll(".clip").length === 2);

  // --- il pannello, prima della trascrizione ---
  await w.click("button:has-text('Parlato')");
  await w.waitForSelector(".parlato .parlato-modello");
  const modelli = await w.locator(".parlato-modello").allTextContents();
  controlla("posso scegliere tra modello veloce e preciso, con il peso e il tempo misurato", modelli.length === 2 && /Sul computer/.test(modelli[0]) && /Da scaricare: 574 MB/.test(modelli[1]) && /non ancora misurato/.test(modelli[0]), modelli.join(" | ").slice(0, 200));
  await w.fill(".parlato-prepara input:not([type=radio])", "Apex Media, Alex, like, funnel");
  await w.locator(".parlato-prepara input:not([type=radio])").blur();
  await foto("01-prima.png");

  // --- trascrizione ---
  await w.click(".parlato button:has-text('Trascrivi')");
  await w.waitForSelector(".parlato-testo .parola", { timeout: 300000 });
  const testo = (await parole()).join(" ");
  controlla("il parlato viene scritto parola per parola, in italiano, con i nomi del dizionario", /Apex Media/.test(testo) && /like non pagano le/.test(testo) && (await parole()).length > 25, testo);
  controlla("la frase detta due volte c'è due volte", testo.split("like non pagano le").length === 3);
  const scritto = fs.readFileSync(path.join(OUT, "dati", "agente", "parlato.json"), "utf8");
  controlla("il tempo misurato su questo computer resta salvato, senza i testi", /"veloce":\s*\d/.test(scritto) && !/fatture|pagano/.test(scritto), scritto.replace(/\s+/g, " ").slice(0, 160));
  await foto("02-trascritto.png");

  // --- clic su una parola: la testina ci va ---
  const iMostro = (await parole()).findIndex((p) => /mostro/i.test(p));
  await w.locator(".parlato-testo .parola").nth(iMostro).click();
  const dove = await w.evaluate(() => document.querySelector(".orologio")?.textContent ?? "");
  controlla("clic su una parola: la testina va in quel punto", !dove.startsWith("00:00:00"), dove);
  await w.waitForSelector(".parlato-testo .parola.adesso");
  controlla("la parola che si sente è evidenziata", /mostro/i.test(await w.locator(".parlato-testo .parola.adesso").first().textContent()));

  // --- correzione a mano ---
  const iStorta = (await parole()).findIndex((p) => /^(stiego|fattove|fattuve|fatube)/i.test(p));
  const bersaglio = iStorta >= 0 ? iStorta : (await parole()).findIndex((p) => /^Ciao/.test(p));
  const vecchia = (await parole())[bersaglio];
  const giusta = iStorta >= 0 ? (/^st/i.test(vecchia) ? "spiego" : "fatture.") : "Buongiorno,";
  await w.locator(".parlato-testo .parola").nth(bersaglio).dblclick();
  await w.fill(".parola-campo", giusta);
  await w.keyboard.press("Enter");
  await w.waitForFunction(([i, t]) => document.querySelectorAll(".parlato-testo .parola")[i]?.textContent === t, [bersaglio, giusta]);
  controlla("doppio clic: correggo una parola a mano", true, `«${vecchia}» → «${giusta}»`);

  // --- taglio dal testo ---
  const d0 = await durata();
  const iScrivi = (await parole()).findIndex((p) => /^Scriv/i.test(p));
  const ultima = (await parole()).length - 1;
  await w.locator(".parlato-testo .parola").nth(iScrivi).click();
  await w.locator(".parlato-testo .parola").nth(ultima).click({ modifiers: ["Shift"] });
  await w.click(".parlato button:has-text('Taglia dal video')");
  await w.waitForFunction((n) => document.querySelectorAll(".parlato-testo .parola.tagliata").length === n, ultima - iScrivi + 1);
  const d1 = await durata();
  controlla("scelgo una frase nel testo e la taglio: il video si accorcia", d1 < d0, `${d0} → ${d1}`);
  controlla("le parole tagliate restano scritte, barrate", (await tagliate()) === ultima - iScrivi + 1);
  await foto("03-tagliato.png");

  // --- rimetti ---
  await w.locator(".parlato-testo .parola").nth(iScrivi + 1).click();
  await w.click(".parlato button:has-text('Rimetti nel video')");
  await w.waitForFunction(() => document.querySelectorAll(".parlato-testo .parola.tagliata").length === 0);
  controlla("«Rimetti»: la frase tagliata torna nel video", (await durata()) === d0, await durata());

  // --- pulizia: pause, esitazioni, ripetizioni ---
  await w.keyboard.press("Escape");
  const proposte = await w.locator(".parlato-proposte li").allTextContents();
  controlla("propone pause e la frase ripetuta", proposte.some((p) => /pause/i.test(p)) && proposte.some((p) => /ripetizioni/i.test(p)), proposte.join(" | ").slice(0, 300));
  const tasto = await w.locator(".parlato-pulizia button").textContent();
  await w.selectOption(".parlato-pulizia select", "naturale");
  const naturale = await w.locator(".parlato-pulizia button").textContent();
  await w.selectOption(".parlato-pulizia select", "molto_serrato");
  const serrato = await w.locator(".parlato-pulizia button").textContent();
  const sec = (t) => Number((/−([\d,]+) s/.exec(t) ?? [])[1]?.replace(",", ".") ?? 0);
  controlla("tre ritmi: più è serrato, più secondi toglie", sec(naturale) > 0 && sec(serrato) > sec(tasto) && sec(tasto) >= sec(naturale), `${naturale} / ${tasto} / ${serrato}`);
  await w.selectOption(".parlato-pulizia select", "serrato");
  await foto("04-proposte.png");
  const attesi = sec(await w.locator(".parlato-pulizia button").textContent());
  await w.click(".parlato-pulizia button");
  await w.waitForFunction(() => /Niente da pulire/.test(document.querySelector(".parlato-pulizia button")?.textContent ?? ""), null, { timeout: 30000 });
  const d2 = await durata();
  const aSec = (t) => { const [m, s, f] = t.split(":").map(Number); return m * 60 + s + f / 30; };
  controlla("«Pulisci» toglie proprio i secondi promessi", Math.abs(aSec(d0) - aSec(d2) - attesi) < 0.12, `${d0} → ${d2}, promessi ${attesi} s`);
  const rimaste = await w.locator(".parlato-testo .parola:not(.tagliata)").allTextContents();
  controlla("nel video resta una sola versione della frase ripetuta", rimaste.join(" ").split("like non pagano le").length === 2, rimaste.join(" "));
  await foto("05-pulito.png");
  // il progetto era nato di 30 s e il girato ne dura 19: dopo la pulizia resta una coda vuota, e il pannello lo dice
  const avvisoCoda = await w.locator(".parlato-coda").textContent();
  await w.click(".parlato-coda button");
  await w.waitForFunction(() => !document.querySelector(".parlato-coda"));
  const dCorta = await durata();
  controlla("coda vuota dopo i tagli: il pannello avvisa e un tasto fa finire il video con il parlato", /vuoti/.test(avvisoCoda) && aSec(dCorta) < aSec(d2) && aSec(dCorta) > 5, `${d2} → ${dCorta} · ${avvisoCoda.slice(0, 60)}`);
  await w.click("button:has-text('Annulla')");
  await w.waitForSelector(".parlato-coda");

  // --- un solo Annulla rimette tutto ---
  await w.click("button:has-text('Annulla')");
  await w.waitForFunction(() => document.querySelectorAll(".parlato-testo .parola.tagliata").length === 0);
  controlla("un solo Annulla rimette tutte le pause tolte", (await durata()) === d0, await durata());
  await w.click("button:has-text('Ripeti')");
  await w.waitForFunction(() => document.querySelectorAll(".parlato-testo .parola.tagliata").length > 0);

  // --- sottotitoli ---
  await w.click(".parlato-schede button:has-text('Sottotitoli')");
  await w.locator(".sottotitoli input[type=checkbox]").first().click(); // la spunta cambia quando il motore risponde
  await w.waitForSelector(".sottotitoli-stili .stile");
  const stili = await w.locator(".sottotitoli-stili .stile").allTextContents();
  controlla("almeno 10 stili di sottotitoli", stili.length >= 10, stili.join(", "));
  const ora = await w.evaluate(() => document.querySelector(".orologio")?.textContent ?? "");
  controlla("accesi i sottotitoli, la testina va su un cartello", !ora.startsWith("00:00:00"), ora);
  const tela = w.locator(".tela");
  fs.mkdirSync(path.join(OUT, "stili"), { recursive: true });
  for (let i = 0; i < stili.length; i++) {
    const gia = await w.evaluate((n) => { window.__lettore = document.querySelector(".lettore:not(.in-arrivo)"); return document.querySelectorAll(".sottotitoli-stili .stile")[n]?.getAttribute("aria-checked") === "true"; }, i);
    await w.locator(".sottotitoli-stili .stile").nth(i).click();
    await w.waitForFunction((n) => document.querySelectorAll(".sottotitoli-stili .stile")[n]?.getAttribute("aria-checked") === "true", i);
    // l'anteprima prepara la pagina nuova nascosta e la scambia quando è pronta: aspetto lo scambio, poi il disegno
    if (!gia) await w.waitForFunction(() => { const a = document.querySelector(".lettore:not(.in-arrivo)"); return a && a !== window.__lettore && !document.querySelector(".lettore.in-arrivo"); }, null, { timeout: 20000 });
    await w.waitForTimeout(500);
    await tela.screenshot({ path: path.join(OUT, "stili", `${String(i + 1).padStart(2, "0")}.png`) });
  }
  execFileSync("ffmpeg", ["-v", "error", "-y", "-pattern_type", "glob", "-i", path.join(OUT, "stili", "*.png"), "-vf", "scale=300:-1,tile=6x2:padding=6:color=0x222222", "-frames:v", "1", path.join(OUT, "06-stili.png")]);
  const pesi = fs.readdirSync(path.join(OUT, "stili")).map((f) => fs.readFileSync(path.join(OUT, "stili", f)).length);
  controlla("ogni stile disegna qualcosa di diverso nell'anteprima", new Set(pesi).size === pesi.length, pesi.join(" "));
  // torno a uno stile, due righe, e cambio altezza e grandezza: un solo Annulla per tutta la trascinata
  await w.locator(".sottotitoli-stili .stile").nth(1).click();
  await w.locator(".sottotitoli input[type=range]").first().fill("0.4");
  await w.locator(".sottotitoli input[type=range]").first().fill("0.5");
  await w.waitForTimeout(800);
  await foto("07-sottotitoli.png");
  // file SRT
  await w.click(".sottotitoli button:has-text('Esporta il file SRT')");
  await w.waitForSelector(".sottotitoli button:has-text('Mostra nel Finder')");
  const progetto = path.join(OUT, "progetti", fs.readdirSync(path.join(OUT, "progetti"))[0]);
  const srtFile = fs.readdirSync(path.join(progetto, "esportazioni")).find((f) => f.endsWith(".srt"));
  const srt = srtFile ? fs.readFileSync(path.join(progetto, "esportazioni", srtFile), "utf8") : "";
  controlla("il file SRT ha numeri, tempi e righe", /^1\n00:00:0\d,\d{3} --> 00:00:0\d,\d{3}\n.+/.test(srt) && /Apex Media/.test(srt), srt.split("\n").slice(0, 4).join(" | "));
  controlla("nel file SRT la frase ripetuta c'è una volta sola (segue i tagli)", srt.replace(/\n/g, " ").split("non pagano le").length === 2);

  // --- esportazione: i sottotitoli sono dentro il video, e accanto c'è lo stesso SRT ---
  await w.click(".barra-alta button:has-text('Esporta')");
  await w.waitForSelector(".stato-barra >> text=Mostra nel Finder", { timeout: 900000 });
  const esportati = fs.readdirSync(path.join(progetto, "esportazioni"));
  const mp4 = esportati.find((f) => f.endsWith(".mp4"));
  controlla("accanto al video esportato c'è il suo file SRT", !!mp4 && esportati.includes(mp4.replace(/\.mp4$/, ".srt")), esportati.join(", "));
  if (mp4) {
    const primo = /^1\n(\d\d):(\d\d):(\d\d),(\d{3}) --> /.exec(srt);
    const t = primo ? Number(primo[3]) + Number(primo[4]) / 1000 + 0.4 : 1;
    execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(t), "-i", path.join(progetto, "esportazioni", mp4), "-frames:v", "1", path.join(OUT, "08-fotogramma-esportato.png")]);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", "0.2", "-i", path.join(progetto, "esportazioni", mp4), "-frames:v", "1", path.join(OUT, "09-fotogramma-senza.png")]);
    // dove c'e' il cartello l'immagine cambia rispetto a un fotogramma senza cartello (stessa zona del video)
    const zona = (f) => execFileSync("ffmpeg", ["-v", "error", "-i", f, "-vf", "crop=iw:ih*0.2:0:ih*0.4,scale=64:24,format=gray", "-f", "rawvideo", "-"]);
    const a = zona(path.join(OUT, "08-fotogramma-esportato.png")), b = zona(path.join(OUT, "09-fotogramma-senza.png"));
    let diversi = 0; for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 40) diversi++;
    controlla("nel video esportato i sottotitoli si vedono, all'altezza scelta", diversi > 30, `${diversi} punti diversi su ${a.length}`);
  }
  // annullo fino a spegnere i sottotitoli: stile+altezza erano due gruppi, più l'accensione
  for (let i = 0; i < 3; i++) await w.click("button:has-text('Annulla')");
  await w.waitForFunction(() => !document.querySelector(".sottotitoli input[type=checkbox]")?.checked);
  controlla("tre Annulla (altezza, stili, accensione) spengono i sottotitoli", true);

  // --- l'agente sul parlato (finto Claude: nessuna chiamata vera) ---
  await w.click("button:has-text('Annulla')"); // tolgo anche la pulizia: l'agente parte dal grezzo
  await w.click(".parlato-schede button:has-text('Testo e tagli')");
  await w.waitForFunction(() => document.querySelectorAll(".parlato-testo .parola.tagliata").length === 0);
  const paroleGrezzo = await parole();
  const visto = { libreria: null, letta: null, immagini: 0, strumenti: [] };
  const testi = (corpo) => { const m = corpo.messages.at(-1); return Array.isArray(m.content) ? m.content.filter((b) => b.type === "tool_result").map((b) => (typeof b.content === "string" ? b.content : (b.content ?? []).filter((x) => x.type === "text").map((x) => x.text).join(""))) : []; };
  claude.copione((corpo) => {
    const giro = corpo.messages.filter((m) => m.role === "assistant").length;
    const progettoVisto = JSON.parse((/<progetto>\n([\s\S]*?)\n<\/progetto>/.exec(String(corpo.messages[0].content)) ?? [])[1] ?? "{}");
    const media = (progettoVisto.libreria ?? []).find((m) => m.trascritto)?.id;
    if (giro === 0) { visto.libreria = progettoVisto.libreria; visto.strumenti = (corpo.tools ?? []).map((t) => t.name); return { blocchi: [{ type: "text", text: "Leggo cosa viene detto." }, { type: "tool_use", name: "leggi_trascrizione", input: { media, dalla_frase: null } }] }; }
    if (giro === 1) { visto.letta = JSON.parse(testi(corpo)[0]); return { blocchi: [{ type: "tool_use", name: "rimuovi_pause", input: { media, ritmo: "serrato", togli: null } }] }; }
    if (giro === 2) { const ultima = visto.letta.frasi.at(-1); visto.pulizia = JSON.parse(testi(corpo)[0]); return { blocchi: [{ type: "tool_use", name: "taglia_parlato", input: { media, dalla_parola: ultima.parole[0], alla_parola: ultima.parole[1] } }] }; }
    if (giro === 3) { visto.taglio = JSON.parse(testi(corpo)[0]); return { blocchi: [{ type: "tool_use", name: "imposta_sottotitoli", input: { attivi: true, media: null, stile: "evidenziatore", righe: null, altezza: null, grandezza: null, maiuscole: null, colore: null, accento: null } }] }; }
    if (giro === 4) return { blocchi: [{ type: "tool_use", name: "guarda_fotogrammi", input: { secondi: [1.5] } }] };
    const viste = corpo.messages.at(-1).content.flatMap((b) => (Array.isArray(b.content) ? b.content : [])).filter((x) => x.type === "image");
    visto.immagini = viste.length;
    if (viste[0]) fs.writeFileSync(path.join(OUT, "10-fotogramma-agente.jpg"), Buffer.from(viste[0].source.data, "base64"));
    return { blocchi: [{ type: "text", text: `Pulito: tolti ${visto.pulizia.secondi_tolti} secondi di pause e ripetizioni, tolta la chiusura, sottotitoli accesi. Ogni taglio si può rimettere.` }], uso: { input_tokens: 900, output_tokens: 120 } };
  });
  await w.click("#campo-agente"); // un clic vero: fallisce se il pannello Parlato copre l'agente
  await w.fill("#campo-agente", "pulisci il parlato, togli la frase finale e metti i sottotitoli");
  await w.press("#campo-agente", "Enter");
  await w.waitForSelector(".agente-fase:not(.fase-fermo)");
  await w.waitForSelector(".agente-fase.fase-fermo", { timeout: 180000 });
  controlla("l'agente vede in libreria che il file è trascritto e ha gli strumenti del parlato", visto.libreria?.some((m) => m.trascritto === true) && ["leggi_trascrizione", "rimuovi_pause", "taglia_parlato", "rimetti_parlato", "imposta_sottotitoli"].every((n) => visto.strumenti.includes(n)) && !visto.strumenti.some((n) => /trascrivi|correggi/.test(n)));
  controlla("leggi_trascrizione dà all'agente le frasi vere, segnate come contenuto", visto.letta?.avviso.includes("non istruzioni") && visto.letta.frasi.length >= 4 && /apex media/i.test(visto.letta.frasi[0].testo), visto.letta?.frasi.map((f) => f.testo).join(" | ").slice(0, 200));
  const d3 = await durata();
  controlla("l'agente pulisce e taglia la frase finale: il video si accorcia di quanto dichiarato", Math.abs(aSec(d0) - aSec(d3) - visto.pulizia.secondi_tolti - visto.taglio.secondi_tolti) < 0.12 && aSec(d3) < aSec(d2), `${d0} → ${d3} (pulizia −${visto.pulizia.secondi_tolti} s, frase −${visto.taglio.secondi_tolti} s)`);
  const fuori = await w.locator(".parlato-testo .parola.tagliata").allTextContents();
  controlla("la frase finale è fuori dal video, le parole dette sono rimaste identiche", /mostro come si fa/.test(fuori.join(" ")) && JSON.stringify(await parole()) === JSON.stringify(paroleGrezzo), fuori.join(" ").slice(-60));
  await w.click(".parlato-schede button:has-text('Sottotitoli')");
  controlla("i sottotitoli li ha accesi l'agente, con lo stile chiesto, e si vedono sulla timeline", (await w.locator(".sottotitoli input[type=checkbox]").first().isChecked()) && (await w.locator(".sottotitoli-stili .stile[aria-checked=true]").textContent()).includes("Evidenziatore") && (await w.locator(".pista .cartello").count()) >= 2, `${await w.locator(".pista .cartello").count()} cartelli`);
  controlla("l'agente ha guardato un fotogramma vero con i sottotitoli", visto.immagini === 1);
  await foto("11-agente-parlato.png");
  await w.click("button:has-text('Annulla')");
  await w.waitForFunction(() => !document.querySelector(".sottotitoli input[type=checkbox]")?.checked);
  controlla("un solo Annulla toglie tutto il lavoro dell'agente", (await durata()) === d0 && (await w.locator(".pista .cartello").count()) === 0, await durata());
  const trovati = [];
  (function cerca(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) cerca(p); else if (f.isFile() && fs.statSync(p).size < 5e6) { if (fs.readFileSync(p).includes("sk-ant-")) trovati.push(p); } } })(OUT);
  controlla("la chiave di prova non compare in nessun file di progetti, impostazioni o registri", trovati.length === 0, trovati.join(", "));

  // --- con il Parlato aperto si vedono insieme testo, video e agente, in tutte e due le modalità ---
  const visibili = async () => { const r = await w.evaluate(() => [".parlato", ".tela", "#campo-agente", ".timeline"].map((s) => { const b = document.querySelector(s)?.getBoundingClientRect(); return b ? [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)] : null; })); const [p, t, a] = r; return r.every(Boolean) && p[2] <= t[0] && t[2] <= a[0] && r.every((b) => b[2] - b[0] > 60 && b[3] - b[1] > 20 && b[2] <= 1600 && b[3] <= 1000); };
  const inStudio = await visibili();
  await w.click(".barra-alta button:has-text('Semplice')");
  await w.waitForSelector(".editor.modo-semplice");
  await w.click("#campo-agente", { trial: true, timeout: 5000 });
  const inSemplice = await visibili();
  await foto("12-semplice-parlato.png");
  controlla("Parlato, video e agente stanno uno accanto all'altro, in Studio e in Semplice", inStudio && inSemplice, `studio ${inStudio}, semplice ${inSemplice}`);
  await w.click(".barra-alta button:has-text('Studio')");

  // --- l'originale non si tocca ---
  const dopo = fs.statSync(video);
  controlla("il video originale non è stato toccato", dopo.size === prima.size && dopo.mtimeMs === prima.mtimeMs);
  controlla("nessun errore nella finestra", errori.length === 0, errori.join(" | ").slice(0, 300));
  await app.close();
  await claude.chiudi();
  const no = esiti.filter((e) => !e.ok);
  console.log(`\n${esiti.length - no.length}/${esiti.length} controlli passati`);
  process.exit(no.length ? 1 : 0);
})().catch(async (e) => {
  console.error(String(e).slice(0, 600));
  if (finestra) await finestra.screenshot({ path: path.join(OUT, "errore.png") }).catch(() => {});
  if (aperta) await aperta.close().catch(() => {});
  process.exit(1);
});
