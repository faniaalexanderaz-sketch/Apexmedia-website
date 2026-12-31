/* Percorso completo con due sessioni separate: gestionale (computer) e cliente (telefono).
   Uso: B=http://localhost:4310 CODICE_SEDE=… CODICE_LOCALE=… node test/browser/percorso.cjs   (serve playwright) */
const { chromium } = require("playwright");
const jsQR = require("jsqr");
const B = process.env.B || "http://localhost:4310";
const esiti = [];
const ok = (nome, vero, extra = "") => { esiti.push(!!vero); console.log(vero ? "OK  " : "NO  ", nome, extra); };
async function leggiQR(pagina, loc) {
  const png = (await loc.screenshot()).toString("base64");
  const d = await pagina.evaluate(async (b) => { const i = new Image(); i.src = "data:image/png;base64," + b; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0); return { w: c.width, h: c.height, d: [...x.getImageData(0, 0, c.width, c.height).data] }; }, png);
  return (jsQR.default ?? jsQR)(Uint8ClampedArray.from(d.d), d.w, d.h)?.data;
}
(async () => {
  const b = await chromium.launch();
  const sede = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: "it-IT" });
  const tel = await b.newContext({ viewport: { width: 390, height: 780 }, locale: "it-IT", hasTouch: true, isMobile: true });
  const g = await sede.newPage(), c = await tel.newPage();
  const err = [];
  for (const p of [g, c]) { p.on("pageerror", (e) => err.push(e.message)); p.on("console", (m) => m.type() === "error" && !/status of 4\d\d|ERR_INTERNET|Failed to fetch/.test(m.text()) && err.push(m.text())); }
  const api = (p, via, m = "GET", corpo) => p.evaluate(async ([v, m, k]) => { const r = await fetch(v, { method: m, headers: { "Content-Type": "application/json" }, body: k ? JSON.stringify(k) : undefined }); return { s: r.status, d: await r.json().catch(() => null) }; }, [via, m, corpo]);

  await g.goto(B + "/oggi");
  ok("senza codice si finisce all'ingresso", g.url().endsWith("/entra"));
  await g.fill("input", process.env.CODICE_SEDE); await g.click("text=Entra");
  await g.waitForURL("**/oggi");
  await g.waitForSelector("dialog.benvenuto[open]");
  ok("benvenuto alla prima apertura", (await g.textContent(".benvenuto h2")).includes("abbiamo pensato a questo per PizzaClub."));
  await g.click(".benvenuto >> text=Inizia"); await g.reload(); await g.waitForSelector(".locali tbody tr");
  ok("benvenuto solo la prima volta", !(await g.$("dialog.benvenuto[open]")));

  /* iscrizione dal QR in videochiamata */
  await g.goto(B + "/presenta"); await g.waitForSelector(".presenta-qr svg");
  const link = await leggiQR(g, g.locator(".presenta-qr .qr"));
  ok("QR della videochiamata leggibile", /\/i\/[2-9a-z]{9}$/.test(link ?? ""), link);
  const numero = "33" + String(Date.now()).slice(-8);
  await c.goto(B + new URL(link).pathname);
  ok("consenso non preselezionato", !(await c.isChecked("input[type=checkbox]")));
  await c.fill("[name=name]", "Matteo"); await c.fill("[name=tel]", numero); await c.check("input[type=checkbox]");
  let t = Date.now();
  await c.click("text=Colora il primo petalo");
  await g.waitForSelector("text=Matteo è appena entrato da Somma Lombardo", { timeout: 6000 });
  ok("compare nel gestionale entro 3 secondi", Date.now() - t < 3000, Date.now() - t + " ms");
  await c.waitForSelector("text=il primo petalo è tuo");
  ok("conferma al cliente", (await c.textContent(".tessera")).includes("Mostrala alla cassa quando torni."));

  await g.goto(B + "/clienti"); await g.waitForSelector(".persone tbody tr");
  ok("in cima all'elenco, Appena arrivato", /Matteo.*Appena arrivato/s.test(await g.textContent(".persone tbody tr >> nth=0")));
  const lista = await api(g, "/api/clienti?cerca=" + numero); const cid = lista.d.clienti[0].id;
  ok("primo petalo, consenso e provenienza", lista.d.clienti[0].petali === 1 && lista.d.clienti[0].consenso && lista.d.clienti[0].abituale === "Somma Lombardo");

  /* numero doppio, anche con prefisso e spazi */
  const c2 = await tel.newPage(); await c2.goto(c.url());
  await c2.fill("[name=name]", "Altro Nome"); await c2.fill("[name=tel]", `+39 ${numero.slice(0, 3)} ${numero.slice(3)}`); await c2.click("text=Colora il primo petalo");
  await c2.waitForSelector("text=Sei già iscritto.");
  ok("numero doppio: nessun dato mostrato", !(await c2.textContent("body")).includes("Matteo"));

  /* visita, annulla, ottavo petalo, premio */
  await g.click(".persone tbody tr >> nth=0"); await g.waitForSelector(".scheda h2");
  const petali = () => g.textContent(".scheda-testa p");
  await g.click(".scheda >> text=Segna visita"); await g.waitForFunction(() => document.querySelector(".scheda-testa p")?.textContent.startsWith("2 petali"));
  await g.click(".avviso >> text=Annulla"); await g.waitForFunction(() => document.querySelector(".scheda-testa p")?.textContent.startsWith("1 petalo"));
  ok("segna visita e annulla", (await petali()).startsWith("1 petalo"));
  for (let i = 2; i <= 8; i++) { await g.click(".scheda-azioni >> text=Segna visita"); await g.waitForFunction((n) => { const s = document.querySelector(".scheda-testa p")?.textContent ?? ""; return n === 8 ? s === "Premio da ritirare" : s.startsWith(n + " petali"); }, i); }
  ok("ottavo petalo: premio da ritirare", (await petali()) === "Premio da ritirare");
  await g.waitForTimeout(6500); ok("Annulla sparisce dopo 6 secondi", !(await g.$(".avviso >> text=Annulla")));
  await g.click(".scheda-azioni >> text=Premio consegnato"); await g.waitForFunction(() => document.querySelector(".scheda-testa p")?.textContent === "Premio consegnato");
  const s1 = await api(g, "/api/clienti/" + cid); ok("premio consegnato, tessera da capo", s1.d.petali === 0 && s1.d.premi === 1 && s1.d.visiteTotali === 8);
  ok("premio non ritirabile due volte", (await api(g, `/api/clienti/${cid}/premio`, "POST")).s === 409);
  await api(g, `/api/clienti/${cid}/visita`, "POST", { locale: "magenta", chiave: crypto.randomUUID() });
  const s2 = await api(g, "/api/clienti/" + cid); ok("due locali, una persona sola", s2.d.luoghi.length === 2 && (await api(g, "/api/clienti?cerca=" + numero)).d.quanti === 1);

  /* messaggio simulato */
  await g.goto(B + "/messaggi?gruppo=mancano"); await g.waitForSelector(".conto .forte dd >> text=/\\d/");
  await g.click("text=Prova l'invio"); await g.waitForSelector(".esito");
  ok("messaggio simulato", (await g.textContent(".esito strong")) === "Invio simulato. Nessun messaggio è stato spedito.");
  const m = await api(g, "/api/messaggi", "POST", { gruppo: "mancano", locali: [] }); ok("esclusi per consenso", m.d.tutti === m.d.conConsenso + m.d.esclusi && m.d.esclusi > 0, JSON.stringify([m.d.tutti, m.d.conConsenso, m.d.esclusi]));
  ok("senza la frase STOP non parte", (await api(g, "/api/messaggi", "POST", { gruppo: "mancano", prova: true, testo: "Ciao, vieni a trovarci stasera" })).s === 422);

  /* prenotazione */
  const lp = new URL((await api(g, "/api/prenotazioni")).d.link).pathname, codP = lp.split("/").pop();
  const p = await tel.newPage(); await p.goto(B + lp); await p.click("text=Novara");
  const num2 = "34" + String(Date.now()).slice(-8);
  await p.click(".giorni button:not(:disabled) >> nth=0"); await p.click(".ore button >> nth=0"); await p.click("text=Avanti");
  await p.fill("[name=name]", "Laura Prova"); await p.fill("[name=tel]", num2); await p.click("text=Compleanno"); await p.click("text=Invia la richiesta");
  await p.waitForSelector("text=Richiesta ricevuta."); ok("demo dichiarata nella conferma", (await p.textContent(".tessera")).includes("nessun tavolo è stato prenotato davvero"));
  const lau = (await api(g, "/api/clienti?cerca=" + num2)).d.clienti[0]; ok("chi prenota entra in archivio, senza petali e senza consenso", lau && lau.petali === 0 && !lau.consenso);
  const og = (await api(g, "/api/oggi")).d.oggi;
  /* arrivo: una prenotazione inventata di oggi vale un petalo solo */
  const di = (await api(g, "/api/prenotazioni?giorno=" + og)).d.prenotazioni.find((x) => x.stato === "confermata" && x.petali < 6);
  if (di) {
    const v = (st) => api(g, "/api/prenotazioni/" + di.id, "PATCH", { stato: st });
    const a = await v("arrivati"), z = await v("arrivati"), k = await v("confermata"), y = await v("arrivati");
    ok("Arrivati colora un petalo una volta sola", a.d.petali === di.petali + 1 && z.d.petali === a.d.petali && k.d.petali === di.petali && y.d.petali === a.d.petali);
  } else ok("Arrivati: nessuna prenotazione adatta oggi", false);
  const post = (x) => api(p, "/api/pubblica/prenotazione", "POST", { codice: codP, nome: "Prova", telefono: num2, persone: 2, bambini: 0, ...x });
  const lun = (() => { const d = new Date(og + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + ((8 - d.getUTCDay()) % 7 || 7)); if (d.toISOString().slice(0, 10) === "2027-01-04") d.setUTCDate(d.getUTCDate() + 7); return d.toISOString().slice(0, 10); })();
  ok("lunedì chiuso rifiutato dal server", (await post({ locale: "magenta", giorno: lun, ora: "20:00" })).s === 422, lun);
  ok("orario oltre la chiusura rifiutato", (await post({ locale: "somma", giorno: lun, ora: "22:30" })).s === 422);
  ok("locale in apertura rifiutato", (await post({ locale: "prossima", giorno: lun, ora: "20:00" })).s === 409);
  ok("codice sbagliato rifiutato", (await api(p, "/api/pubblica/iscrizione", "POST", { codice: "zzzzzzzzz", nome: "Prova", telefono: num2 })).s === 404);

  /* rete assente: i dati restano e l'invio riparte */
  const q = await tel.newPage(); await q.goto(c.url()); await q.fill("[name=name]", "Rete Caduta"); const num3 = "35" + String(Date.now()).slice(-8); await q.fill("[name=tel]", num3);
  await tel.setOffline(true); await q.click("text=Colora il primo petalo"); await q.waitForSelector("text=La connessione è caduta", { timeout: 9000 });
  ok("rete assente: messaggio chiaro e dati conservati", (await q.inputValue("[name=tel]")) === num3);
  await tel.setOffline(false); await q.click("text=Colora il primo petalo"); await q.waitForSelector("text=il primo petalo è tuo"); ok("nuovo tentativo riuscito", true);
  await sede.setOffline(true); await g.waitForSelector(".senza-rete", { timeout: 9000 }); await sede.setOffline(false); await g.waitForSelector(".senza-rete", { state: "detached", timeout: 9000 }); ok("gestionale: avviso di rete che va via da solo", true);

  /* vista Locale: limite sul server */
  const loc = await b.newContext(); const l = await loc.newPage(); await l.goto(B + "/entra"); await l.fill("input", process.env.CODICE_LOCALE); await l.click("text=Entra"); await l.waitForURL("**/oggi");
  const vietate = [["/api/oggi?locale=magenta"], ["/api/oggi?locale=rete"], ["/api/clienti?locale=magenta"], ["/api/clienti/csv?locale=novara"], ["/api/prenotazioni?locale=magenta"], ["/api/incassi?locale=magenta"], ["/api/raccogli?locale=magenta"], ["/api/raccogli?presenta=1"], ["/api/vista", "POST", { ruolo: "sede" }], ["/api/ricomincia", "POST", { conferma: true }], ["/api/messaggi", "POST", { gruppo: "tutti", locali: ["magenta"] }], ["/api/messaggi", "POST", { gruppo: "attesa" }], ["/api/incassi?locale=magenta", "POST", { giorno: og, sala: 1, asporto: 0, consegne: 0 }]];
  const r = []; for (const x of vietate) r.push((await api(l, ...x)).s);
  ok("il locale non legge né scrive altrove", r.every((x) => x === 403), r.join(" "));
  const altro = (await api(g, "/api/clienti?locale=magenta&gruppo=nuovi")).d.clienti.find((x) => x.visite === 1 && x.id !== cid);
  const altraP = (await api(g, "/api/prenotazioni?locale=magenta&giorno=" + (await api(g, "/api/prenotazioni?locale=magenta")).d.giorni.find((x) => x.coperti).giorno)).d.prenotazioni[0];
  ok("né aprendo una scheda o una prenotazione per numero", (await api(l, "/api/clienti/" + altro.id)).s === 404 && (await api(l, "/api/prenotazioni/" + altraP.id, "PATCH", { stato: "annullata" })).s === 404 && (await api(l, `/api/clienti/${altro.id}/visita`, "POST", { locale: "somma", chiave: "" })).s === 404);
  const suoi = await api(l, "/api/clienti/" + cid); ok("cliente condiviso: vede solo le visite sue", suoi.s === 200 && suoi.d.luoghi.length === 1 && suoi.d.luoghi[0].nome === "Somma Lombardo");
  const csv = await l.evaluate(async () => (await fetch("/api/clienti/csv")).text()); const righe = csv.trim().split("\r\n"); ok("CSV: solo consenso e solo il suo locale", righe.length > 20 && righe.slice(1).every((x) => x.split(";")[4] === '"Somma Lombardo"' && x.split(";")[9] !== '""'), righe.length - 1 + " righe");

  /* QR revocato */
  const punto = (await api(g, "/api/raccogli?locale=curno")).d.punti[2]; const nuovo = await api(g, "/api/raccogli", "POST", { azione: "revoca", codice: punto.codice });
  await p.goto(B + "/i/" + punto.codice); ok("QR spento", (await p.textContent("h1")).includes("non è più attivo")); await p.goto(B + "/i/" + nuovo.d.codice); ok("QR nuovo attivo", (await p.textContent("h1")).includes("Il primo petalo"));
  /* incasso scritto e corretto */
  const pri = (await api(g, "/api/incassi?locale=somma")).d; await api(g, "/api/incassi?locale=somma", "POST", { giorno: pri.ieri.giorno, sala: 100000, asporto: 20000, consegne: 5050 }); const dop = (await api(g, "/api/incassi?locale=somma")).d;
  if (pri.ieri.totale !== null) ok("incasso corretto entra nei totali", dop.ieri.totale === 125050 && dop.settimana.totale === pri.settimana.totale - pri.ieri.totale + 125050);
  /* ricomincia */
  ok("ricomincia vuole la conferma", (await api(g, "/api/ricomincia", "POST", {})).s === 400); await api(g, "/api/ricomincia", "POST", { conferma: true });
  ok("ricomincia toglie le prove", (await api(g, "/api/clienti?cerca=" + numero)).d.quanti === 0 && (await api(g, "/api/clienti")).d.conte.tutti === 1800);
  const testa = await (await fetch(B + "/entra")).headers.get("x-robots-tag"); ok("noindex", /noindex/.test(testa ?? ""));
  ok("console pulita", err.length === 0, [...new Set(err)].join(" | ").slice(0, 300));
  await b.close(); console.log(`${esiti.filter(Boolean).length} su ${esiti.length}`); process.exit(esiti.every(Boolean) ? 0 : 1);
})().catch((e) => { console.log("INTERROTTO", e.message.slice(0, 500)); process.exit(1); });
