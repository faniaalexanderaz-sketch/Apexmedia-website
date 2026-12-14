// Finto sito del coworking, per provare in locale i contenuti modificabili senza l'app vera.
//
//   node strumenti/server-finto.mjs            (porta 4300)
//   SITO_COWORKING_URL=http://localhost:4300 REVALIDATE_SECRET=prova npm run dev
//
// Risponde a GET /api/impostazioni?formato=contenuti&sito=srl e riceve POST /api/srl.
// Il comportamento si cambia al volo:
//   GET /_modo?m=vuoto       niente modifiche (il sito mostra tutto "base")
//   GET /_modo?m=prova       alcune modifiche di esempio (testo, offerta, domande, telefono, negozio chiuso)
//   GET /_modo?m=marcatori   ogni testo del modello diventa §chiave§ (controllo di copertura); &piano=plus per il piano Plus
//   GET /_modo?m=spento      risponde 500
//   GET /_ricevute           le richieste arrivate su /api/srl
// Con ?anteprima=TOKEN risponde sempre con una bozza riconoscibile.
import { createServer } from "node:http";

const PORTA = Number(process.env.PORTA || 4300);
const SITO = process.env.SITO_SRL_URL || "http://localhost:3000";
let modo = "vuoto";
let piano = null;
const ricevute = [];

const PROVA = {
  testi: { "home.apertura.gancio": "PROVA: frase cambiata dall'app.", "tutte.menu.chi-siamo": "La nostra storia" },
  foto: {},
  prezzi: { "calc-logos-912": { prezzo: 145, mostra: true, offerta: 129, offertaFino: "2027-01-31" }, "calc-logos-914t": { prezzo: 170, mostra: false } },
  elenchi: {
    faq: [
      { id: "dove", visibile: true, domanda: "Dove si trova il negozio?", risposta: "PROVA: risposta spostata in cima." },
      { id: "costo", visibile: false, domanda: "Quanto costa un intervento?", risposta: "Nascosta." },
      { id: "nuova", visibile: true, domanda: "PROVA: una domanda nuova?", risposta: "Sì, aggiunta dall'app." },
    ],
  },
  comune: { telefono: "333 111 2222", telefonoE164: "+393331112222" },
  negozio: { chiuso: true, messaggio: "Riapriamo lunedì." },
  coworking: { mezza: 12, giornata: 22 },
  aggiornato: new Date().toISOString(),
};

async function marcatori() {
  const m = await (await fetch(`${SITO}/api/modello`)).json();
  const testi = {};
  for (const p of m.pagine) for (const s of p.sezioni) for (const c of s.campi) if (c.tipo !== "foto") testi[c.chiave] = `§${c.chiave}§${(c.base.match(/\{\w+\}/g) || []).join("")}`;
  const elenchi = {};
  for (const e of m.elenchi) {
    elenchi[e.id] = e.base.map((v) => {
      const voce = { ...v, visibile: true };
      for (const c of e.campi) if (c.tipo === "testo" || c.tipo === "testo-lungo") voce[c.chiave] = c.chiave === "formato" ? v[c.chiave] : `§${e.id}.${v.id}.${c.chiave}§`;
      return voce;
    });
  }
  return { testi, elenchi, ...(piano ? { piano } : {}) };
}

createServer(async (req, res) => {
  const u = new URL(req.url, `http://localhost:${PORTA}`);
  const json = (stato, corpo) => {
    res.writeHead(stato, { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*" });
    res.end(JSON.stringify(corpo));
  };
  if (u.pathname === "/_modo") {
    modo = u.searchParams.get("m") || "vuoto";
    piano = u.searchParams.get("piano");
    return json(200, { modo, piano });
  }
  if (u.pathname === "/_ricevute") return json(200, ricevute);
  if (u.pathname === "/api/impostazioni" && u.searchParams.get("formato") === "contenuti") {
    if (u.searchParams.get("anteprima")) return json(200, { testi: { "home.apertura.gancio": `BOZZA ${u.searchParams.get("anteprima")}` }, ...(piano ? { piano } : {}) });
    if (modo === "spento") return json(500, { errore: "spento" });
    if (modo === "prova") return json(200, { ...PROVA, ...(piano ? { piano } : {}) });
    if (modo === "marcatori") return json(200, await marcatori());
    return json(200, piano ? { piano } : {});
  }
  if (u.pathname === "/api/srl" && req.method === "POST") {
    let corpo = "";
    for await (const pezzo of req) corpo += pezzo;
    ricevute.push({ azione: u.searchParams.get("azione"), segreto: req.headers["x-revalidate-secret"] ?? null, corpo: JSON.parse(corpo || "{}") });
    console.log("Richiesta ricevuta:", ricevute.at(-1));
    return json(200, { ok: true, id: ricevute.length });
  }
  json(404, { errore: "non trovato" });
}).listen(PORTA, () => console.log(`Finto coworking su http://localhost:${PORTA} (sito S.r.l.: ${SITO})`));
