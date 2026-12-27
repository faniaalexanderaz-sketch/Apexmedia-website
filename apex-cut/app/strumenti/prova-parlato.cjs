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
const esiti = [];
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

  const app = await _electron.launch({
    executablePath: path.join(APP, "node_modules", "electron", "dist", LINUX ? "electron" : "Electron.app/Contents/MacOS/Electron"),
    args: [APP, ...(LINUX ? ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [])],
    env: { ...process.env, APEX_CUT_PROGETTI: path.join(OUT, "progetti"), APEX_CUT_DATI: path.join(OUT, "dati") }, timeout: 60000,
  });
  const errori = [];
  const w = await app.firstWindow();
  w.on("pageerror", (e) => errori.push(e.message));
  w.on("console", (m) => { if (m.type() === "error") errori.push(m.text()); });
  const foto = (nome) => w.screenshot({ path: path.join(OUT, nome) });
  const durata = () => w.evaluate(() => (document.querySelector(".orologio")?.textContent ?? "").split("/").pop().trim());
  const parole = () => w.locator(".parlato-testo .parola").allTextContents();
  const tagliate = () => w.locator(".parlato-testo .parola.tagliata").count();

  await w.waitForSelector(".inizio");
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

  // --- un solo Annulla rimette tutto ---
  await w.click("button:has-text('Annulla')");
  await w.waitForFunction(() => document.querySelectorAll(".parlato-testo .parola.tagliata").length === 0);
  controlla("un solo Annulla rimette tutte le pause tolte", (await durata()) === d0, await durata());
  await w.click("button:has-text('Ripeti')");
  await w.waitForFunction(() => document.querySelectorAll(".parlato-testo .parola.tagliata").length > 0);

  // --- l'originale non si tocca ---
  const dopo = fs.statSync(video);
  controlla("il video originale non è stato toccato", dopo.size === prima.size && dopo.mtimeMs === prima.mtimeMs);
  controlla("nessun errore nella finestra", errori.length === 0, errori.join(" | ").slice(0, 300));
  await app.close();
  const no = esiti.filter((e) => !e.ok);
  console.log(`\n${esiti.length - no.length}/${esiti.length} controlli passati`);
  process.exit(no.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
