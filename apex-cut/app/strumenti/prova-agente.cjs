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

/** I testi dei risultati degli strumenti nell'ultimo messaggio (quello che "Claude" ha appena ricevuto). */
const risultati = (corpo) => { const m = corpo.messages.at(-1); return Array.isArray(m.content) ? m.content.filter((b) => b.type === "tool_result").map((b) => (typeof b.content === "string" ? b.content : (b.content ?? []).filter((x) => x.type === "text").map((x) => x.text).join(""))) : []; };

/** Cosa "risponde Claude" in questa prova: dipende dalla richiesta e da quanti giri sono gia' passati. */
function regia(stato) {
  return (corpo) => {
    const primo = String(corpo.messages[0].content);
    const richiesta = (/<richiesta>\n([\s\S]*?)\n<\/richiesta>/.exec(primo) ?? [])[1] ?? "";
    const giro = corpo.messages.filter((m) => m.role === "assistant").length;
    const fatti = JSON.stringify(corpo.messages.filter((m) => m.role === "user").slice(1));
    const id = [...fatti.matchAll(/\\"scena\\":\\"([a-z0-9]+)\\"/g)].map((m) => m[1]);
    const progetto = JSON.parse((/<progetto>\n([\s\S]*?)\n<\/progetto>/.exec(primo) ?? [])[1] ?? "{}");
    const loghi = JSON.parse((/<contesto>\n([\s\S]*?)\n<\/contesto>/.exec(primo) ?? [])[1] ?? "{}").loghi_del_cliente ?? [];
    stato.richieste.push({ richiesta, giro, modello: corpo.model });

    if (richiesta.startsWith("/collage")) {
      if (giro === 0) return { blocchi: [{ type: "text", text: "Ecco le tavole: otto scene, dal problema alla chiamata finale." }, { type: "tool_use", name: "proponi_tavole", input: { titolo: "I like non pagano le fatture", tavole: TAVOLE, musica: null } }] };
      return { blocchi: [] };
    }
    if (richiesta.startsWith("Le tavole vanno bene")) {
      if (giro === 0) return { blocchi: [{ type: "text", text: "Monto le prime scene." }, ...TAVOLE.slice(0, 4).map((t) => ({ type: "tool_use", name: "crea_scena", input: scena(t) }))] };
      if (giro === 1) return { blocchi: TAVOLE.slice(4).map((t) => ({ type: "tool_use", name: "crea_scena", input: scena(t) })) };
      if (giro === 2) return { blocchi: [
        { type: "tool_use", name: "aggiungi_etichetta", input: { scena: id[2], testo: "persone vere", colore: "#FFFFFF", x: -0.75, y: 0.85, profondita: 0.2, grandezza: 0.8, entrata: "timbro", ritardo_secondi: 1, rotazione: -6 } },
        { type: "tool_use", name: "aggiungi_oggetto_3d", input: { scena: id[5], forma: "moneta", colore: "#FFD84D", x: 0.85, y: -0.95, profondita: 0.9, grandezza: 0.45, entrata: "cade", ritardo_secondi: 1.2, moto: "ruota" } },
        { type: "tool_use", name: "modifica_scena", input: { scena: id[7], parola: null, frase: null, tavolozza: null, ambiente: "fondale", camera: "spinta", energia: 0.6, transizione: null, spessore: null, materiale: null, superfici: null, numero_che_sale: null } },
        // il logo ufficiale del cliente (quello con il motivo scritto) nella scena finale
        ...loghi.filter((l) => l.motivo_scritto).slice(0, 1).map((l) => ({ type: "tool_use", name: "aggiungi_logo", input: { scena: id[7], logo: l.id, x: 0, y: -0.75, profondita: 0.85, grandezza: 0.9, entrata: "spunta", ritardo_secondi: 0.4, fondo: "chiaro" } })),
      ] };
      if (giro === 3) {
        const brano = (/\((b[0-9a-f]{10})\)/.exec(richiesta) ?? [])[1]; // il brano scelto da Alex nelle tavole
        stato.branoScelto = brano ?? null;
        const suoni = { type: "tool_use", name: "imposta_effetti_sonori", input: { attivi: true } };
        return { blocchi: brano ? [{ type: "tool_use", name: "imposta_musica", input: { brano, volume: null } }, { type: "tool_use", name: "aggancia_al_ritmo", input: {} }, suoni] : [{ type: "tool_use", name: "elenca_musica", input: {} }, suoni] };
      }
      if (giro === 4) return { blocchi: [{ type: "tool_use", name: "controlla_qualita", input: {} }] };
      if (giro === 5) return { blocchi: [{ type: "tool_use", name: "guarda_fotogrammi", input: { secondi: [1.5, 27.5] } }] };
      stato.immagini = (JSON.stringify(corpo.messages.at(-1)).match(/"type":"image"/g) ?? []).length;
      // i fotogrammi veri che il motore ha mandato "a Claude": li tengo per guardarli (il secondo e' la scena con il logo)
      const viste = corpo.messages.at(-1).content.flatMap((b) => (Array.isArray(b.content) ? b.content : [])).filter((x) => x.type === "image");
      viste.forEach((v, k) => fs.writeFileSync(path.join(stato.cartella, `fotogramma-agente-${k + 1}.jpg`), Buffer.from(v.source.data, "base64")));
      return { blocchi: [{ type: "text", text: "Fatto: otto scene a colori, 30 secondi, dalla domanda alla chiamata finale." }], uso: { input_tokens: 900, output_tokens: 160, cache_read_input_tokens: 14000 } };
    }
    if (richiesta.includes("più dinamico")) {
      if (giro === 0) {
        const s = progetto.scene;
        return { blocchi: [
          { type: "text", text: "Aumento il movimento e allungo." },
          ...s.map((x) => ({ type: "tool_use", name: "modifica_scena", input: { scena: x.id, parola: null, frase: null, tavolozza: null, ambiente: null, camera: null, energia: 1.7, transizione: null, spessore: null, materiale: null, superfici: null, numero_che_sale: null } })),
          { type: "tool_use", name: "disponi_scene", input: { scene: s.map((x) => ({ scena: x.id, durata_secondi: x.durata + 10 / s.length })) } },
          { type: "tool_use", name: "elenca_musica", input: {} },
        ] };
      }
      if (giro === 1) {
        // "cambia musica": un brano diverso da quello che suona, preso dall'elenco vero appena letto
        const elenco = JSON.parse(risultati(corpo).find((t) => t.includes('"brani"')) ?? '{"brani":[]}');
        const altro = elenco.brani.find((b) => b.titolo !== elenco.in_uso && !b.licenza) ?? elenco.brani.find((b) => b.titolo !== elenco.in_uso);
        stato.cambio = { da: elenco.in_uso, a: altro?.titolo ?? null };
        if (!altro) return { blocchi: [{ type: "text", text: "Più movimento e 10 secondi in più. In libreria non c'è un altro brano: la musica resta quella." }] };
        return { blocchi: [{ type: "tool_use", name: "imposta_musica", input: { brano: altro.id, volume: null } }, { type: "tool_use", name: "aggancia_al_ritmo", input: {} }] };
      }
      const avviso = risultati(corpo).some((t) => t.includes("attenzione")) ? " Occhio: questo brano non ha la licenza scritta." : "";
      return { blocchi: [{ type: "text", text: `Più movimento in tutte le scene, 10 secondi in più e musica nuova: «${stato.cambio.a}».${avviso}` }] };
    }
    if (richiesta.includes("logo del partner")) {
      const senza = loghi.find((l) => !l.motivo_scritto);
      if (giro === 0) return { blocchi: [
        { type: "tool_use", name: "aggiungi_logo", input: { scena: progetto.scene[4].id, logo: senza?.id ?? "l0000000000", x: 0.7, y: -0.8, profondita: 0.85, grandezza: 0.6, entrata: "sale", ritardo_secondi: 1, fondo: "scuro" } },
        { type: "tool_use", name: "aggiungi_logo", input: { scena: progetto.scene[4].id, logo: "l0123456789", x: -0.7, y: -0.8, profondita: 0.85, grandezza: 0.6, entrata: "sale", ritardo_secondi: 1, fondo: "chiaro" } }, // un logo che non esiste
      ] };
      stato.logoFuori = risultati(corpo).find((t) => t.includes("non è nel kit")) ?? "";
      return { blocchi: [{ type: "text", text: "Ho messo il logo del partner in «ANNUNCI». Occhio: non è scritto perché possiamo usarlo." }] };
    }
    if (richiesta.includes("lentissimo")) return { attesa: 6000, blocchi: [{ type: "text", text: "Non dovevo arrivare qui." }] };
    if (richiesta.includes("credito")) {
      if (giro === 0) return { blocchi: [{ type: "tool_use", name: "modifica_scena", input: { scena: progetto.scene[0].id, parola: "CUORI", frase: null, tavolozza: null, ambiente: null, camera: null, energia: null, transizione: null, spessore: null, materiale: null, superfici: null, numero_che_sale: null } }] };
      if (stato.senzaCredito) return { errore: { stato: 402, tipo: "billing_error" } };
      return { blocchi: [{ type: "text", text: "Ripreso e finito: la prima parola ora è CUORI." }] };
    }
    return { blocchi: [{ type: "text", text: "Ok." }] };
  };
}

let finestra = null;
(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const progetti = path.join(OUT, "progetti"), dati = path.join(OUT, "dati");
  const { fintoClaude } = await import(path.join(APP, "test", "aiuto-claude.ts"));
  const claude = await fintoClaude(CHIAVE);
  const stato = { richieste: [], immagini: 0, senzaCredito: true, cartella: OUT };
  claude.copione(regia(stato));

  const microfono = path.join(OUT, "microfono-finto.wav");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "anoisesrc=color=pink:amplitude=0.003:d=4", "-f", "lavfi", "-i", "sine=f=170:d=1.8", "-f", "lavfi", "-i", "sine=f=2300:d=1.8",
    "-filter_complex", "[1][2]amix=inputs=2,tremolo=f=5:d=0.8,volume=0.3,adelay=700[v];[0][v]amix=inputs=2:normalize=0", "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", microfono]);
  const app = await _electron.launch({
    executablePath: path.join(APP, "node_modules", "electron", "dist", LINUX ? "electron" : "Electron.app/Contents/MacOS/Electron"),
    // il microfono della prova e' un file: una "frase" di 1,8 s tra due silenzi (mai un microfono vero)
    args: [APP, "--use-fake-device-for-media-stream", `--use-file-for-fake-audio-capture=${microfono}`, ...(LINUX ? ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [])],
    env: { ...process.env, APEX_CUT_PROGETTI: progetti, APEX_CUT_DATI: dati, APEX_CUT_CLAUDE_PROVA: claude.indirizzo }, timeout: 60000,
  });
  const errori = [], console_ = [];
  const w = await app.firstWindow();
  finestra = w;
  w.on("pageerror", (e) => errori.push(e.message));
  w.on("response", (r) => { if (r.status() >= 400) errori.push(`${r.status()} ${r.url().replace(/\/[0-9a-f]{32,}\//, "/…/")}`); });
  w.on("console", (m) => { console_.push(m.text()); if (m.type() === "error") errori.push(m.text()); });
  const foto = (nome) => w.screenshot({ path: path.join(OUT, nome) });
  const orologio = () => w.evaluate(() => document.querySelector(".orologio")?.textContent ?? "");
  const nScene = () => w.locator(".clip.tipo-scena").count();
  const fermo = (ms = 120000) => w.waitForSelector(".agente-fase.fase-fermo", { timeout: ms });
  const scrivi = async (testo) => { await w.fill("#campo-agente", testo); await w.press("#campo-agente", "Enter"); };
  const documento = () => { const d = fs.readdirSync(progetti)[0]; return JSON.parse(fs.readFileSync(path.join(progetti, d, "progetto.json"), "utf8")); };
  const sceneDoc = () => Object.values(documento().clip).filter((c) => c.tipo === "scena").sort((a, b) => a.inizio - b.inizio);

  // ---------- chiave ----------
  await w.waitForSelector(".inizio"); await w.click('[data-prova="a-mano"]'); await w.waitForSelector("#campo-video");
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

  // ---------- libreria musicale: tre brani miei, con ritmo misurato e licenza ----------
  const cartellaBrani = path.join(OUT, "brani");
  fs.mkdirSync(cartellaBrani);
  const BRANI = [["Notte in città", 120, 110], ["Asfalto", 100, 82], ["Colpo secco", 140, 147]];
  for (const [titolo, bpm, nota] of BRANI) {
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", `sine=frequency=${nota}:duration=45`, "-f", "lavfi", "-i", "sine=frequency=60:duration=45",
      "-filter_complex", `[0:a]volume=0.25[a];[1:a]volume='if(lt(mod(t+0.25,${60 / bpm}),0.06),1,0)':eval=frame[b];[a][b]amix=inputs=2:normalize=0`, "-ar", "44100", path.join(cartellaBrani, `${titolo}.wav`)]);
  }
  const aggiunti = await w.evaluate((percorsi) => window.apex.chiedi({ tipo: "musica.aggiungi", percorsi }), [...BRANI.map(([t]) => path.join(cartellaBrani, `${t}.wav`)), path.join(cartellaBrani, "non-c-è.mp3")]);
  const misurati = aggiunti.ok ? aggiunti.dati.brani : [];
  controlla("i miei brani entrano in libreria con il ritmo misurato; un file che non c'è viene saltato e detto", misurati.length === 3 && aggiunti.dati.saltati.length === 1 && BRANI.every(([t, bpm]) => { const b = misurati.find((x) => x.titolo === t); return b && b.ritmoSicuro && Math.abs(b.bpm - bpm) < 1; }), misurati.map((b) => `${b.titolo} ${Math.round(b.bpm)} bpm`).join(" · "));
  const libreria = () => JSON.parse(fs.readFileSync(path.join(dati, "musica", "brani.json"), "utf8"));
  await w.click(".inizio-testa button:has-text('Impostazioni')");
  await w.waitForSelector(".brano-libreria");
  const rigaBrano = (titolo) => w.locator(".brano-libreria").filter({ has: w.locator(`input[aria-label="Titolo"][value="${titolo}"]`) });
  await rigaBrano("Notte in città").locator("select").selectOption("elettronica");
  await rigaBrano("Notte in città").locator("input[aria-label='Licenza']").fill("Abbonamento di prova 2026");
  await rigaBrano("Notte in città").locator("input[aria-label='Licenza']").press("Enter");
  await rigaBrano("Asfalto").locator("select").selectOption("rock");
  await rigaBrano("Asfalto").locator("input[aria-label='Licenza']").fill("Comprato per la prova");
  await rigaBrano("Asfalto").locator("input[aria-label='Licenza']").press("Enter");
  await rigaBrano("Colpo secco").locator("select").selectOption("trap");
  await w.waitForFunction(() => document.querySelectorAll(".bollino.ok").length === 2);
  const salvati = libreria();
  controlla("genere e licenza si scrivono dalle Impostazioni; chi non ha licenza è segnato", salvati.filter((b) => b.licenza).length === 2 && new Set(salvati.map((b) => b.genere)).size === 3 && (await w.locator(".bollino.manca").count()) === 1 && (await w.textContent(".musica-azioni")).includes("1 brano senza licenza"));
  await rigaBrano("Asfalto").locator(".ascolta").click();
  const suona = await w.waitForSelector(".ascolta.accesa", { timeout: 8000 }).then(() => true, () => false);
  const ascolto = await w.evaluate(async (id) => { const m = (await window.apex.chiedi({ tipo: "musica.elenco" })).dati; const r = await fetch(m.ascolto + id); return { stato: r.status, tipo: r.headers.get("content-type"), byte: (await r.arrayBuffer()).byteLength }; }, salvati[0].id);
  controlla("un brano si può ascoltare prima di sceglierlo", suona && ascolto.stato === 200 && ascolto.tipo === "audio/wav" && ascolto.byte > 1e6, `suona: ${suona}, ${ascolto.tipo}, ${Math.round(ascolto.byte / 1e6)} MB`);
  if (suona) await rigaBrano("Asfalto").locator(".ascolta").click();
  await foto("02b-musica.png");
  await w.click(".impostazioni header .tasto-icona");

  // ---------- loghi: file ufficiali nel kit del cliente ----------
  const cartellaLoghi = path.join(OUT, "loghi-prova");
  fs.mkdirSync(cartellaLoghi);
  // un marchio di prova inventato (solo forme e la parola PROVA): niente marchi veri
  fs.writeFileSync(path.join(cartellaLoghi, "marchio-prova.svg"), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 160"><rect x="8" y="24" width="112" height="112" rx="24" fill="#5B2EFF"/><circle cx="64" cy="80" r="26" fill="#FFD84D"/><text x="144" y="106" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="76" fill="#111111">PROVA</text></svg>');
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "color=c=0xE23B33:s=300x300", "-frames:v", "1", path.join(cartellaLoghi, "partner_prova.png")]);
  fs.writeFileSync(path.join(cartellaLoghi, "senza-misure.svg"), '<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10"/></svg>');
  fs.writeFileSync(path.join(cartellaLoghi, "foto.jpg"), "non è un logo");
  const messi = await w.evaluate((percorsi) => window.apex.chiedi({ tipo: "loghi.aggiungi", cliente: "Apex Media", percorsi }), ["marchio-prova.svg", "partner_prova.png", "senza-misure.svg", "foto.jpg"].map((f) => path.join(cartellaLoghi, f)));
  controlla("nel kit entrano solo SVG e PNG leggibili; gli altri file vengono rifiutati con il motivo", messi.ok && messi.dati.aggiunti === 2 && messi.dati.saltati.length === 2, (messi.dati?.saltati ?? []).join(" | ").slice(0, 150));
  await w.click(".inizio-testa button:has-text('Impostazioni')");
  await w.waitForSelector(".cliente:has-text('Apex Media') .logo-riga");
  await w.waitForFunction(() => [...document.querySelectorAll(".logo-miniatura img")].length === 2 && [...document.querySelectorAll(".logo-miniatura img")].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 10000 }).catch(() => {});
  const miniature = await w.evaluate(() => [...document.querySelectorAll(".logo-miniatura img")].map((i) => i.naturalWidth > 0));
  const rigaLogo = (nome) => w.locator(".logo-riga").filter({ has: w.locator(`input[aria-label="Nome del logo"][value="${nome}"]`) });
  await rigaLogo("marchio prova").locator("input[aria-label='Perché possiamo usarlo']").fill("È il marchio del cliente");
  await rigaLogo("marchio prova").locator("input[aria-label='Perché possiamo usarlo']").press("Enter");
  await w.waitForFunction(() => document.querySelectorAll(".logo-riga .bollino.ok").length === 1);
  const kit = () => JSON.parse(fs.readFileSync(path.join(dati, "agente", "impostazioni.json"), "utf8")).clienti.find((c) => c.nome === "Apex Media").loghi;
  const originale = fs.readFileSync(path.join(cartellaLoghi, "marchio-prova.svg"));
  controlla("i loghi si vedono nel kit, il file copiato è identico all'originale e il motivo si scrive lì", miniature.length === 2 && miniature.every(Boolean) && kit().length === 2 && kit().filter((l) => l.motivo).length === 1 && fs.readFileSync(path.join(dati, "loghi", kit()[0].file)).equals(originale) && (await w.locator(".logo-riga .bollino.manca").count()) === 1, kit().map((l) => `${l.nome} ${l.larghezza}×${l.altezza}`).join(" · "));
  await w.locator(".cliente:has-text('Apex Media') .loghi").scrollIntoViewIfNeeded();
  await foto("02c-loghi.png");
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
  const proposti = await w.locator(".scelta-musica .brano strong").allTextContents();
  controlla("con le tavole arrivano tre brani di genere diverso (prima quelli con licenza) e «Nessuna musica»", proposti.length === 4 && proposti[3] === "Nessuna musica" && proposti[2] === "Colpo secco" && (await w.locator(".scelta-musica .ascolta").count()) === 3, proposti.join(" · "));
  await w.locator(".scelta-musica .brano", { hasText: "Asfalto" }).click();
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
  const loghiDoc = () => { const d = documento(); return Object.values(d.clip).flatMap((c) => (c.scena?.elementi ?? []).filter((e) => e.media && d.media[e.media]?.logo).map((e) => ({ scena: c.scena.parola.testo, ...e, file: d.media[e.media] }))); };
  const l1 = loghiDoc();
  controlla("il logo del kit è nella scena finale: dritto, fermo, con il motivo scritto", l1.length === 1 && l1[0].scena === "SCRIVICI" && l1[0].rotazione === 0 && l1[0].moto === "fermo" && l1[0].file.licenza === "È il marchio del cliente" && l1[0].file.originale === path.join(dati, "loghi", kit()[0].file), l1.map((l) => `${l.file.nome} in ${l.scena}`).join(", "));
  const effettiDoc = () => { const d = documento(); const t = d.tracce.find((x) => x.tipo === "effetti").id; return Object.values(d.clip).filter((c) => c.traccia === t && c.segue).map((c) => ({ ...c, scena: d.clip[c.segue], media: d.media[c.sorgente.media] })); };
  const e1 = effettiDoc();
  // i tagli netti (taglio, inversione) sono muti per scelta: il suono va solo sulle transizioni che si vedono muovere
  const cambi = sceneDoc().slice(1).filter((c) => !["taglio", "inversione"].includes(c.scena.entrata)).length;
  const fileEffetti = fs.readdirSync(path.join(progetti, fs.readdirSync(progetti)[0], "effetti"));
  controlla("effetti sonori: un suono generato per ogni cambio di scena, a cavallo del taglio, discreto", e1.length === cambi && cambi >= 5 && e1.every((e) => e.inizio < e.scena.inizio && e.inizio + e.durata > e.scena.inizio && e.volume <= 0.35 && e.media.licenza === "Generato da Apex Cut") && fileEffetti.length >= 1 && fileEffetti.every((f) => /^(soffio|risucchio|carta|lampo)\.wav$/.test(f)), `${e1.length} suoni su ${cambi} cambi · ${fileEffetti.join(", ")}`);
  const musicaDoc = () => { const d = documento(), t = d.tracce.find((x) => x.tipo === "musica"); return Object.values(d.clip).filter((c) => c.traccia === t.id).sort((a, b) => a.inizio - b.inizio).map((c) => ({ ...c, media: d.media[c.sorgente.media] })); };
  const m1 = musicaDoc();
  controlla("la musica scelta nelle tavole è nel video per tutta la durata e si abbassa sul parlato", m1.length === 1 && m1[0].media.nome === "Asfalto" && m1[0].inizio === 0 && m1[0].durata === 900 && m1[0].abbassa === true && m1[0].media.licenza === "Comprato per la prova", m1.map((c) => `${c.media.nome} ${c.inizio}-${c.inizio + c.durata}`).join(", "));
  const sulBattito = (clipMusica) => { const r = clipMusica.media.ritmo, passo = (60 / r.bpm) * 30; return sceneDoc().slice(1).map((c) => { const k = (c.inizio - r.primo * 30) / passo; return Math.abs(k - Math.round(k)) * passo; }); };
  const scarti = sulBattito(m1[0]);
  controlla("i tagli tra le scene cadono sulle battute del brano", scarti.every((x) => x <= 0.51) && (await w.locator(".registro li:has-text('Tagli sul ritmo')").count()) >= 1, `scarto massimo ${Math.max(...scarti).toFixed(2)} fotogrammi a ${Math.round(m1[0].media.ritmo.bpm)} bpm`);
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
  const fotografia = () => ({ durata: documento().impostazioni.durata, energia: sceneDoc().map((c) => c.scena.energia), tagli: sceneDoc().map((c) => c.inizio), musica: musicaDoc().map((c) => [c.media.nome, c.inizio, c.durata]) });
  const prima = fotografia();
  await scrivi("più dinamico, cambia musica, allungalo di 10 secondi");
  await w.waitForSelector(".agente-fase:not(.fase-fermo)");
  await fermo();
  const dopo = fotografia();
  controlla("«più dinamico… allungalo di 10 secondi» succede davvero", dopo.durata === prima.durata + 300 && dopo.energia.every((e) => e === 1.7) && (await orologio()).includes("00:40:00"), `${prima.durata / 30} s → ${dopo.durata / 30} s`);
  controlla("«cambia musica» mette davvero un altro brano, per tutti i 40 secondi, con i tagli sul suo ritmo", dopo.musica.length === 1 && dopo.musica[0][0] === "Colpo secco" && dopo.musica[0][2] === 1200 && sulBattito(musicaDoc()[0]).every((x) => x <= 0.51), `${stato.cambio?.da} → ${dopo.musica.map((x) => x[0]).join(", ")}`);
  controlla("l'agente avvisa che il brano nuovo non ha la licenza", (await w.locator(".msg-agente").last().textContent()).includes("non ha la licenza"));
  controlla("i ritocchi usano il modello rapido", stato.richieste.filter((r) => r.richiesta.includes("più dinamico")).every((r) => r.modello === "claude-sonnet-5-6"));
  await w.click(".barra-alta button:has-text('Annulla')");
  await w.waitForFunction(() => document.querySelector(".orologio").textContent.includes("00:30:00"));
  const tornato = fotografia();
  controlla("un solo Annulla toglie tutta la richiesta: durata, movimento, tagli e musica di prima", JSON.stringify(tornato) === JSON.stringify(prima) && (await nScene()) === 8, tornato.musica.map((x) => x[0]).join(", "));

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
  const voci = await w.evaluate(() => { const a = document.querySelector(".agente").getBoundingClientRect(); return [...document.querySelectorAll(".controllo li")].map((li) => { const r = li.getBoundingClientRect(); return getComputedStyle(li).position !== "fixed" && r.left >= a.left - 1 && r.right <= a.right + 1; }); });
  controlla("le voci del controllo stanno nel pannello dell'agente, non sopra la timeline", voci.every(Boolean), `${voci.length} voci`);
  await w.click(".barra-alta button:has-text('Presentazione')");
  const nascosto = await w.evaluate(() => ({ dollari: document.querySelector(".agente").textContent.includes("$"), cliente: document.querySelector(".agente").textContent.includes("Apex Media") }));
  controlla("Presentazione nasconde costi e cliente", !nascosto.dollari && !nascosto.cliente);
  await foto("08-presentazione.png");
  await w.click(".barra-alta button:has-text('Presentazione')");
  await w.click(".interruttore button:has-text('Studio')");
  await w.waitForSelector(".libreria");
  controlla("Studio mostra anche libreria e proprietà", (await w.locator(".ispettore").count()) === 1 && (await w.locator(".agente").count()) === 1);
  await foto("09-studio.png");

  // ---------- musica a mano: usa un brano, avviso prima di esportare, tagli sul ritmo, abbassamento ----------
  // effetti sonori: l'interruttore del progetto li toglie e li rimette; un Annulla li riporta
  const spuntaEffetti = ".ispettore label:has-text('Effetti sonori sui cambi di scena') input";
  await w.keyboard.press("Escape"); // nessuna clip scelta: a destra c'e' il pannello del progetto
  await w.waitForSelector(spuntaEffetti, { timeout: 10000 });
  const accesi = await w.isChecked(spuntaEffetti), quanti = effettiDoc().length;
  await w.click(spuntaEffetti); // la spunta cambia quando il motore risponde, non al clic
  await w.waitForFunction(() => !document.querySelector(".timeline .clip.tipo-audio[aria-label$='sulla traccia Effetti sonori']"), null, { timeout: 10000 }).catch(() => {});
  await pausa(300);
  const spenti = effettiDoc().length;
  await w.click(".barra-alta button:has-text('Annulla')"); await pausa(800);
  controlla("gli effetti sonori si spengono con una spunta e un Annulla li rimette", accesi && quanti > 0 && spenti === 0 && effettiDoc().length === quanti && documento().impostazioni.effettiSonori === true, `${quanti} → ${spenti} → ${effettiDoc().length}`);
  await w.click(".timeline .clip.tipo-audio[aria-label$='sulla traccia Musica']");
  controlla("la clip della musica ha la spunta «Si abbassa quando si parla»", await w.isChecked(".ispettore label:has-text('Si abbassa quando si parla') input"));
  await w.click(".barra-alta button:has-text('Esporta')");
  const partita = await w.waitForSelector(".stato-lavoro button:has-text('Ferma')", { timeout: 20000 }).then(() => true, () => false);
  controlla("con la licenza scritta l'esportazione parte senza avvisi", partita && (await w.locator(".prima-di-esportare[open]").count()) === 0);
  if (partita) { await w.click(".stato-lavoro button:has-text('Ferma')"); await w.waitForSelector(".stato-lavoro:has-text('Esportazione fermata')", { timeout: 30000 }); }
  await w.click(".agente .pannello-testa .tasto-icona");
  await w.waitForSelector(".impostazioni[open] .brano-libreria");
  await rigaBrano("Colpo secco").locator("button:has-text('Usa nel video')").click();
  await w.waitForFunction(() => document.querySelector(".avviso")?.textContent.includes("Colpo secco"));
  await w.click(".impostazioni button:has-text('Tagli sul ritmo')");
  await pausa(400);
  await w.click(".impostazioni header .tasto-icona");
  const m3 = musicaDoc();
  controlla("«Usa nel video» mette il brano senza passare dall'agente e i tagli seguono il suo ritmo", m3.length === 1 && m3[0].media.nome === "Colpo secco" && sulBattito(m3[0]).every((x) => x <= 0.51), `${m3[0].media.nome}, scarto ${Math.max(...sulBattito(m3[0])).toFixed(2)}`);
  await w.click(".barra-alta button:has-text('Esporta')");
  await w.waitForSelector(".prima-di-esportare[open]", { timeout: 10000 });
  controlla("brano senza licenza: prima di esportare l'app avvisa e lascia scegliere", (await w.textContent(".prima-di-esportare")).includes("Colpo secco") && (await w.textContent(".prima-di-esportare")).includes("bloccare un'inserzione") && (await w.locator(".prima-di-esportare button").count()) === 3 && (await w.textContent(".prima-di-esportare")).includes("Musica per i brani"));
  await foto("09b-prima-di-esportare.png");
  await w.click(".prima-di-esportare button:has-text('Annulla')");
  // un logo senza motivo e uno che non esiste
  await scrivi("metti anche il logo del partner");
  await w.waitForSelector(".agente-fase:not(.fase-fermo)");
  await fermo();
  const l2 = loghiDoc();
  controlla("un logo fuori dal kit non si può mettere: l'agente riceve un rifiuto, non lo disegna", stato.logoFuori.includes("non disegnarlo") && l2.length === 2 && l2.every((l) => l.rotazione === 0), `${l2.length} loghi nel video`);
  await w.click(".barra-alta button:has-text('Esporta')");
  await w.waitForSelector(".prima-di-esportare[open]", { timeout: 10000 });
  const testoAvviso = await w.textContent(".prima-di-esportare");
  controlla("logo senza motivo: prima di esportare l'app avvisa (insieme al brano senza licenza)", testoAvviso.includes("partner prova") && testoAvviso.includes("perché possiamo usarlo") && testoAvviso.includes("Colpo secco") && testoAvviso.includes("Clienti per i loghi"));
  await foto("09c-avviso-logo.png");
  await w.click(".prima-di-esportare button:has-text('Annulla')");
  // tra un Annulla e l'altro lascio ricaricare l'anteprima: se no la pagina vecchia chiede file che l'Annulla dopo ha gia' tolto
  await w.click(".barra-alta button:has-text('Annulla')"); await pausa(1200); // logo del partner
  await w.click(".barra-alta button:has-text('Annulla')"); await pausa(1200); // tagli sul ritmo
  await w.click(".barra-alta button:has-text('Annulla')"); // brano messo a mano: un solo Annulla
  await pausa(400);
  controlla("gli Annulla tolgono logo del partner e brano messo a mano: torna tutto come prima", musicaDoc().map((c) => c.media.nome).join() === "Asfalto" && loghiDoc().length === 1);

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

  // ---------- voce: registro leggendo la frase a schermo ----------
  const cartellaProgetto = () => path.join(progetti, fs.readdirSync(progetti)[0]);
  const vociDoc = () => { const d = documento(); return Object.values(d.clip).filter((c) => c.segue && d.tracce.find((t) => t.id === c.traccia).tipo === "voce").map((c) => ({ ...c, scena: d.clip[c.segue], media: d.media[c.sorgente.media], traccia: d.tracce.find((t) => t.id === c.traccia).tipo })); };
  const fileVoce = () => (fs.existsSync(path.join(cartellaProgetto(), "voce")) ? fs.readdirSync(path.join(cartellaProgetto(), "voce")).sort() : []);
  const primaDellaVoce = { durata: documento().impostazioni.durata, scene: sceneDoc().map((c) => [c.inizio, c.durata]) };
  await w.click(".barra-alta button:has-text('Voce')");
  await w.waitForSelector(".voce[open] .voce-riga");
  const righeVoce = await w.locator(".voce-riga").count();
  controlla("Voce: una frase da leggere per ogni scena, nessuna ancora registrata", righeVoce === sceneDoc().length && (await w.textContent(".voce header p")).includes(`0 su ${righeVoce} registrate`) && (await w.locator(".voce-riga.fatta").count()) === 0, `${righeVoce} frasi`);
  await foto("16-voce-frasi.png");
  await w.click(".voce button[aria-label='Registra la frase 1']");
  await w.waitForSelector(".voce-leggio", { timeout: 10000 });
  const fraseGrande = await w.textContent(".voce-frase-grande");
  let livelloMax = 0;
  // il microfono finto fa un bip al secondo: si ascolta finche' il misuratore lo sente, al massimo 8 secondi
  for (let k = 0; k < 80 && (k < 28 || livelloMax <= 5); k++) { await pausa(100); livelloMax = Math.max(livelloMax, Number(await w.getAttribute(".voce-livello", "aria-valuenow"))); }
  await foto("17-voce-registro.png");
  controlla("mentre registro la frase è grande a schermo e il misuratore sente il microfono", fraseGrande === sceneDoc()[0].scena.frase && livelloMax > 5, `«${fraseGrande}» · livello ${livelloMax}`);
  await w.keyboard.press("Space"); // Spazio ferma
  await w.waitForSelector(".voce-riga.fatta", { timeout: 60000 });
  const v1 = vociDoc();
  const secondiVoce = v1[0] ? v1[0].durata / documento().impostazioni.fps : 0;
  const durataFile = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
  const grezzoVoce = durataFile(path.join(cartellaProgetto(), "voce", fileVoce().find((f) => f.endsWith("-registrazione.webm")))); // il microfono finto ripete il suo file: conta quanto ho registrato davvero
  controlla("la registrazione finisce sulla traccia Voce, attaccata alla sua scena, con i silenzi tagliati", v1.length === 1 && v1[0].traccia === "voce" && v1[0].segue === sceneDoc()[0].id && v1[0].inizio === sceneDoc()[0].inizio + 6 && secondiVoce > 1.4 && secondiVoce < grezzoVoce - 0.3 && v1[0].media.originale.startsWith(path.join(cartellaProgetto(), "voce")), `${secondiVoce.toFixed(2)} s di voce su ${grezzoVoce.toFixed(2)} s registrati`);
  controlla("sul disco ci sono la registrazione com'è arrivata e la versione pulita", fileVoce().length === 2 && fileVoce().some((f) => f.endsWith("-registrazione.webm")) && fileVoce().some((f) => /^[0-9a-f]{10}\.wav$/.test(f)), fileVoce().join(", "));
  const misuraVoce = v1[0] ? require("node:child_process").spawnSync("ffmpeg", ["-hide_banner", "-i", v1[0].media.originale, "-af", "loudnorm=print_format=json", "-f", "null", "-"]).stderr.toString() : "";
  const forteVoce = Number(/"input_i" : "(-?[\d.]+)"/.exec(misuraVoce)?.[1]), piccoVoce = Number(/"input_tp" : "(-?[\d.]+)"/.exec(misuraVoce)?.[1]);
  controlla("la voce pulita ha un volume da parlato (vicino a -16 LUFS) senza picchi oltre -1 dBTP", Math.abs(forteVoce + 16) < 3 && piccoVoce <= -1, `${forteVoce} LUFS, picco ${piccoVoce} dBTP`);
  await w.click(".voce button[aria-label^='Ascolta la voce']");
  const siSente = await w.waitForSelector(".voce button[aria-label^='Ferma la voce']", { timeout: 10000 }).then(() => true, () => false);
  controlla("la frase registrata si riascolta dal pannello", siSente);
  // rifare la frase: la clip di prima sparisce, i file di prima restano
  await w.click(".voce button[aria-label='Rifai la frase 1']");
  await w.waitForSelector(".voce-leggio");
  await pausa(2900);
  await w.click(".voce-leggio button:has-text('Ferma')");
  await w.waitForFunction(() => !document.querySelector(".voce-leggio") && document.querySelector(".voce-riga.fatta .voce-stato")?.textContent.startsWith("Registrata") && !document.querySelector(".voce-riga .voce-stato")?.textContent.includes("salvo"), null, { timeout: 60000 });
  await pausa(500);
  const v2 = vociDoc();
  const rifatta = v2[0] ? v2[0].durata / documento().impostazioni.fps : 0;
  controlla("rifare una frase sostituisce solo quella: una voce sola sulla scena (1,8 s di frase, silenzi tolti), le registrazioni di prima restano sul disco", v2.length === 1 && v2[0].id !== v1[0].id && fileVoce().length === 4 && rifatta > 1.6 && rifatta < 2.3, `${rifatta.toFixed(2)} s · ${fileVoce().length} file`);
  await foto("18-voce-registrata.png");
  // una seconda frase, poi "Nessuna voce"
  await w.click(".voce button[aria-label='Registra la frase 2']");
  await w.waitForSelector(".voce-leggio");
  await pausa(2900);
  await w.keyboard.press("Space");
  await w.waitForFunction(() => document.querySelectorAll(".voce-riga.fatta").length === 2, null, { timeout: 60000 });
  const mus = musicaDoc();
  controlla("con la voce il video resta in ordine: scene in fila, musica fino alla fine", sceneDoc().every((c, k, tutte) => c.inizio === (k ? tutte[k - 1].inizio + tutte[k - 1].durata : 0)) && (mus.length === 0 || mus.at(-1).inizio + mus.at(-1).durata === documento().impostazioni.durata) && vociDoc().every((v) => v.inizio >= v.scena.inizio && v.inizio + v.durata <= v.scena.inizio + v.scena.durata));
  await w.click(".voce footer button:has-text('Nessuna voce')");
  await w.waitForFunction(() => document.querySelectorAll(".voce-riga.fatta").length === 0, null, { timeout: 10000 });
  controlla("«Nessuna voce» le toglie tutte dal video, i file registrati restano", vociDoc().length === 0 && fileVoce().length === 6);
  await w.click(".voce header .tasto-icona");
  await w.click(".barra-alta button:has-text('Annulla')"); await pausa(800);
  controlla("un Annulla rimette le voci tolte", vociDoc().length === 2);
  await w.click(".barra-alta button:has-text('Annulla')"); await pausa(800); // seconda frase
  await w.click(".barra-alta button:has-text('Annulla')"); await pausa(800); // frase rifatta
  await w.click(".barra-alta button:has-text('Annulla')"); await pausa(800); // prima registrazione
  controlla("un Annulla per ogni registrazione riporta il video com'era prima della voce", vociDoc().length === 0 && documento().impostazioni.durata === primaDellaVoce.durata && JSON.stringify(sceneDoc().map((c) => [c.inizio, c.durata])) === JSON.stringify(primaDellaVoce.scene));

  // ---------- esportazione del video montato dall'agente ----------
  if (process.env.ESPORTA) {
    await w.click(".barra-alta button:has-text('Esporta')");
    await pausa(600);
    if (await w.locator(".prima-di-esportare[open]").count()) await w.click(".prima-di-esportare button:has-text('Esporta lo stesso')");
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
})().catch(async (e) => {
  console.error("PROVA INTERROTTA:", e.message.split("\n").slice(0, 6).join("\n"));
  // una foto di com'era la finestra nel momento in cui la prova si e' fermata
  await finestra?.screenshot({ path: path.join(OUT, "interrotta.png"), timeout: 10000 }).catch(() => {});
  // e che cosa c'era sopra il punto in mezzo alla timeline (un avviso rimasto aperto copre i clic)
  const sopra = await finestra?.evaluate(() => { const catena = []; for (let x = document.elementFromPoint(720, 790); x && x !== document.body; x = x.parentElement) catena.push(`${x.tagName.toLowerCase()}.${String(x.className).slice(0, 60)}`); return catena.join(" < "); }).catch(() => null);
  if (sopra) console.error("Sopra la timeline:", sopra);
  process.exit(2);
});
