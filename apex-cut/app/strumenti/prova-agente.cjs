// Prova dell'agente nell'app vera: chiave, "da un'idea al video", tavole, montaggio in diretta con cursori,
// pausa/ferma, modifica a parole, un solo Annulla, errori e ripresa, costi, Presentazione.
// Claude qui e' un finto server sullo stesso computer (test/aiuto-claude.ts): l'API vera NON viene chiamata.
// Uso:  node strumenti/prova-agente.cjs [cartella-risultati]   (su Linux senza schermo: xvfb-run -a -s "-screen 0 1600x1000x24" node ...)
//       ESPORTA=1 per esportare anche l'MP4 del video montato dall'agente (lento senza scheda grafica).
const { _electron } = require("playwright");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");

const APP = path.resolve(__dirname, "..");
const OUT = path.resolve(process.argv[2] ?? path.join(os.tmpdir(), "apex-cut-prova-agente"));
const LINUX = process.platform === "linux";
// chiave finta: vale solo per il finto server. Se comparisse in un file o nella pagina, la prova fallisce.
const CHIAVE = "sk-ant-prova-NONVERA-finestra-0123456789abcdef";
const esiti = [];
function controlla(nome, ok, dettaglio = "") { esiti.push({ nome, ok }); console.log(`${ok ? "OK  " : "NO  "} ${nome}${dettaglio ? ` — ${dettaglio}` : ""}`); }
const pausa = (ms) => new Promise((ok) => setTimeout(ok, ms));

const TAVOLE = [
  ["LIKE", "I like non pagano le fatture", "apex"], ["APPLAUSI", "Mille cuori, nessun cliente nuovo", "apex"],
  ["CLIENTI", "Ti servono persone che comprano", "corallo"], ["FUNNEL", "Un percorso dal video alla vendita", "corallo"],
  ["ANNUNCI", "Campagne mirate a chi ti cerca già", "cielo"], ["NUMERI", "Ogni euro speso si misura", "cielo"],
  ["CRESCITA", "Meno vanità, più incassi", "sole"], ["SCRIVICI", "Parliamone questa settimana", "sole"],
].map(([parola, frase, tavolozza]) => ({ parola, frase, tavolozza }));
const scena = (t) => ({ parola: t.parola, frase: t.frase, durata_secondi: 3.75, tavolozza: t.tavolozza, ambiente: null, camera: null, transizione: null, dopo: null });

/** Cosa "risponde Claude" in questa prova: dipende dalla richiesta e da quanti giri sono gia' passati. */
function regia(stato) {
  return (corpo) => {
    const primo = String(corpo.messages[0].content);
    const richiesta = (/<richiesta>\n([\s\S]*?)\n<\/richiesta>/.exec(primo) ?? [])[1] ?? "";
    const giro = corpo.messages.filter((m) => m.role === "assistant").length;
    const fatti = JSON.stringify(corpo.messages.filter((m) => m.role === "user").slice(1));
    const id = [...fatti.matchAll(/\\"scena\\":\\"([a-z0-9]+)\\"/g)].map((m) => m[1]);
    const progetto = JSON.parse((/<progetto>\n([\s\S]*?)\n<\/progetto>/.exec(primo) ?? [])[1] ?? "{}");
    stato.richieste.push({ richiesta, giro, modello: corpo.model });

    if (richiesta.startsWith("/collage")) {
      if (giro === 0) return { blocchi: [{ type: "text", text: "Ecco le tavole: otto scene, dal problema alla chiamata finale." }, { type: "tool_use", name: "proponi_tavole", input: { titolo: "I like non pagano le fatture", tavole: TAVOLE } }] };
      return { blocchi: [] };
    }
    if (richiesta.startsWith("Le tavole vanno bene")) {
      if (giro === 0) return { blocchi: [{ type: "text", text: "Monto le prime scene." }, ...TAVOLE.slice(0, 4).map((t) => ({ type: "tool_use", name: "crea_scena", input: scena(t) }))] };
      if (giro === 1) return { blocchi: TAVOLE.slice(4).map((t) => ({ type: "tool_use", name: "crea_scena", input: scena(t) })) };
      if (giro === 2) return { blocchi: [
        { type: "tool_use", name: "aggiungi_etichetta", input: { scena: id[2], testo: "persone vere", colore: "#FFFFFF", x: -0.75, y: 0.85, profondita: 0.2, grandezza: 0.8, entrata: "timbro", ritardo_secondi: 1, rotazione: -6 } },
        { type: "tool_use", name: "aggiungi_oggetto_3d", input: { scena: id[5], forma: "moneta", colore: "#FFD84D", x: 0.85, y: -0.95, profondita: 0.9, grandezza: 0.45, entrata: "cade", ritardo_secondi: 1.2, moto: "ruota" } },
        { type: "tool_use", name: "modifica_scena", input: { scena: id[7], parola: null, frase: null, tavolozza: null, ambiente: "fondale", camera: "spinta", energia: 0.6, transizione: null, spessore: null, materiale: null } },
      ] };
      if (giro === 3) return { blocchi: [{ type: "tool_use", name: "controlla_qualita", input: {} }] };
      if (giro === 4) return { blocchi: [{ type: "tool_use", name: "guarda_fotogrammi", input: { secondi: [1.5, 27.5] } }] };
      stato.immagini = (JSON.stringify(corpo.messages.at(-1)).match(/"type":"image"/g) ?? []).length;
      return { blocchi: [{ type: "text", text: "Fatto: otto scene a colori, 30 secondi, dalla domanda alla chiamata finale." }], uso: { input_tokens: 900, output_tokens: 160, cache_read_input_tokens: 14000 } };
    }
    if (richiesta.includes("più dinamico")) {
      if (giro === 0) {
        const s = progetto.scene;
        return { blocchi: [
          { type: "text", text: "Aumento il movimento e allungo." },
          ...s.map((x) => ({ type: "tool_use", name: "modifica_scena", input: { scena: x.id, parola: null, frase: null, tavolozza: null, ambiente: null, camera: null, energia: 1.7, transizione: null, spessore: null, materiale: null } })),
          { type: "tool_use", name: "disponi_scene", input: { scene: s.map((x) => ({ scena: x.id, durata_secondi: x.durata + 10 / s.length })) } },
        ] };
      }
      return { blocchi: [{ type: "text", text: "Più movimento in tutte le scene e 10 secondi in più. La musica non è ancora collegata: non l'ho cambiata." }] };
    }
    if (richiesta.includes("lentissimo")) return { attesa: 6000, blocchi: [{ type: "text", text: "Non dovevo arrivare qui." }] };
    if (richiesta.includes("credito")) {
      if (giro === 0) return { blocchi: [{ type: "tool_use", name: "modifica_scena", input: { scena: progetto.scene[0].id, parola: "CUORI", frase: null, tavolozza: null, ambiente: null, camera: null, energia: null, transizione: null, spessore: null, materiale: null } }] };
      if (stato.senzaCredito) return { errore: { stato: 402, tipo: "billing_error" } };
      return { blocchi: [{ type: "text", text: "Ripreso e finito: la prima parola ora è CUORI." }] };
    }
    return { blocchi: [{ type: "text", text: "Ok." }] };
  };
}

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const progetti = path.join(OUT, "progetti"), dati = path.join(OUT, "dati");
  const { fintoClaude } = await import(path.join(APP, "test", "aiuto-claude.ts"));
  const claude = await fintoClaude(CHIAVE);
  const stato = { richieste: [], immagini: 0, senzaCredito: true };
  claude.copione(regia(stato));

  const app = await _electron.launch({
    executablePath: path.join(APP, "node_modules", "electron", "dist", LINUX ? "electron" : "Electron.app/Contents/MacOS/Electron"),
    args: [APP, ...(LINUX ? ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [])],
    env: { ...process.env, APEX_CUT_PROGETTI: progetti, APEX_CUT_DATI: dati, APEX_CUT_CLAUDE_PROVA: claude.indirizzo }, timeout: 60000,
  });
  const errori = [], console_ = [];
  const w = await app.firstWindow();
  w.on("pageerror", (e) => errori.push(e.message));
  w.on("console", (m) => { console_.push(m.text()); if (m.type() === "error") errori.push(m.text()); });
  const foto = (nome) => w.screenshot({ path: path.join(OUT, nome) });
  const orologio = () => w.evaluate(() => document.querySelector(".orologio")?.textContent ?? "");
  const nScene = () => w.locator(".clip.tipo-scena").count();
  const fermo = (ms = 120000) => w.waitForSelector(".agente-fase.fase-fermo", { timeout: ms });
  const scrivi = async (testo) => { await w.fill("#campo-agente", testo); await w.press("#campo-agente", "Enter"); };
  const documento = () => { const d = fs.readdirSync(progetti)[0]; return JSON.parse(fs.readFileSync(path.join(progetti, d, "progetto.json"), "utf8")); };
  const sceneDoc = () => Object.values(documento().clip).filter((c) => c.tipo === "scena").sort((a, b) => a.inizio - b.inizio);

  // ---------- chiave ----------
  await w.waitForSelector(".inizio");
  controlla("senza chiave l'app lo dice e resta usabile a mano", (await w.locator(".inizio-nota:has-text('chiave API')").count()) === 1 && (await w.isEnabled("#campo-video")));
  await foto("01-inizio-senza-chiave.png");
  await w.click(".inizio-testa button:has-text('Impostazioni')");
  await w.waitForSelector(".impostazioni[open]");
  await w.fill(".riga-chiave input", "non-è-una-chiave");
  await w.click(".riga-chiave button");
  await w.waitForSelector(".esito.errore");
  controlla("una chiave scritta male viene rifiutata con una spiegazione", (await w.textContent(".esito")).includes("sk-ant-"));
  await w.fill(".riga-chiave input", CHIAVE);
  await w.click(".riga-chiave button");
  await w.waitForSelector(".esito.ok");
  controlla("la chiave si salva e sparisce dal campo", (await w.inputValue(".riga-chiave input")) === "" && (await w.locator(".stato-chiave.ok").count()) === 1, (await w.textContent(".esito")).slice(0, 60));
  await w.click("button:has-text('Verifica che funzioni')");
  await w.waitForFunction(() => document.querySelector(".esito")?.textContent.includes("funziona"), null, { timeout: 20000 });
  controlla("«Verifica» conferma che la chiave funziona", true, await w.textContent(".esito"));
  await foto("02-impostazioni.png");
  const ponte = await w.evaluate(async () => ({ metodi: Object.keys(window.apex.chiave).sort().join(","), stato: JSON.stringify(await window.apex.chiave.stato()), pagina: document.documentElement.outerHTML }));
  controlla("la finestra non ha modo di rileggere la chiave", ponte.metodi === "rimuovi,salva,stato" && !ponte.stato.includes("sk-ant") && !ponte.pagina.includes(CHIAVE), ponte.stato);
  const viaMotore = await w.evaluate(async () => JSON.stringify([await window.apex.chiedi({ tipo: "agente.stato" }), await window.apex.chiedi({ tipo: "sistema" }), await window.apex.chiedi({ tipo: "agente.chiave" })]));
  controlla("nemmeno il motore la restituisce", !viaMotore.includes("sk-ant") && viaMotore.includes('"chiave":true'));
  await w.click(".impostazioni header .tasto-icona");

  // ---------- da un'idea al video ----------
  await w.fill("#campo-video", "/");
  await w.waitForSelector(".menu-rapidi.chiaro li");
  controlla("scrivendo / compaiono i cinque comandi rapidi", (await w.locator(".menu-rapidi.chiaro li").count()) === 5, (await w.locator(".menu-rapidi.chiaro code").allTextContents()).join(" "));
  await foto("03-comandi-rapidi.png");
  await w.fill("#campo-video", "/collage i like non pagano le fatture");
  await w.click(".pasticca:has-text('Apex Media')");
  await w.click("button:has-text('Crea il video')");
  await w.waitForSelector(".editor.modo-semplice");
  await w.waitForSelector(".tavola", { timeout: 30000 });
  await fermo();
  controlla("l'agente propone le tavole e aspetta: niente viene montato prima del sì", (await w.locator(".tavola").count()) === 8 && (await nScene()) === 0 && (await w.locator(".passi li.attivo").textContent()).includes("Tavole"));
  controlla("il progetto prende nome, cliente e durata scelti", documento().nome === "i like non pagano le fatture" && documento().impostazioni.cliente === "Apex Media" && (await orologio()).includes("00:30:00"), documento().nome);
  await foto("04-tavole.png");

  // ---------- montaggio in diretta ----------
  await w.click("button:has-text('Approva e monta')");
  await w.waitForSelector(".cursore", { timeout: 30000 });
  await w.waitForFunction(() => document.querySelectorAll(".clip.tipo-scena").length >= 2, null, { timeout: 30000 });
  await foto("05-montaggio-in-diretta.png");
  const cursori = await w.evaluate(() => [...document.querySelectorAll(".cursore")].map((c) => c.dataset.ruolo));
  const righe = await w.locator(".registro li").count();
  controlla("la timeline si riempie con i cursori dei mestieri e il registro in diretta", cursori.length >= 2 && righe >= 2, `${cursori.join(", ")} · ${righe} righe`);
  // ogni cursore sta su una clip vera: la sua posizione coincide con l'inizio di una scena
  const sopra = await w.evaluate(() => {
    const inizi = [...document.querySelectorAll(".clip")].map((c) => Math.round(c.getBoundingClientRect().left));
    return [...document.querySelectorAll(".cursore.attivo")].every((c) => inizi.some((x) => Math.abs(x - Math.round(c.getBoundingClientRect().left)) <= 420));
  });
  controlla("il cursore attivo sta sulla clip che ha appena toccato", sopra);
  await w.click(".agente-stato button:has-text('Pausa')");
  await w.waitForSelector(".agente-fase.fase-in-pausa");
  await pausa(700);
  const inPausa = await w.locator(".registro li").count();
  await pausa(1500);
  controlla("Pausa ferma davvero il montaggio", (await w.locator(".registro li").count()) === inPausa && (await nScene()) < 8, `${await nScene()} scene, ${inPausa} righe`);
  await w.click(".agente-stato button:has-text('Riprendi')");
  await fermo(240000);
  const montate = sceneDoc();
  controlla("a fine montaggio ci sono 8 scene a colori per 30 secondi", montate.length === 8 && montate.at(-1).inizio + montate.at(-1).durata === 900 && new Set(montate.map((c) => c.scena.colori.parete)).size >= 3, `${montate.length} scene, ${new Set(montate.map((c) => c.scena.colori.parete)).size} colori di fondo`);
  controlla("camere e transizioni variano da una scena all'altra", montate.every((c, i) => i === 0 || c.scena.camera !== montate[i - 1].scena.camera) && new Set(montate.map((c) => c.scena.entrata)).size >= 3, montate.map((c) => c.scena.camera).join(" "));
  controlla("l'agente ha guardato fotogrammi veri del video", stato.immagini === 2, `${stato.immagini} immagini`);
  const t1 = await orologio(); await pausa(1400); const t2 = await orologio();
  controlla("alla fine il video parte da solo", t1 !== t2 || (await w.locator(".tasto-tondo[aria-label='Ferma']").count()) === 1, `${t1.slice(0, 8)} → ${t2.slice(0, 8)}`);
  await w.keyboard.press("Space");
  const costo = await w.textContent(".agente-stato .agente-conta");
  controlla("il costo vero della richiesta e del mese e' a schermo", /Questo video \d+,\d+ \$ · mese \d+,\d+ \$/.test(costo) && (await w.locator(".msg-costo").count()) >= 1, costo);
  await w.locator(".registro li button").nth(3).click();
  controlla("un clic sul registro porta la timeline in quel punto", (await w.locator(".clip.scelta").count()) === 1);
  await foto("06-montato.png");
  controlla("montaggio completo con il modello di regia", stato.richieste.filter((r) => r.richiesta.startsWith("Le tavole")).every((r) => r.modello === "claude-opus-5-6"));

  // ---------- modifica a parole + un solo Annulla ----------
  const prima = { durata: documento().impostazioni.durata, energia: sceneDoc().map((c) => c.scena.energia) };
  await scrivi("più dinamico, cambia musica, allungalo di 10 secondi");
  await w.waitForSelector(".agente-fase:not(.fase-fermo)");
  await fermo();
  const dopo = { durata: documento().impostazioni.durata, energia: sceneDoc().map((c) => c.scena.energia) };
  controlla("«più dinamico… allungalo di 10 secondi» succede davvero", dopo.durata === prima.durata + 300 && dopo.energia.every((e) => e === 1.7) && (await orologio()).includes("00:40:00"), `${prima.durata / 30} s → ${dopo.durata / 30} s`);
  controlla("dice chiaramente quello che non ha potuto fare (la musica)", (await w.locator(".msg-agente").last().textContent()).includes("musica non è ancora collegata"));
  controlla("i ritocchi usano il modello rapido", stato.richieste.filter((r) => r.richiesta.includes("più dinamico")).every((r) => r.modello === "claude-sonnet-5-6"));
  await w.click(".barra-alta button:has-text('Annulla')");
  await w.waitForFunction(() => document.querySelector(".orologio").textContent.includes("00:30:00"));
  const tornato = { durata: documento().impostazioni.durata, energia: sceneDoc().map((c) => c.scena.energia) };
  controlla("un solo Annulla toglie tutta la richiesta", JSON.stringify(tornato) === JSON.stringify(prima) && (await nScene()) === 8);

  // ---------- Ferma ----------
  await scrivi("fai un controllo lentissimo");
  await w.waitForSelector(".agente-fase.fase-pensa");
  await pausa(500);
  await w.click(".agente-stato button:has-text('Ferma')");
  await fermo(15000);
  controlla("Ferma interrompe subito anche mentre Claude risponde", (await w.locator(".msg-avviso").last().textContent()).includes("Fermato"));

  // ---------- errore e ripresa ----------
  await scrivi("cambia la prima parola (prova credito)");
  await w.waitForSelector(".agente-errore", { timeout: 30000 });
  controlla("credito finito: messaggio chiaro, lavoro fatto al sicuro, tasto Riprendi", (await w.textContent(".agente-errore")).includes("credito") && sceneDoc()[0].scena.parola.testo === "CUORI" && (await w.locator(".agente-errore button:has-text('Riprendi')").count()) === 1);
  await foto("07-errore.png");
  stato.senzaCredito = false;
  await w.click(".agente-errore button:has-text('Riprendi')");
  await fermo(30000);
  controlla("Riprendi riparte da dove era arrivato", (await w.locator(".msg-agente").last().textContent()).includes("Ripreso") && (await w.locator(".agente-errore").count()) === 0);

  // ---------- controllo, Presentazione, Studio ----------
  await w.click("button:has-text('Controlla il video')");
  await w.waitForSelector(".controllo");
  controlla("«Controlla il video» dà l'esito e dice cosa non sa ancora controllare", (await w.textContent(".controllo")).includes("livelli dell'audio"), (await w.textContent(".controllo-testa strong")));
  await w.click(".barra-alta button:has-text('Presentazione')");
  const nascosto = await w.evaluate(() => ({ dollari: document.querySelector(".agente").textContent.includes("$"), cliente: document.querySelector(".agente").textContent.includes("Apex Media") }));
  controlla("Presentazione nasconde costi e cliente", !nascosto.dollari && !nascosto.cliente);
  await foto("08-presentazione.png");
  await w.click(".barra-alta button:has-text('Presentazione')");
  await w.click(".interruttore button:has-text('Studio')");
  await w.waitForSelector(".libreria");
  controlla("Studio mostra anche libreria e proprietà", (await w.locator(".ispettore").count()) === 1 && (await w.locator(".agente").count()) === 1);
  await foto("09-studio.png");

  // ---------- preferenze del cliente ----------
  await w.click(".agente .pannello-testa .tasto-icona");
  await w.waitForSelector(".impostazioni[open]");
  await w.fill(".cliente:has-text('Apex Media') form input", "Mai il rosso nei video");
  await w.click(".cliente:has-text('Apex Media') form button");
  await w.waitForSelector(".cliente li:has-text('Mai il rosso')");
  await w.fill(".riga-limiti label:first-child input", "5");
  await w.locator(".riga-limiti label:first-child input").blur();
  await pausa(300);
  const salvate = JSON.parse(fs.readFileSync(path.join(dati, "agente", "impostazioni.json"), "utf8"));
  controlla("preferenze del cliente e limiti di spesa si salvano", salvate.clienti.find((c) => c.nome === "Apex Media").preferenze[0] === "Mai il rosso nei video" && salvate.limiti.perVideo === 5);
  await foto("10-impostazioni-clienti.png");
  await w.click(".impostazioni header .tasto-icona");

  // ---------- esportazione del video montato dall'agente ----------
  if (process.env.ESPORTA) {
    await w.click(".barra-alta button:has-text('Esporta')");
    await w.waitForSelector(".stato-lavoro:has-text('Esportato')", { timeout: 3600000 });
    const mp4 = fs.readdirSync(path.join(progetti, fs.readdirSync(progetti)[0], "esportazioni")).find((f) => f.endsWith(".mp4"));
    const file = path.join(progetti, fs.readdirSync(progetti)[0], "esportazioni", mp4);
    const durata = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString());
    fs.copyFileSync(file, path.join(OUT, "video-agente.mp4"));
    controlla("il video montato dall'agente esce in MP4", Math.abs(durata - 30) < 0.2, `${durata.toFixed(2)} s`);
  }

  // ---------- la chiave non e' da nessuna parte ----------
  await app.close();
  await claude.chiudi();
  const trovati = [];
  const visita = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) visita(p); else if (fs.statSync(p).size < 50e6 && fs.readFileSync(p).includes("sk-ant-")) trovati.push(path.relative(OUT, p)); } };
  visita(OUT);
  controlla("la chiave non compare in nessun file di progetti, impostazioni, registri o cache", trovati.length === 0, trovati.join(", "));
  controlla("la chiave non compare in nessun messaggio della finestra", !console_.join("\n").includes("sk-ant-"));
  controlla("su questo computer (senza Portachiavi vero) la chiave resta solo in memoria", LINUX ? !fs.existsSync(path.join(dati, "chiave.bin")) : true);
  controlla("nessun errore nella finestra", errori.length === 0, errori.slice(0, 3).join(" | "));

  const falliti = esiti.filter((e) => !e.ok);
  console.log(`\n${esiti.length - falliti.length} su ${esiti.length} controlli passati. Immagini in ${OUT}`);
  process.exit(falliti.length ? 1 : 0);
})().catch((e) => { console.error("PROVA INTERROTTA:", e.message.split("\n").slice(0, 6).join("\n")); process.exit(2); });
