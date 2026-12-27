// Stili completi: otto pacchetti davvero diversi, che vestono il video senza toccare parole, tagli e contenuti.
import { describe, expect, it } from "vitest";
import { esegui } from "../src/core/comandi";
import { STILI_SOTTOTITOLI, problemiDelDocumento, progettoVuoto, type ElementoScena, type Progetto } from "../src/core/schema";
import { annulla, fai, nuovaStoria } from "../src/core/storia";
import { coperture, ingombri } from "../src/scena/disposizione";
import { TAVOLOZZE, scenaPredefinita, tavolozzaDi } from "../src/scena/modelli";
import { STILI, comandiStile, postoNelVideo, stileDi, vesti } from "../src/scena/stili";
import { TRANSIZIONI } from "../src/scena/transizioni";

const FORMATI = [[1080, 1920], [1080, 1350], [1080, 1080], [1920, 1080]] as const;
const PAROLE = ["Like", "+38%", "Fatture", "3 giorni", "Clienti", "1.200"];

/** Un video di sei scene attaccate, con un'etichetta, un numero e un grafico messi a mano. */
function video(): Progetto {
  let doc = progettoVuoto("p1", "Prova");
  const traccia = doc.tracce.find((t) => t.tipo === "scene")!.id;
  let inizio = 0;
  PAROLE.forEach((parola, i) => {
    const durata = 60 + i * 9;
    doc = esegui(doc, { tipo: "aggiungi_clip", traccia, clip: "scena", inizio, durata, nome: parola, scena: scenaPredefinita(100 + i, parola, `frase numero ${i}`) }).doc;
    inizio += durata;
  });
  doc = esegui(doc, { tipo: "imposta_progetto", modifiche: { durata: inizio } }).doc;
  const scene = Object.values(doc.clip).sort((a, b) => a.inizio - b.inizio);
  const base = { media: null, solido: null, testo: null, x: -0.8, y: 0.9, z: 0.1, scala: 0.7, rotazione: -4, entrata: "timbro", ritardo: 12, moto: "ondeggia" } satisfies Partial<ElementoScena>;
  doc = esegui(doc, { tipo: "aggiungi_elemento_scena", clip: scene[0]!.id, elemento: { ...base, tipo: "etichetta", testo: "da 300 €", colore: scene[0]!.scena!.colori.carta } }).doc;
  doc = esegui(doc, { tipo: "aggiungi_elemento_scena", clip: scene[1]!.id, elemento: { ...base, tipo: "contatore", colore: "#12AB34", numero: { da: 0, a: 38, decimali: 0, prefisso: "+", suffisso: "%" } } }).doc;
  doc = esegui(doc, { tipo: "aggiungi_elemento_scena", clip: scene[2]!.id, elemento: { ...base, tipo: "barre", colore: scene[2]!.scena!.colori.parola, x: 0.8, valori: [{ etichetta: "Gen", valore: 3 }, { etichetta: "Feb", valore: 7 }] } }).doc;
  expect(problemiDelDocumento(doc)).toEqual([]);
  return doc;
}

const applica = (doc: Progetto, id: string): Progetto => comandiStile(doc, id).reduce((d, c) => esegui(d, c).doc, doc);
const inOrdine = (doc: Progetto) => Object.values(doc.clip).filter((c) => c.scena).sort((a, b) => a.inizio - b.inizio);

describe("gli otto stili", () => {
  it("sono otto, con nomi diversi e pezzi che esistono davvero", () => {
    expect(STILI.map((s) => s.id)).toEqual(["manifesto", "apex", "notte", "editoriale", "prova", "prodotto", "diretto", "artigiano"]);
    expect(new Set(STILI.map((s) => s.nome)).size).toBe(8);
    for (const s of STILI) {
      for (const t of s.tavolozze) expect(TAVOLOZZE.some((x) => x.id === t), `${s.id}: tavolozza ${t}`).toBe(true);
      for (const t of s.transizioni) expect(TRANSIZIONI.some((x) => x.id === t), `${s.id}: transizione ${t}`).toBe(true);
      expect(STILI_SOTTOTITOLI).toContain(s.sottotitoli.stile);
      expect(s.contorno.solidi.length).toBeGreaterThan(0);
      expect(s.ritmo[0]).toBeLessThan(s.ritmo[1]);
      expect(s.descrizione.length).toBeGreaterThan(10);
      expect(stileDi(s.id)).toBe(s);
    }
    expect(stileDi("inventato")).toBeUndefined();
    expect(stileDi(null)).toBeUndefined();
  });

  it("sono diversi per struttura, non solo per colore: ogni coppia cambia almeno quattro cose oltre ai colori", () => {
    const struttura = (s: (typeof STILI)[number]) => [
      [...s.ambienti].sort().join(), s.trama, [...s.camere].sort().join(), [...s.transizioni].sort().join(), String(s.contorno.quanti),
      s.sottotitoli.stile, s.materiale, String(s.effettiSonori), String(s.conta), s.energia < 0.75 ? "calmo" : s.energia > 1.05 ? "veloce" : "medio",
    ];
    for (let a = 0; a < STILI.length; a++) for (let b = a + 1; b < STILI.length; b++) {
      const x = struttura(STILI[a]!), y = struttura(STILI[b]!);
      const diverse = x.filter((v, i) => v !== y[i]).length;
      expect(diverse, `${STILI[a]!.id} e ${STILI[b]!.id}`).toBeGreaterThanOrEqual(4);
    }
    // nessuno stile usa i sottotitoli di un altro
    expect(new Set(STILI.map((s) => s.sottotitoli.stile)).size).toBe(8);
  });
});

describe("applicare uno stile", () => {
  for (const stile of STILI) {
    it(`${stile.nome}: veste tutte le scene e non tocca parole, tagli e contenuti`, () => {
      const prima = video();
      const dopo = applica(prima, stile.id);
      expect(problemiDelDocumento(dopo)).toEqual([]);
      expect(dopo.impostazioni.stile).toBe(stile.id);
      expect(dopo.impostazioni.effettiSonori).toBe(stile.effettiSonori);
      expect(dopo.impostazioni.durata).toBe(prima.impostazioni.durata);
      const a = inOrdine(prima), b = inOrdine(dopo);
      expect(b.map((c) => c.id)).toEqual(a.map((c) => c.id));
      b.forEach((c, i) => {
        const v = a[i]!, s = c.scena!;
        // parole e tagli
        expect([c.inizio, c.durata, s.parola.testo, s.frase, s.seme]).toEqual([v.inizio, v.durata, v.scena!.parola.testo, v.scena!.frase, v.scena!.seme]);
        // il vestito e' quello dello stile
        expect(stile.tavolozze).toContain(tavolozzaDi(s.colori)?.id);
        expect(stile.ambienti).toContain(s.ambiente);
        expect(stile.camere).toContain(s.camera);
        expect(stile.transizioni).toContain(s.entrata);
        expect(s.trama).toBe(stile.trama);
        expect(s.energia).toBe(stile.energia);
        expect(s.parola.materiale).toBe(stile.materiale);
        // i contenuti ci sono ancora, con gli stessi numeri e le stesse scritte
        const contenuto = (x: typeof s) => x.elementi.filter((e) => e.tipo !== "solido").map(({ colore: _c, ...resto }) => resto);
        expect(contenuto(s)).toEqual(contenuto(v.scena!));
        // il contorno e' quello dello stile e non copre mai la parola
        const solidi = s.elementi.filter((e) => e.tipo === "solido");
        expect(solidi.length).toBeLessThanOrEqual(stile.contorno.quanti);
        for (const e of solidi) expect(stile.contorno.solidi).toContain(e.solido);
        const suoi = new Set(solidi.map((e) => e.id));
        for (const [l, h] of FORMATI) expect(coperture(s, l, h).filter((id) => suoi.has(id)), `${c.id} ${l}x${h}`).toEqual([]);
        // ... e nemmeno un contenuto (qui: etichetta, numero e grafico messi a mano)
        for (const [l, h] of FORMATI) expect(ingombri(s, l, h), `${c.id} ${l}x${h}`).toEqual([]);
        expect(s.elementi.length).toBeLessThanOrEqual(12);
        expect(new Set(s.elementi.map((e) => e.id)).size).toBe(s.elementi.length);
        // il numero sale solo dove c'e' un numero, mai nella prima scena
        expect(s.parola.conta).toBe(stile.conta && i > 0 && /\d/.test(s.parola.testo));
      });
      // mai la stessa entrata due volte di fila, se lo stile ne ha piu' di una
      if (stile.transizioni.length > 1) for (let i = 1; i < b.length; i++) expect(b[i]!.scena!.entrata).not.toBe(b[i - 1]!.scena!.entrata);
    });
  }

  it("i colori presi dalla tavolozza di prima seguono la nuova, quelli scelti a mano restano", () => {
    const prima = video(), dopo = applica(prima, "notte");
    const [s0, s1, s2] = inOrdine(dopo).map((c) => c.scena!);
    expect(s0!.elementi.find((e) => e.tipo === "etichetta")!.colore).toBe(s0!.colori.carta);
    expect(s1!.elementi.find((e) => e.tipo === "contatore")!.colore).toBe("#12AB34");
    expect(s2!.elementi.find((e) => e.tipo === "barre")!.colore).toBe(s2!.colori.parola);
  });

  it("due volte lo stesso stile danno lo stesso video; un altro stile lo cambia; Annulla riporta tutto com'era", () => {
    const prima = video();
    const senzaId = (d: Progetto) => inOrdine(d).map((c) => ({ ...c.scena!, elementi: c.scena!.elementi.map(({ id: _id, ...e }) => e) }));
    const una = applica(prima, "editoriale"), due = applica(una, "editoriale");
    expect(senzaId(due)).toEqual(senzaId(una));
    expect(senzaId(applica(prima, "artigiano"))).not.toEqual(senzaId(una));
    // un gruppo solo: un Annulla
    let storia = nuovaStoria(prima);
    for (const c of comandiStile(prima, "prova")) storia = fai(storia, c, { autore: "utente", gruppo: "stile-1", quando: "2026-01-01T00:00:00.000Z" }).storia;
    expect(storia.doc.impostazioni.stile).toBe("prova");
    const indietro = annulla(storia);
    expect(indietro!.doc).toEqual(prima);
  });

  it("cambia anche i sottotitoli, se ci sono", () => {
    let doc = video();
    expect(comandiStile(doc, "diretto").some((c) => c.tipo === "imposta_sottotitoli")).toBe(false);
    doc = { ...doc, sottotitoli: { media: "m1", stile: "pulito", righe: 2, posizione: 0.72, grandezza: 1, maiuscole: false, colore: "#FFFFFF", accento: "#FFD84D" } };
    const c = comandiStile(doc, "diretto").find((x) => x.tipo === "imposta_sottotitoli");
    expect(c && c.tipo === "imposta_sottotitoli" && c.sottotitoli).toMatchObject({ media: "m1", stile: "blocco", maiuscole: true, righe: 2, posizione: 0.72 });
  });

  it("uno stile che non esiste non fa niente; un video senza scene prende solo nome e suoni", () => {
    expect(comandiStile(video(), "inventato")).toEqual([]);
    const vuoto = progettoVuoto("p2", "Vuoto");
    expect(comandiStile(vuoto, "notte").map((c) => c.tipo)).toEqual(["imposta_progetto"]);
  });

  it("una scena nuova in un video con uno stile nasce gia' vestita", () => {
    const doc = applica(video(), "artigiano");
    const { indice, prima } = postoNelVideo(doc, doc.impostazioni.durata);
    expect(indice).toBe(PAROLE.length);
    const nuova = vesti(scenaPredefinita(999, "Nuova", "una frase"), stileDi("artigiano")!, indice, prima, 30);
    expect(["terracotta", "oliva"]).toContain(tavolozzaDi(nuova.colori)?.id);
    expect(nuova.trama).toBe("carta");
    expect(nuova.parola.testo).toBe("Nuova");
    expect(nuova.camera).not.toBe(prima!.camera);
  });
});
