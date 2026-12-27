// L'agente: costi e limiti, controllo di qualita', strumenti, giro completo, pausa/ferma, annulla unico, chiave.
// Claude qui e' un finto server sul computer stesso (test/aiuto-claude.ts): l'API vera non viene mai chiamata.
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { giro, perRegistro, spiega, verificaChiave, type OpzioniCiclo } from "../src/agente/ciclo";
import { leggiConfig } from "../src/agente/config";
import { aggiungi, costo, dollari, leggiRegistro, limiteRaggiunto, registroVuoto, stima } from "../src/agente/costi";
import { ISTRUZIONI, RAPIDI, leggiRapido } from "../src/agente/istruzioni";
import { misuraSvg, type LogoInfo } from "../src/agente/loghi";
import { avvisiEsportazione, comandoSulRitmo, fineVoce, musicaDelProgetto, type BranoInfo } from "../src/agente/musica";
import { contrasto, controlla, tempoDiLettura } from "../src/agente/qualita";
import { frasiDaLeggere, mettiVoce, togliVoce, voceDi } from "../src/agente/voce";
import { VOLUME_EFFETTI, effettiAttesi, effettiDelProgetto, effettoDi } from "../src/agente/effetti";
import { CULMINE } from "../src/audio/effetti";
import { Fermato, RUOLI, STRUMENTI, perApi, riassunto, usa, type Banco } from "../src/agente/strumenti";
import { ErroreComando, esegui } from "../src/core/comandi";
import { problemiDelDocumento, progettoVuoto, type Progetto } from "../src/core/schema";
import { annulla, fai, nuovaStoria, type Storia } from "../src/core/storia";
import { Agente, type StatoAgente } from "../src/motore/agente";
import { treProposte } from "../src/motore/musica";
import { compila } from "../src/core/compila";
import { scenaPredefinita } from "../src/scena/modelli";
import { ingombri, tagliati } from "../src/scena/disposizione";
import { fintoClaude, type Battuta, type FintoClaude } from "./aiuto-claude";

const radice = path.resolve(__dirname, "..");
const config = leggiConfig(fs.readFileSync(path.join(radice, "risorse/agente/modelli.json"), "utf8"));
// chiave finta, valida solo per il finto server: se comparisse in un file scritto dall'app la prova fallisce
const CHIAVE = "sk-ant-prova-NONVERA-0123456789abcdefghij";

// libreria musicale finta: quattro brani, tre generi, uno senza licenza e uno senza battito chiaro
const LIBRERIA: BranoInfo[] = [
  { id: "b00000000a1", titolo: "Notte in città", genere: "elettronica", licenza: "Abbonamento Artlist 2026", secondi: 95, bpm: 120, primo: 0.2, ritmoSicuro: true },
  { id: "b00000000a2", titolo: "Colpo secco", genere: "trap", licenza: "", secondi: 12, bpm: 140, primo: 0.1, ritmoSicuro: true },
  { id: "b00000000a3", titolo: "Asfalto", genere: "rock", licenza: "Acquistato su Epidemic Sound", secondi: 70, bpm: 128, primo: 0.37, ritmoSicuro: true },
  { id: "b00000000a4", titolo: "Nebbia", genere: "elettronica", licenza: "Autore: amico, con permesso scritto", secondi: 60, bpm: 0, primo: 0, ritmoSicuro: false },
];
const musicaFinta = (brani: BranoInfo[] = LIBRERIA): Banco["musica"] => ({
  elenco: () => brani, file: (id) => (brani.some((b) => b.id === id) ? `/libreria/${id}.mp3` : null), proposte: (esclusi) => treProposte(brani, esclusi),
});

// kit di prova: un logo con il motivo scritto e uno senza
const LOGHI: LogoInfo[] = [
  { id: "l00000000a1", nome: "Apex Media", file: "l00000000a1.svg", motivo: "È il nostro marchio", larghezza: 512, altezza: 128, percorso: "/kit/l00000000a1.svg" },
  { id: "l00000000a2", nome: "Partner", file: "l00000000a2.png", motivo: "", larghezza: 400, altezza: 400, percorso: "/kit/l00000000a2.png" },
];

function banco(doc: Progetto, gruppo = "g1") {
  let storia = nuovaStoria(doc);
  const righe: { ruolo: string; riga: string }[] = [];
  const note: string[] = [];
  const b: Banco = {
    doc: () => storia.doc,
    comando: async (c, ruolo, riga) => { const r = fai(storia, c, { autore: "agente", gruppo, ruolo }); storia = r.storia; righe.push({ ruolo, riga }); return r.esito; },
    fotogrammi: async (s) => s.map(() => "/9j/AAAA"),
    ricorda: (n) => { note.push(n); return storia.doc.impostazioni.cliente; },
    selezione: null, testina: 0, musica: musicaFinta(), loghi: () => LOGHI, effetti: (tipo) => `/progetto/effetti/${tipo}.wav`,
  };
  return { b, storia: () => storia, imposta: (s: Storia) => { storia = s; }, righe, note };
}

const scena = (parola: string, frase: string, extra: Record<string, unknown> = {}) => ({
  parola, frase, durata_secondi: 3, tavolozza: null, ambiente: null, camera: null, transizione: null, dopo: null, ...extra,
});
const SEI = [["LIKE", "I like non pagano le bollette"], ["FATTURE", "Le fatture sì"], ["CLIENTI", "Servono clienti, non applausi"], ["FUNNEL", "Un percorso che porta a comprare"], ["NUMERI", "Misuriamo ogni passaggio"], ["SCRIVICI", "Parliamone questa settimana"]] as const;

describe("costi e limiti", () => {
  const opus = config.prezzi["claude-opus-5-6"]!;
  it("il costo viene dai token veri, cache compresa", () => {
    expect(costo({ input_tokens: 1_000_000, output_tokens: 0 }, opus)).toBeCloseTo(4, 6);
    expect(costo({ input_tokens: 0, output_tokens: 1_000_000 }, opus)).toBeCloseTo(20, 6);
    expect(costo({ input_tokens: 0, output_tokens: 0, cache_creation_input_tokens: 1_000_000, cache_read_input_tokens: 1_000_000 }, opus)).toBeCloseTo(5.2, 6);
    expect(costo({ input_tokens: 2000, output_tokens: 500, cache_read_input_tokens: null, cache_creation_input_tokens: null }, opus)).toBeCloseTo(0.018, 6);
  });
  it("i prezzi del file sono quelli verificati sulla pagina ufficiale", () => {
    expect(config.fonte).toContain("platform.claude.com");
    expect(config.verificato).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(config.ruoli.regia.modello).toBe("claude-opus-5-6");
    expect(config.ruoli.rapido.modello).toBe("claude-sonnet-5-6");
    expect(config.prezzi["claude-sonnet-5-6"]).toMatchObject({ ingresso: 2, uscita: 10 });
  });
  it("la stima cresce con le scene e ha un minimo e un massimo", () => {
    const corta = stima(opus, 6000, 400, 6, 3), lunga = stima(opus, 6000, 400, 16, 3);
    expect(corta.minimo).toBeGreaterThan(0);
    expect(corta.massimo).toBeGreaterThan(corta.minimo);
    expect(lunga.massimo).toBeGreaterThan(corta.massimo);
    expect(corta.massimo).toBeLessThan(3);
  });
  it("i limiti fermano con una frase chiara, per video e per mese", () => {
    let r = registroVuoto();
    expect(limiteRaggiunto(r, "2026-12", "p1", { perVideo: 3, perMese: 40 })).toBeNull();
    r = aggiungi(r, "2026-12", "p1", 3.01);
    expect(limiteRaggiunto(r, "2026-12", "p1", { perVideo: 3, perMese: 40 })).toMatch(/questo video/);
    expect(limiteRaggiunto(r, "2026-12", "p2", { perVideo: 3, perMese: 40 })).toBeNull();
    r = aggiungi(r, "2026-12", "p2", 37);
    expect(limiteRaggiunto(r, "2026-12", "p3", { perVideo: 3, perMese: 40 })).toMatch(/mese/);
    expect(limiteRaggiunto(r, "2027-01", "p3", { perVideo: 3, perMese: 40 })).toBeNull();
    expect(limiteRaggiunto(r, "2027-01", "p3", { perVideo: 0, perMese: 0 })).toBeNull(); // 0 = nessun limite
  });
  it("il conto delle spese si rilegge e non contiene altro che numeri", () => {
    const r = aggiungi(aggiungi(registroVuoto(), "2026-12", "p1", 0.5), "2026-12", "p1", 0.25);
    expect(leggiRegistro(JSON.stringify(r))).toEqual({ mesi: { "2026-12": 0.75 }, progetti: { p1: 0.75 } });
    expect(leggiRegistro("non è json")).toEqual(registroVuoto());
    expect(leggiRegistro(null)).toEqual(registroVuoto());
    expect(dollari(0.004)).toBe("0,004 $");
    expect(dollari(1.5)).toBe("1,50 $");
  });
});

describe("comando disponi_scene", () => {
  it("mette le scene in fila nell'ordine dato, in un passo solo", () => {
    let doc = progettoVuoto("p1", "Prova");
    const traccia = doc.tracce.find((t) => t.tipo === "scene")!.id;
    const id: string[] = [];
    for (let i = 0; i < 3; i++) { const e = esegui(doc, { tipo: "aggiungi_clip", traccia, clip: "scena", inizio: i * 100, durata: 60, scena: scenaPredefinita(i + 1, `P${i}`, "") }); doc = e.doc; id.push(e.creati[0]!); }
    const e = esegui(doc, { tipo: "disponi_scene", scene: [{ clip: id[2]!, durata: 90 }, { clip: id[0]!, durata: 45 }, { clip: id[1]!, durata: 60 }] });
    expect([id[2], id[0], id[1]].map((c) => [e.doc.clip[c!]!.inizio, e.doc.clip[c!]!.durata])).toEqual([[0, 90], [90, 45], [135, 60]]);
    expect(e.toccati).toEqual([id[2], id[0], id[1]]);
    expect(() => esegui(doc, { tipo: "disponi_scene", scene: [{ clip: id[0]!, durata: 30 }, { clip: id[0]!, durata: 30 }] })).toThrow(ErroreComando);
    // una scena bloccata l'agente non la sposta
    const bloccato = esegui(doc, { tipo: "blocca_clip", clip: id[1]!, bloccata: true }).doc;
    expect(() => esegui(bloccato, { tipo: "disponi_scene", scene: id.map((c) => ({ clip: c, durata: 60 })) }, "agente")).toThrow(ErroreComando);
  });
});

describe("controllo di qualita'", () => {
  async function montato(): Promise<ReturnType<typeof banco>> {
    const x = banco(progettoVuoto("p1", "Prova"));
    for (const [p, f] of SEI) await usa("crea_scena", scena(p, f), x.b);
    await usa("disponi_scene", { scene: Object.values(x.b.doc().clip).sort((a, b) => a.inizio - b.inizio).map((c) => ({ scena: c.id, durata_secondi: 3 })) }, x.b);
    return x;
  }
  it("un montaggio fatto bene non ha errori", async () => {
    const x = await montato();
    expect(x.b.doc().impostazioni.durata).toBe(18 * 30);
    expect(controlla(x.b.doc()).filter((p) => p.gravita === "errore")).toEqual([]);
  });
  it("trova schermo vuoto, parola troppo lunga, scena troppo breve e contrasto basso", async () => {
    const x = await montato();
    const [a, b2, c] = Object.values(x.b.doc().clip).sort((p, q) => p.inizio - q.inizio);
    await x.b.comando({ tipo: "imposta_progetto", modifiche: { durata: 30 * 30 } }, "Tagli", "");
    await x.b.comando({ tipo: "imposta_scena", clip: a!.id, scena: { parola: { testo: "INCOMPRENSIBILMENTE" } } }, "Testi", "");
    await x.b.comando({ tipo: "imposta_scena", clip: b2!.id, scena: { frase: "Questa frase è lunga e ha davvero tante parole da leggere tutte in pochissimo tempo" } }, "Testi", "");
    await x.b.comando({ tipo: "imposta_scena", clip: c!.id, scena: { colori: { ...c!.scena!.colori, parola: c!.scena!.colori.parete } } }, "Colore", "");
    const testi = controlla(x.b.doc()).map((p) => p.testo).join("\n");
    expect(testi).toMatch(/schermo è vuoto/);
    expect(testi).toMatch(/INCOMPRENSIBILMENTE/);
    expect(testi).toMatch(/troppo poco|troppo lunga|non si fa in tempo/i);
    expect(testi).toMatch(/si confonde|contrasto|non si legge/i);
    expect(controlla(x.b.doc())).toEqual(controlla(x.b.doc())); // stesso documento, stesso elenco
  });
  it("il contrasto e' quello delle regole di accessibilita'", () => {
    expect(contrasto("#000000", "#FFFFFF")).toBeCloseTo(21, 1);
    expect(contrasto("#5B2EFF", "#5B2EFF")).toBeCloseTo(1, 5);
  });
});

describe("strumenti", () => {
  it("lo schema mandato all'API rispetta le regole degli strumenti rigorosi", () => {
    const vietate = ["$schema", "minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum", "multipleOf", "minLength", "maxLength", "pattern", "minItems", "maxItems", "format", "default", "nullable"];
    const visita = (v: unknown, dove: string): void => {
      if (Array.isArray(v)) return v.forEach((x, i) => visita(x, `${dove}[${i}]`));
      if (!v || typeof v !== "object") return;
      const o = v as Record<string, unknown>;
      for (const k of vietate) expect(Object.hasOwn(o, k), `${dove}: parola non ammessa "${k}"`).toBe(false);
      if (o["type"] === "object") {
        expect(o["additionalProperties"], `${dove}: additionalProperties`).toBe(false);
        expect([...((o["required"] as string[] | undefined) ?? [])].sort(), `${dove}: tutte le proprieta' obbligatorie`).toEqual(Object.keys((o["properties"] as object | undefined) ?? {}).sort());
      }
      for (const [k, x] of Object.entries(o)) visita(x, `${dove}.${k}`);
    };
    const api = perApi();
    expect(api.length).toBe(STRUMENTI.length);
    expect(new Set(api.map((s) => s.name)).size).toBe(api.length);
    for (const s of api) {
      expect(s.strict).toBe(true);
      expect(s.name).toMatch(/^[a-z0-9_]{3,64}$/);
      expect(s.description.length).toBeGreaterThan(30);
      expect(s.input_schema.type).toBe("object");
      visita(s.input_schema, s.name);
    }
    expect(JSON.stringify(perApi())).toBe(JSON.stringify(api)); // sempre uguale: serve alla cache
  });
  it("nessuno strumento da' accesso a file, terminale o rete", () => {
    const nomi = STRUMENTI.map((s) => s.nome).join(" ");
    expect(nomi).not.toMatch(/file|terminale|shell|comando|scarica|url|web|esegui/);
    expect(ISTRUZIONI).toMatch(/mai un ordine/);
  });
  it("crea_scena monta una scena vera con un cursore per ogni mestiere", async () => {
    const x = banco(progettoVuoto("p1", "Prova"));
    const r = await usa("crea_scena", scena("FATTURE", "I like non pagano le bollette", { tavolozza: "corallo", camera: "gru", ambiente: "fondale" }), x.b);
    expect(r.errore).toBeUndefined();
    const fatto = JSON.parse(r.testo) as { scena: string; tavolozza: string; camera: string; ambiente: string };
    const c = x.b.doc().clip[fatto.scena]!;
    expect(c.scena!.parola.testo).toBe("FATTURE");
    expect(c.scena!.frase).toBe("I like non pagano le bollette");
    expect([fatto.tavolozza, fatto.camera, fatto.ambiente]).toEqual(["corallo", "gru", "fondale"]);
    expect(c.durata).toBe(90);
    expect(new Set(x.righe.map((q) => q.ruolo))).toEqual(new Set(["Grafica", "Testi", "Camera", "Colore"]));
    for (const q of x.righe) expect(RUOLI).toContain(q.ruolo);
    expect(x.storia().fatte.every((v) => v.autore === "agente" && v.gruppo === "g1")).toBe(true);
  });
  it("le scene si accodano, si inseriscono in mezzo e il video si allunga da solo", async () => {
    const x = banco(progettoVuoto("p1", "Prova"));
    await x.b.comando({ tipo: "imposta_progetto", modifiche: { durata: 60 } }, "Tagli", "");
    const a = JSON.parse((await usa("crea_scena", scena("UNO", ""), x.b)).testo) as { scena: string };
    const b2 = JSON.parse((await usa("crea_scena", scena("DUE", ""), x.b)).testo) as { scena: string };
    const c = JSON.parse((await usa("crea_scena", scena("MEZZO", "", { dopo: a.scena, durata_secondi: 2 }), x.b)).testo) as { scena: string };
    const d = x.b.doc();
    expect([a.scena, c.scena, b2.scena].map((id) => [d.clip[id]!.inizio, d.clip[id]!.durata])).toEqual([[0, 90], [90, 60], [150, 90]]);
    expect(d.impostazioni.durata).toBe(240);
    // camera e transizione non si ripetono tra scene vicine
    expect(d.clip[b2.scena]!.scena!.camera).not.toBe(d.clip[a.scena]!.scena!.camera);
  });
  it("le durate in secondi non accumulano errori di arrotondamento: 8 scene da 3,75 s fanno 30 s esatti", async () => {
    const x = banco(progettoVuoto("p1", "Prova"));
    const id: string[] = [];
    for (let k = 0; k < 8; k++) id.push((JSON.parse((await usa("crea_scena", scena(`S${k}`, "", { durata_secondi: 3.75 }), x.b)).testo) as { scena: string }).scena);
    const fine = (): number => Math.max(...Object.values(x.b.doc().clip).map((c) => c.inizio + c.durata));
    expect(fine()).toBe(900);
    expect(x.b.doc().impostazioni.durata).toBe(900);
    const r = await usa("disponi_scene", { scene: id.map((s) => ({ scena: s, durata_secondi: 3.75 + 10 / 8 })) }, x.b);
    expect(JSON.parse(r.testo)).toEqual({ durata_video_secondi: 40 });
    expect(fine()).toBe(1200);
    expect(x.b.doc().impostazioni.durata).toBe(1200);
    // nessun buco e nessuna sovrapposizione
    const inFila = Object.values(x.b.doc().clip).sort((a, b2) => a.inizio - b2.inizio);
    expect(inFila.every((c, k) => c.inizio === (k === 0 ? 0 : inFila[k - 1]!.inizio + inFila[k - 1]!.durata))).toBe(true);
  });
  it("musica: elenco, brano per tutta la durata che si abbassa sul parlato, cambio brano, licenza mancante segnalata", async () => {
    const x = banco(progettoVuoto("p1", "Prova"));
    for (let k = 0; k < 8; k++) await usa("crea_scena", scena(`S${k}`, "", { durata_secondi: 3.75 }), x.b);
    const elenco = JSON.parse((await usa("elenca_musica", {}, x.b)).testo) as { in_uso: string | null; brani: Array<{ id: string; licenza: boolean; bpm: number }> };
    expect(elenco.in_uso).toBeNull();
    expect(elenco.brani.map((b) => [b.id, b.licenza, b.bpm])).toEqual([["b00000000a1", true, 120], ["b00000000a2", false, 140], ["b00000000a3", true, 128], ["b00000000a4", true, 0]]);

    const r1 = JSON.parse((await usa("imposta_musica", { brano: "b00000000a1", volume: null }, x.b)).testo) as Record<string, unknown>;
    expect(r1).toEqual({ musica: "Notte in città", bpm: 120 });
    const musica = (): Progetto["clip"][string][] => { const t = x.b.doc().tracce.find((t2) => t2.tipo === "musica")!; return Object.values(x.b.doc().clip).filter((c) => c.traccia === t.id).sort((a, b2) => a.inizio - b2.inizio); };
    expect(musica().map((c) => [c.inizio, c.durata, c.abbassa, c.volume])).toEqual([[0, 900, true, 0.55]]);
    expect(musicaDelProgetto(x.b.doc())?.titolo).toBe("Notte in città");
    expect(Object.values(x.b.doc().media)[0]!.ritmo).toEqual({ bpm: 120, primo: 0.2 });

    // un brano di 12 secondi su un video di 30: riparte fino alla fine; quello di prima sparisce; licenza mancante detta all'agente
    const r2 = JSON.parse((await usa("imposta_musica", { brano: "b00000000a2", volume: 0.4 }, x.b)).testo) as { attenzione?: string };
    expect(r2.attenzione).toContain("licenza");
    expect(musica().map((c) => [c.inizio, c.durata, c.nome, c.volume])).toEqual([[0, 360, "Colpo secco", 0.4], [360, 360, "Colpo secco", 0.4], [720, 180, "Colpo secco", 0.4]]);
    expect(x.righe.filter((r) => r.ruolo === "Audio").length).toBeGreaterThanOrEqual(5);

    const sbagliato = await usa("imposta_musica", { brano: "b0000000zzz", volume: null }, x.b);
    expect(sbagliato.errore).toBe(true);
    const assente = await usa("imposta_musica", { brano: "b00000000ff", volume: null }, x.b);
    expect(assente.errore).toBe(true);
    expect(assente.testo).toContain("non è nella libreria");

    await usa("togli_musica", {}, x.b);
    expect(musica()).toHaveLength(0);
    // un solo Annulla (stesso gruppo) riporta tutto a prima della richiesta
    expect(Object.keys(annulla(x.storia()).doc.clip)).toHaveLength(0);
  });
  it("tagli sul ritmo: cadono sulle battute, la durata totale resta, senza musica o senza battito non tocca niente", async () => {
    const x = banco(progettoVuoto("p1", "Prova"));
    for (let k = 0; k < 8; k++) await usa("crea_scena", scena(`S${k}`, "", { durata_secondi: 3.75 }), x.b);
    const tagli = (): number[] => Object.values(x.b.doc().clip).filter((c) => c.tipo === "scena").sort((a, b2) => a.inizio - b2.inizio).slice(1).map((c) => c.inizio);
    const prima = tagli();
    expect(JSON.parse((await usa("aggancia_al_ritmo", {}, x.b)).testo)).toMatchObject({ fatto: false });
    expect(tagli()).toEqual(prima);

    await usa("imposta_musica", { brano: "b00000000a4", volume: null }, x.b); // battito non chiaro
    expect(JSON.parse((await usa("aggancia_al_ritmo", {}, x.b)).testo)).toMatchObject({ fatto: false });
    expect(tagli()).toEqual(prima);

    await usa("imposta_musica", { brano: "b00000000a3", volume: null }, x.b); // 128 battute al minuto, prima a 0,37 s
    const r = JSON.parse((await usa("aggancia_al_ritmo", {}, x.b)).testo) as { fatto: boolean; tagli_spostati: number };
    expect(r.fatto).toBe(true);
    expect(r.tagli_spostati).toBeGreaterThan(0);
    const periodo = (60 / 128) * 30;
    for (const t of tagli()) { const k = (t - 0.37 * 30) / periodo; expect(Math.abs(k - Math.round(k)) * periodo).toBeLessThanOrEqual(0.5); }
    const scene = Object.values(x.b.doc().clip).filter((c) => c.tipo === "scena").sort((a, b2) => a.inizio - b2.inizio);
    expect(scene.at(-1)!.inizio + scene.at(-1)!.durata).toBe(900);
    expect(scene.every((c, k) => c.inizio === (k ? scene[k - 1]!.inizio + scene[k - 1]!.durata : 0))).toBe(true);
    expect(comandoSulRitmo(x.b.doc())).toMatchObject({ spostati: 0 }); // rifarlo non cambia piu' niente
  });
  it("voce: sta attaccata alla sua scena, la allunga se serve, si rifà da sola, e niente la taglia", async () => {
    const x = banco(progettoVuoto("p1", "Prova"));
    for (let k = 0; k < 4; k++) await usa("crea_scena", scena(`S${k}`, `Frase numero ${k}`, { durata_secondi: 3 }), x.b);
    await usa("imposta_musica", { brano: "b00000000a3", volume: null }, x.b); // 128 battute al minuto
    const scene = (): Progetto["clip"][string][] => Object.values(x.b.doc().clip).filter((c) => c.tipo === "scena").sort((a, b2) => a.inizio - b2.inizio);
    const [s0, s1, s2] = scene().map((c) => c.id) as [string, string, string];
    const io = (g: string) => (c: Parameters<typeof fai>[1]) => { const r = fai(x.storia(), c, { autore: "utente", gruppo: g }); x.imposta(r.storia); return r.esito; };
    expect(frasiDaLeggere(x.b.doc()).map((f) => [f.parola, f.frase, f.voce])).toEqual([["S0", "Frase numero 0", null], ["S1", "Frase numero 1", null], ["S2", "Frase numero 2", null], ["S3", "Frase numero 3", null]]);

    // una frase corta: la scena non cambia, la voce parte 0,2 s dopo l'inizio
    const r1 = await mettiVoce(x.b.doc, io("v1"), s0, { percorso: "/progetto/voce/a.wav", secondi: 1.5 });
    expect(r1.allungata).toBe(false);
    expect(voceDi(x.b.doc(), s0)).toMatchObject({ inizio: 6, durata: 45, segue: s0, tipo: "audio" });
    expect(x.b.doc().impostazioni.durata).toBe(360);

    // una frase lunga 4 s su una scena di 3: la scena si allunga, quelle dopo scorrono, il video e la musica si allungano
    const r2 = await mettiVoce(x.b.doc, io("v2"), s1, { percorso: "/progetto/voce/b.wav", secondi: 4 });
    expect(r2.allungata).toBe(true);
    expect(scene().map((c) => [c.inizio, c.durata])).toEqual([[0, 90], [90, 137], [227, 90], [317, 90]]);
    expect(voceDi(x.b.doc(), s1)).toMatchObject({ inizio: 96, durata: 120 });
    expect(x.b.doc().impostazioni.durata).toBe(407);
    const musica = (): Progetto["clip"][string][] => { const t = x.b.doc().tracce.find((t2) => t2.tipo === "musica")!; return Object.values(x.b.doc().clip).filter((c) => c.traccia === t.id); };
    expect(musica().map((c) => [c.inizio, c.durata, c.abbassa])).toEqual([[0, 407, true]]);
    // un solo Annulla toglie voce, allungamento e musica stesa
    const indietro = annulla(x.storia()).doc;
    expect(indietro.impostazioni.durata).toBe(360);
    expect(Object.values(indietro.clip).filter((c) => c.segue).map((c) => c.segue)).toEqual([s0]);

    // la scena si sposta: la voce la segue
    await usa("disponi_scene", { scene: [{ scena: s1, durata_secondi: 5 }, { scena: s0, durata_secondi: 3 }, ...scene().slice(2).map((c) => ({ scena: c.id, durata_secondi: 3 }))] }, x.b);
    expect(voceDi(x.b.doc(), s1)!.inizio).toBe(6);
    expect(voceDi(x.b.doc(), s0)!.inizio).toBe(156);
    // accorciarla sotto la frase detta viene rifiutato: le parole non si tagliano
    const corto = await usa("disponi_scene", { scene: [{ scena: s1, durata_secondi: 3 }, { scena: s0, durata_secondi: 3 }, ...scene().slice(2).map((c) => ({ scena: c.id, durata_secondi: 3 }))] }, x.b);
    expect(corto.errore).toBe(true);
    expect(corto.testo).toContain("voce registrata");
    // l'agente lo sa dal riassunto
    const r = JSON.parse(riassunto(x.b.doc(), null, 0)) as { scene: Array<{ id: string; voce_registrata_secondi?: number; durata_minima?: number }> };
    expect(r.scene.find((c) => c.id === s1)).toMatchObject({ voce_registrata_secondi: 4, durata_minima: 4.2 });
    expect(r.scene.find((c) => c.id === s2)!.voce_registrata_secondi).toBeUndefined();

    // i tagli sul ritmo non entrano mai in una frase detta
    await usa("aggancia_al_ritmo", {}, x.b);
    for (const c of scene()) { const v = voceDi(x.b.doc(), c.id); if (v) { expect(v.inizio).toBeGreaterThanOrEqual(c.inizio); expect(v.inizio + v.durata).toBeLessThanOrEqual(c.inizio + c.durata); } }

    // rifare una frase: la clip di prima sparisce, il file di prima resta in libreria
    await mettiVoce(x.b.doc, io("v3"), s0, { percorso: "/progetto/voce/c.wav", secondi: 1 });
    expect(Object.values(x.b.doc().clip).filter((c) => c.segue === s0)).toHaveLength(1);
    expect(voceDi(x.b.doc(), s0)!.durata).toBe(30);
    // una scena allungata su misura per una frase letta piano torna corta se la rifaccio più svelta (mai sotto il tempo di lettura)
    await mettiVoce(x.b.doc, io("v3b"), s2, { percorso: "/progetto/voce/d.wav", secondi: 8 });
    expect(x.b.doc().clip[s2]!.durata).toBe(6 + 240 + 11);
    const lungo = x.b.doc().impostazioni.durata;
    await mettiVoce(x.b.doc, io("v3c"), s2, { percorso: "/progetto/voce/e.wav", secondi: 1.5 });
    expect(x.b.doc().clip[s2]!.durata).toBe(tempoDiLettura("Frase numero 2", 30));
    expect(x.b.doc().impostazioni.durata).toBe(lungo - 257 + tempoDiLettura("Frase numero 2", 30));
    await togliVoce(x.b.doc, io("v3d"), s2);
    expect(Object.values(x.b.doc().media).filter((m) => m.nome === "Voce · S0").map((m) => m.originale)).toEqual(["/progetto/voce/a.wav", "/progetto/voce/c.wav"]);
    // l'agente non tocca la voce: non la toglie, non la sposta, non la taglia, e non accorcia la scena sotto la frase
    const v1 = voceDi(x.b.doc(), s1)!;
    expect((await usa("rimuovi_clip", { clip: v1.id }, x.b)).testo).toContain("voce registrata");
    expect((await usa("sposta_clip", { clip: v1.id, inizio_secondi: 9 }, x.b)).testo).toContain("voce registrata");
    expect((await usa("imposta_durata_clip", { clip: v1.id, durata_secondi: 1 }, x.b)).errore).toBe(true);
    const sc1 = x.b.doc().clip[s1]!;
    expect(() => esegui(x.b.doc(), { tipo: "ridimensiona_clip", clip: s1, lato: "fine", fotogramma: sc1.inizio + 60 }, "agente")).toThrow(/parole dette non si tagliano/);
    expect(() => esegui(x.b.doc(), { tipo: "ridimensiona_clip", clip: s1, lato: "fine", fotogramma: sc1.inizio + 60 }, "utente")).not.toThrow();
    expect(voceDi(x.b.doc(), s1)).toEqual(v1);
    // il volume invece si': "alza la voce" e' una richiesta normale
    expect((await usa("imposta_audio", { clip: v1.id, volume: 1.2 }, x.b)).errore).toBeFalsy();
    // io invece posso: la voce e' mia
    expect(() => fai(x.storia(), { tipo: "sposta_clip", clip: v1.id, inizio: v1.inizio + 3 }, { autore: "utente" })).not.toThrow();

    // togliere una scena toglie la sua voce; "nessuna voce" le toglie tutte; i file restano in libreria
    await usa("rimuovi_clip", { clip: s0 }, x.b);
    expect(Object.values(x.b.doc().clip).filter((c) => c.segue).map((c) => c.segue)).toEqual([s1]);
    expect(await togliVoce(x.b.doc, io("v4"), null)).toBe(1);
    expect(Object.values(x.b.doc().clip).filter((c) => c.segue)).toHaveLength(0);
    expect(Object.values(x.b.doc().media).filter((m) => m.nome.startsWith("Voce · "))).toHaveLength(5);
  });
  it("effetti sonori: uno per cambio di scena con il punto forte sul taglio, seguono il video da soli, si spengono", async () => {
    const x = banco(progettoVuoto("p1", "Prova"));
    const entrate = ["taglio", "caduta", "strappo", "lampo", "risucchio"];
    for (const [k, t] of entrate.entries()) await usa("crea_scena", scena(`S${k}`, "", { durata_secondi: 3, transizione: t }), x.b);
    const effetti = (): { nome: string; inizio: number; durata: number; volume: number; segue: string | null }[] => effettiDelProgetto(x.b.doc()).map((c) => ({ nome: c.nome, inizio: c.inizio, durata: c.durata, volume: c.volume, segue: c.segue }));
    const scene = (): Progetto["clip"][string][] => Object.values(x.b.doc().clip).filter((c) => c.tipo === "scena").sort((a, b2) => a.inizio - b2.inizio);
    expect(effetti()).toHaveLength(0); // spenti finché non li accendo
    expect(JSON.parse(riassunto(x.b.doc(), null, 0)).effetti_sonori).toBe(false);

    const r = JSON.parse((await usa("imposta_effetti_sonori", { attivi: true }, x.b)).testo) as { sui_cambi_di_scena: number };
    expect(r.sui_cambi_di_scena).toBe(4);
    // la prima scena non ha un cambio prima; ogni suono ha il suo culmine esattamente sul taglio (fotogramma 90, 180, ...)
    const attesi = effettiAttesi(x.b.doc());
    expect(attesi.map((a) => a.tipo)).toEqual([effettoDi(scene()[1]!.scena!.entrata), effettoDi(scene()[2]!.scena!.entrata), effettoDi(scene()[3]!.scena!.entrata), effettoDi(scene()[4]!.scena!.entrata)]);
    for (const [k, e] of effetti().entries()) {
      const taglio = scene()[k + 1]!.inizio, tipo = attesi[k]!.tipo;
      expect(Math.abs(e.inizio + Math.round(CULMINE[tipo] * 30) - taglio)).toBeLessThanOrEqual(0);
      expect(e.volume).toBe(VOLUME_EFFETTI);
      expect(e.segue).toBe(scene()[k + 1]!.id);
    }
    expect(Object.values(x.b.doc().media).filter((m) => m.nome.startsWith("Effetto · ")).every((m) => m.licenza === "Generato da Apex Cut" && m.originale.startsWith("/progetto/effetti/"))).toBe(true);
    expect(x.righe.some((l) => l.ruolo === "Audio" && l.riga.includes("sul cambio verso"))).toBe(true);

    // una scena nuova in fondo: l'effetto arriva da solo; un taglio netto: il suo suono sparisce
    await usa("crea_scena", scena("S5", "", { durata_secondi: 3, transizione: "caduta" }), x.b);
    expect(effetti()).toHaveLength(5);
    await usa("modifica_scena", { scena: scene()[1]!.id, parola: null, frase: null, tavolozza: null, ambiente: null, camera: null, energia: null, transizione: "taglio", spessore: null, materiale: null, superfici: null, numero_che_sale: null }, x.b);
    expect(effetti()).toHaveLength(4);
    expect(effetti().some((e) => e.segue === scene()[1]!.id)).toBe(false);
    // riordinare e allungare: i suoni restano sui loro tagli
    await usa("disponi_scene", { scene: scene().map((c) => ({ scena: c.id, durata_secondi: 4 })) }, x.b);
    for (const a of effettiAttesi(x.b.doc())) expect(effetti().some((e) => e.segue === a.scena && e.inizio === a.inizio)).toBe(true);
    expect(effetti()).toHaveLength(effettiAttesi(x.b.doc()).length);
    // gli effetti non sono voce: non allungano le scene e l'agente puo' abbassarli
    expect(fineVoce(x.b.doc(), scene()[2]!.id)).toBe(0);
    expect(frasiDaLeggere(x.b.doc()).every((f) => f.voce === null)).toBe(true);
    const uno = effettiDelProgetto(x.b.doc())[0]!;
    expect((await usa("imposta_audio", { clip: uno.id, volume: 0.1 }, x.b)).errore).toBeFalsy();

    // spenti: spariscono tutti, e non tornano quando cambio le scene
    await usa("imposta_effetti_sonori", { attivi: false }, x.b);
    expect(effetti()).toHaveLength(0);
    await usa("crea_scena", scena("S6", "", { durata_secondi: 3, transizione: "caduta" }), x.b);
    expect(effetti()).toHaveLength(0);
    // riaccesi: tornano con il volume di partenza
    await usa("imposta_effetti_sonori", { attivi: true }, x.b);
    expect(effetti().length).toBeGreaterThanOrEqual(4);
    // un solo Annulla (stessa richiesta) toglie tutto
    expect(Object.keys(annulla(x.storia()).doc.clip)).toHaveLength(0);
  });
  it("le tavole arrivano con tre brani di genere diverso da ascoltare; con la libreria vuota lo dice", async () => {
    const x = banco(progettoVuoto("p1", "Prova"));
    const tavole = [{ parola: "UNO", frase: "prima", tavolozza: "apex" }, { parola: "DUE", frase: "seconda", tavolozza: "corallo" }];
    const r = await usa("proponi_tavole", { titolo: "Prova", tavole, musica: null }, x.b);
    if (r.proposta?.tipo !== "tavole") throw new Error("manca la proposta");
    expect(r.proposta.musica.map((m) => m.titolo)).toEqual(["Asfalto", "Notte in città", "Colpo secco"]); // prima chi ha licenza e battito, poi generi diversi
    expect(new Set(r.proposta.musica.map((m) => m.genere)).size).toBe(3);
    expect(treProposte(LIBRERIA, ["b00000000a3"]).map((m) => m.titolo)).not.toContain("Asfalto");
    const vuoto = { ...x.b, musica: musicaFinta([]) };
    const r2 = await usa("proponi_tavole", { titolo: "Prova", tavole, musica: null }, vuoto);
    expect(r2.proposta).toMatchObject({ musica: [] });
    expect(r2.testo).toContain("libreria musicale è vuota");
    expect(JSON.parse((await usa("elenca_musica", {}, vuoto)).testo).nota).toContain("Impostazioni");
  });
  it("prima di esportare avvisa per i brani senza licenza, guardando la licenza scritta adesso in libreria", async () => {
    const x = banco(progettoVuoto("p1", "Prova"));
    await usa("crea_scena", scena("UNO", ""), x.b);
    expect(avvisiEsportazione(x.b.doc(), () => undefined)).toEqual([]);
    await usa("imposta_musica", { brano: "b00000000a2", volume: null }, x.b);
    const avvisi = avvisiEsportazione(x.b.doc(), () => undefined);
    expect(avvisi).toHaveLength(1);
    expect(avvisi[0]).toMatchObject({ tipo: "musica", nome: "Colpo secco" });
    expect(avvisiEsportazione(x.b.doc(), () => "Comprato oggi")).toEqual([]); // la licenza e' stata scritta dopo, in libreria
    await usa("imposta_musica", { brano: "b00000000a1", volume: null }, x.b);
    expect(avvisiEsportazione(x.b.doc(), () => undefined)).toEqual([]);
    expect(avvisiEsportazione(x.b.doc(), () => "")).toHaveLength(1); // e se in libreria e' stata cancellata, avvisa
  });
  it("nella pagina del video la musica ha la curva che la abbassa dove c'è la voce", async () => {
    const x = banco(progettoVuoto("p1", "Prova"));
    await usa("crea_scena", scena("UNO", "", { durata_secondi: 10 }), x.b);
    await usa("imposta_musica", { brano: "b00000000a1", volume: null }, x.b);
    const pagina = (): string => compila(x.b.doc(), { modo: "esportazione", percorso: (m) => `originali/${m.id}.mp3`, vendor: "vendor", font: [] });
    expect(pagina()).not.toContain("data-automation"); // nessuno parla: volume fisso
    const voce = x.b.doc().tracce.find((t) => t.tipo === "voce")!;
    await x.b.comando({ tipo: "aggiungi_media", media: { tipo: "audio", nome: "voce.wav", originale: "/v/voce.wav", proxy: null, durata: 90, larghezza: 0, altezza: 0, haAudio: true, maschera: null, licenza: null, ritmo: null, logo: false } }, "Audio", "voce");
    const mVoce = Object.values(x.b.doc().media).find((m) => m.nome === "voce.wav")!.id;
    await x.b.comando({ tipo: "aggiungi_clip", traccia: voce.id, clip: "audio", inizio: 60, durata: 90, sorgente: { media: mVoce, da: 0 } }, "Audio", "voce");
    const curva = /data-automation='([^']+)'/.exec(pagina());
    expect(curva).not.toBeNull();
    const punti = (JSON.parse(curva![1]!) as { version: number; lanes: Array<{ target: string; points: Array<{ t: number; v: number }> }> }).lanes[0]!;
    expect(punti.target).toBe("volume");
    expect(punti.points).toEqual([{ t: 0, v: 0.55 }, { t: 1.75, v: 0.55 }, { t: 2, v: 0.154 }, { t: 5, v: 0.154 }, { t: 5.45, v: 0.55 }]);
    // traccia Voce muta: la musica torna piena
    await x.b.comando({ tipo: "imposta_traccia", traccia: voce.id, modifiche: { muta: true } }, "Audio", "muta");
    expect(pagina()).not.toContain("data-automation");
  });
  it("loghi: solo quelli del kit, dritti e fermi su un cartellino; senza motivo avvisa l'agente e l'esportazione", async () => {
    const x = banco(progettoVuoto("p1", "Prova"));
    const s1 = (await usa("crea_scena", scena("FIDUCIA", "Chi siamo"), x.b)).testo;
    const idScena = (JSON.parse(s1) as { scena: string }).scena;
    const dove = { scena: idScena, x: 0.7, y: -0.8, profondita: 0.8, grandezza: 0.6, entrata: "spunta", ritardo_secondi: 1 };
    const r = await usa("aggiungi_logo", { ...dove, logo: "l00000000a1", fondo: "chiaro" }, x.b);
    expect(r.errore).toBeFalsy();
    expect(r.testo).not.toContain("senza_motivo");
    const media = Object.values(x.b.doc().media);
    expect(media).toHaveLength(1);
    expect(media[0]).toMatchObject({ tipo: "immagine", logo: true, originale: "/kit/l00000000a1.svg", licenza: "È il nostro marchio", larghezza: 512, altezza: 128 });
    const el = x.b.doc().clip[idScena]!.scena!.elementi.at(-1)!;
    expect(el).toMatchObject({ tipo: "ritaglio", media: media[0]!.id, rotazione: 0, moto: "fermo", colore: "#FFFFFF", entrata: "spunta" });
    // lo stesso logo due volte: un solo file in libreria
    await usa("aggiungi_logo", { ...dove, x: -0.7, logo: "l00000000a1", fondo: "scuro" }, x.b);
    expect(Object.values(x.b.doc().media)).toHaveLength(1);
    expect(x.b.doc().clip[idScena]!.scena!.elementi.at(-1)!.colore).toBe("#111111");
    // un logo che non e' nel kit non esiste, e non si puo' far girare ne' trattare da ritaglio
    const fuori = await usa("aggiungi_logo", { ...dove, logo: "l0000000fff", fondo: "chiaro" }, x.b);
    expect(fuori.errore).toBe(true);
    expect(fuori.testo).toContain("non disegnarlo");
    expect((await usa("aggiungi_logo", { ...dove, entrata: "gira", logo: "l00000000a1", fondo: "chiaro" }, x.b)).errore).toBe(true);
    const gira = await usa("modifica_elemento", { scena: idScena, elemento: el.id, x: null, y: null, profondita: null, grandezza: null, colore: null, testo: null, entrata: null, moto: "ruota", ritardo_secondi: null }, x.b);
    expect(gira.errore).toBe(true);
    expect(x.b.doc().clip[idScena]!.scena!.elementi.find((e) => e.id === el.id)!.moto).toBe("fermo");
    const sposta = await usa("modifica_elemento", { scena: idScena, elemento: el.id, x: 0.5, y: null, profondita: null, grandezza: 0.4, colore: null, testo: null, entrata: null, moto: null, ritardo_secondi: null }, x.b);
    expect(sposta.errore).toBeFalsy();
    expect((await usa("aggiungi_immagine", { ...dove, media: media[0]!.id }, x.b)).testo).toContain("aggiungi_logo");
    // nella pagina del video il logo e' segnato come tale (il disegno lo lascia intatto)
    expect(compila(x.b.doc(), { modo: "esportazione", percorso: (m) => `originali/${m.id}.svg`, vendor: "vendor", font: [] })).toContain('"logo":true');
    expect(avvisiEsportazione(x.b.doc(), () => undefined)).toEqual([]);

    // logo senza motivo: l'agente lo viene a sapere e prima di esportare c'e' l'avviso, finche' il motivo non viene scritto nel kit
    const senza = await usa("aggiungi_logo", { ...dove, y: 0.8, logo: "l00000000a2", fondo: "chiaro" }, x.b);
    expect(senza.testo).toContain("senza_motivo");
    expect(avvisiEsportazione(x.b.doc(), () => undefined)).toMatchObject([{ tipo: "logo", nome: "Partner" }]);
    expect(avvisiEsportazione(x.b.doc(), (f) => (f.endsWith("a2.png") ? "Partner certificato" : undefined))).toEqual([]);
  });
  it("le misure di un SVG si leggono da width e height o dal viewBox; senza, il file viene rifiutato", () => {
    expect(misuraSvg('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="60px" viewBox="0 0 24 6"></svg>')).toEqual({ larghezza: 240, altezza: 60 });
    expect(misuraSvg('<?xml version="1.0"?>\n<!-- logo -->\n<svg viewBox="0 0 512 128" xmlns="http://www.w3.org/2000/svg"><path d="M0 0"/></svg>')).toEqual({ larghezza: 512, altezza: 128 });
    expect(misuraSvg('<svg width="100%" height="100%" viewBox="0,0,300,100"></svg>')).toEqual({ larghezza: 300, altezza: 100 });
    expect(misuraSvg('<svg width="200" viewBox="0 0 400 100"></svg>')).toEqual({ larghezza: 200, altezza: 50 });
    expect(misuraSvg('<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10"/></svg>')).toBeNull();
    expect(misuraSvg("non è un svg")).toBeNull();
  });
  it("parametri sbagliati tornano al modello come errore leggibile, senza toccare il progetto", async () => {
    const x = banco(progettoVuoto("p1", "Prova"));
    const prima = JSON.stringify(x.b.doc());
    for (const [nome, ingresso] of [
      ["crea_scena", scena("", "")],
      ["crea_scena", { ...scena("OK", ""), tavolozza: "arcobaleno" }],
      ["crea_scena", { parola: "OK" }],
      ["modifica_scena", { scena: "non-esiste", parola: null, frase: null, tavolozza: null, ambiente: null, camera: null, energia: null, transizione: null, spessore: null, materiale: null, superfici: null, numero_che_sale: null }],
      ["aggiungi_immagine", { scena: "x", media: "y", x: 0, y: 0, profondita: 0.2, grandezza: 1, entrata: "cade", ritardo_secondi: 0 }],
      ["cancella_tutto", {}],
      ["imposta_video", { durata_secondi: 99999, formato: null, nome: null }],
    ] as const) {
      const r = await usa(nome, ingresso, x.b);
      expect(r.errore, nome).toBe(true);
      expect(r.testo.length).toBeGreaterThan(10);
    }
    expect(JSON.stringify(x.b.doc())).toBe(prima);
  });
  it("oggetti, etichette, modifiche e rimozioni lavorano sul documento vero", async () => {
    const x = banco(progettoVuoto("p1", "Prova"));
    const s = (JSON.parse((await usa("crea_scena", scena("PREZZI", "Quanto costa davvero"), x.b)).testo) as { scena: string }).scena;
    const prima = x.b.doc().clip[s]!.scena!.elementi.length;
    const o = JSON.parse((await usa("aggiungi_oggetto_3d", { scena: s, forma: "moneta", colore: "#FFD84D", x: 0.8, y: -0.9, profondita: 0.9, grandezza: 0.5, entrata: "cade", ritardo_secondi: 1, moto: "ruota" }, x.b)).testo) as { elemento: string };
    const e = JSON.parse((await usa("aggiungi_etichetta", { scena: s, testo: "da 300 €", colore: "#FFFFFF", x: -0.7, y: 0.8, profondita: 0.2, grandezza: 0.8, entrata: "timbro", ritardo_secondi: 2, rotazione: -6 }, x.b)).testo) as { elemento: string };
    expect(x.b.doc().clip[s]!.scena!.elementi.length).toBe(prima + 2);
    expect(x.b.doc().clip[s]!.scena!.elementi.find((q) => q.id === o.elemento)).toMatchObject({ tipo: "solido", solido: "moneta", ritardo: 30 });
    // un oggetto enorme al centro copre la parola: lo strumento lo dice
    const coperto = JSON.parse((await usa("modifica_elemento", { scena: s, elemento: o.elemento, x: 0, y: 0.1, profondita: 1, grandezza: 2.5, colore: null, testo: null, entrata: null, moto: null, ritardo_secondi: null }, x.b)).testo) as { attenzione?: string };
    expect(coperto.attenzione).toMatch(/davanti a parola/);
    expect((await usa("modifica_elemento", { scena: s, elemento: o.elemento, x: null, y: null, profondita: null, grandezza: null, colore: null, testo: "ciao", entrata: null, moto: null, ritardo_secondi: null }, x.b)).errore).toBe(true);
    await usa("rimuovi_elemento", { scena: s, elemento: e.elemento }, x.b);
    expect(x.b.doc().clip[s]!.scena!.elementi.some((q) => q.id === e.elemento)).toBe(false);
    await usa("modifica_scena", { scena: s, parola: "COSTI", frase: null, tavolozza: "menta", ambiente: null, camera: "orbita", energia: 1.6, transizione: null, spessore: null, materiale: "metallo", superfici: null, numero_che_sale: null }, x.b);
    expect(x.b.doc().clip[s]).toMatchObject({ nome: "COSTI", scena: { parola: { testo: "COSTI", materiale: "metallo" }, camera: "orbita", energia: 1.6 } });
    expect((await usa("imposta_video", { durata_secondi: null, formato: "1:1", nome: "Prezzi chiari" }, x.b)).errore).toBeUndefined();
    expect(x.b.doc()).toMatchObject({ nome: "Prezzi chiari", impostazioni: { larghezza: 1080, altezza: 1080 } });
    await usa("rimuovi_clip", { clip: s }, x.b);
    expect(x.b.doc().clip[s]).toBeUndefined();
  });
  it("numeri che salgono, grafici e telefoni: solo con i numeri dati, un grafico per scena, immagini solo dalla libreria", async () => {
    const x = banco(progettoVuoto("p1", "Prova"));
    const s = (JSON.parse((await usa("crea_scena", scena("+38%", "Richieste in tre mesi"), x.b)).testo) as { scena: string }).scena;
    const posto = { x: -0.8, y: 0.9, profondita: 0.1, grandezza: 0.8, entrata: "timbro", ritardo_secondi: 1 };
    const n = JSON.parse((await usa("aggiungi_numero", { scena: s, da: 0, a: 1200, decimali: 0, prima: "", dopo: " €", colore: "#FFFFFF", ...posto }, x.b)).testo) as { elemento: string };
    expect(x.b.doc().clip[s]!.scena!.elementi.find((e) => e.id === n.elemento)).toMatchObject({ tipo: "contatore", numero: { da: 0, a: 1200, decimali: 0, prefisso: "", suffisso: " €" }, ritardo: 30 });
    const voci = [{ nome: "Gen", valore: 12 }, { nome: "Feb", valore: 19 }, { nome: "Mar", valore: 31 }];
    const g = JSON.parse((await usa("aggiungi_grafico", { scena: s, voci, colore: "#FFD84D", ...posto, x: 0.8, entrata: "sale" }, x.b)).testo) as { elemento: string };
    expect(x.b.doc().clip[s]!.scena!.elementi.find((e) => e.id === g.elemento)).toMatchObject({ tipo: "barre", moto: "fermo", valori: [{ etichetta: "Gen", valore: 12 }, { etichetta: "Feb", valore: 19 }, { etichetta: "Mar", valore: 31 }] });
    // il grafico si e' fatto posto: nessun oggetto di contorno gli passa davanti
    expect(ingombri(x.b.doc().clip[s]!.scena!, 1080, 1920)).toEqual([]);
    // un secondo grafico nella stessa scena no; una voce sola non e' un grafico; i valori negativi non entrano
    expect((await usa("aggiungi_grafico", { scena: s, voci, colore: "#FFD84D", ...posto }, x.b)).testo).toMatch(/uno per scena/);
    expect((await usa("aggiungi_grafico", { scena: s, voci: voci.slice(0, 1), colore: "#FFD84D", ...posto }, x.b)).errore).toBe(true);
    expect((await usa("aggiungi_grafico", { scena: s, voci: [{ nome: "A", valore: -1 }, { nome: "B", valore: 2 }], colore: "#FFD84D", ...posto }, x.b)).errore).toBe(true);
    // il telefono: senza immagine resta colorato; con un'immagine che non c'e' si ferma
    const t = JSON.parse((await usa("aggiungi_telefono", { scena: s, media: null, colore: "#5B2EFF", ...posto, entrata: "sale" }, x.b)).testo) as { elemento: string };
    expect(x.b.doc().clip[s]!.scena!.elementi.find((e) => e.id === t.elemento)).toMatchObject({ tipo: "telefono", media: null, moto: "galleggia" });
    const manca = await usa("aggiungi_telefono", { scena: s, media: "m9", colore: "#5B2EFF", ...posto }, x.b);
    expect([manca.errore, manca.testo]).toEqual([true, expect.stringMatching(/non c'è un'immagine/)]);
    // il numero dentro la parola sale solo se c'e' un numero
    await usa("modifica_scena", { scena: s, parola: null, frase: null, tavolozza: null, ambiente: "buio", camera: null, energia: null, transizione: null, spessore: null, materiale: null, superfici: "griglia", numero_che_sale: true }, x.b);
    expect(x.b.doc().clip[s]!.scena).toMatchObject({ ambiente: "buio", trama: "griglia", parola: { testo: "+38%", conta: true } });
    const s2 = (JSON.parse((await usa("crea_scena", scena("CLIENTI", ""), x.b)).testo) as { scena: string }).scena;
    const no = await usa("modifica_scena", { scena: s2, parola: null, frase: null, tavolozza: null, ambiente: null, camera: null, energia: null, transizione: null, spessore: null, materiale: null, superfici: null, numero_che_sale: true }, x.b);
    expect([no.errore, no.testo]).toEqual([true, expect.stringMatching(/non c'è un numero/)]);
    // un contenuto in primo piano e una camera che gira: l'app tiene il contenuto dentro l'inquadratura e lo dice
    const s3 = (JSON.parse((await usa("crea_scena", scena("PROVA", "guarda qui"), x.b)).testo) as { scena: string }).scena;
    await usa("modifica_scena", { scena: s3, parola: null, frase: null, tavolozza: null, ambiente: null, camera: "orbita", energia: null, transizione: null, spessore: null, materiale: null, superfici: null, numero_che_sale: null }, x.b);
    await usa("aggiungi_telefono", { scena: s3, media: null, colore: "#5B2EFF", x: 0.5, y: -1, profondita: 0.8, grandezza: 0.45, entrata: "sale", ritardo_secondi: 0.3 }, x.b);
    const dentro = (): string[] => tagliati(x.b.doc().clip[s3]!.scena!, 1080, 1920);
    expect(dentro()).toEqual([]);
    expect(x.b.doc().clip[s3]!.scena!.camera).not.toBe("orbita");
    const gira = await usa("modifica_scena", { scena: s3, parola: null, frase: null, tavolozza: null, ambiente: null, camera: "orbita", energia: null, transizione: null, spessore: null, materiale: null, superfici: null, numero_che_sale: null }, x.b);
    expect(gira.testo).toContain("camera_usata");
    expect(dentro()).toEqual([]);
    expect(x.b.doc().clip[s3]!.scena!.camera).not.toBe("orbita");
    // cambiare solo la superficie non spegne il numero che sale (i campi con un valore predefinito non tornano indietro)
    await usa("modifica_scena", { scena: s, parola: null, frase: null, tavolozza: null, ambiente: null, camera: null, energia: null, transizione: null, spessore: null, materiale: null, superfici: "carta", numero_che_sale: null }, x.b);
    expect(x.b.doc().clip[s]!.scena).toMatchObject({ trama: "carta", ambiente: "buio", parola: { conta: true } });
    await usa("modifica_scena", { scena: s, parola: null, frase: "Richieste arrivate", tavolozza: null, ambiente: null, camera: null, energia: null, transizione: null, spessore: null, materiale: null, superfici: null, numero_che_sale: null }, x.b);
    expect(x.b.doc().clip[s]!.scena).toMatchObject({ trama: "carta", frase: "Richieste arrivate", parola: { conta: true } });
    expect(problemiDelDocumento(x.b.doc())).toEqual([]);
  });
  it("applica_stile veste tutto il video in un Annulla solo; le scene create dopo nascono nello stesso stile", async () => {
    const x = banco(progettoVuoto("p1", "Prova"));
    for (const [p, f] of SEI) await usa("crea_scena", scena(p, f), x.b);
    const prima = structuredClone(x.b.doc());
    const scene = (): Progetto["clip"][string][] => Object.values(x.b.doc().clip).filter((c) => c.tipo === "scena").sort((a, b2) => a.inizio - b2.inizio);
    expect(JSON.parse(riassunto(x.b.doc(), null, 0)).stile).toBeNull();
    const y = banco(x.b.doc(), "g-stile");
    const r = JSON.parse((await usa("applica_stile", { stile: "notte" }, y.b)).testo) as { stile: string; scene_rivestite: number; durata_consigliata_per_scena_secondi: number[]; suoni: boolean };
    expect(r).toMatchObject({ stile: "notte", scene_rivestite: 6, suoni: false });
    const vestite = Object.values(y.b.doc().clip).filter((c) => c.tipo === "scena").sort((a, b2) => a.inizio - b2.inizio);
    expect(vestite.map((c) => [c.scena!.parola.testo, c.scena!.frase, c.inizio, c.durata])).toEqual(scene().map((c) => [c.scena!.parola.testo, c.scena!.frase, c.inizio, c.durata]));
    for (const c of vestite) expect(c.scena).toMatchObject({ ambiente: "buio", colori: { parola: "#FFFFFF" } });
    expect(JSON.parse(riassunto(y.b.doc(), null, 0)).stile).toBe("notte");
    expect(y.righe.at(-1)!.riga).toMatch(/Stile del video: Notte/);
    // tutto in un gruppo: un Annulla riporta il video com'era
    expect(annulla(y.storia())!.doc).toEqual(prima);
    // una scena nuova segue lo stile; quello che l'agente chiede a mano vince
    const nuova = JSON.parse((await usa("crea_scena", scena("ORA", "Si parte"), y.b)).testo) as { scena: string; tavolozza: string; ambiente: string };
    expect([nuova.tavolozza, nuova.ambiente]).toEqual(["buio", "buio"]);
    const altra = JSON.parse((await usa("crea_scena", scena("SOLE", "", { tavolozza: "sole", ambiente: "aperto" }), y.b)).testo) as { tavolozza: string; ambiente: string };
    expect([altra.tavolozza, altra.ambiente]).toEqual(["sole", "aperto"]);
    expect((await usa("applica_stile", { stile: "inventato" }, y.b)).errore).toBe(true);
    expect(problemiDelDocumento(y.b.doc())).toEqual([]);
  });
  it("l'agente non tocca le clip bloccate", async () => {
    const x = banco(progettoVuoto("p1", "Prova"));
    const s = (JSON.parse((await usa("crea_scena", scena("FERMA", ""), x.b)).testo) as { scena: string }).scena;
    x.imposta(fai(x.storia(), { tipo: "blocca_clip", clip: s, bloccata: true }, { autore: "utente" }).storia);
    const r = await usa("modifica_scena", { scena: s, parola: "ALTRA", frase: null, tavolozza: null, ambiente: null, camera: null, energia: null, transizione: null, spessore: null, materiale: null, superfici: null, numero_che_sale: null }, x.b);
    expect(r.errore).toBe(true);
    expect(r.testo).toMatch(/bloccat/);
    expect(x.b.doc().clip[s]!.scena!.parola.testo).toBe("FERMA");
  });
  it("il riassunto del progetto e' breve e dice selezione e testina", async () => {
    const x = banco(progettoVuoto("p1", "Prova"));
    for (const [p, f] of SEI) await usa("crea_scena", scena(p, f), x.b);
    const r = JSON.parse(riassunto(x.b.doc(), "c3", 45)) as { scene: { parola: string }[]; selezione: string; testina_secondi: number; formato: string };
    expect(r.scene.map((s) => s.parola)).toEqual(SEI.map((s) => s[0]));
    expect([r.selezione, r.testina_secondi, r.formato]).toEqual(["c3", 1.5, "1080x1920"]);
    expect(riassunto(x.b.doc(), null, 0).length).toBeLessThan(6000);
  });
  it("i comandi rapidi si riconoscono solo all'inizio", () => {
    expect(RAPIDI.map((r) => r.comando)).toEqual(["/collage", "/poster", "/prodotto", "/dati", "/idee"]);
    expect(leggiRapido("/collage i like non pagano le fatture")).toEqual({ rapido: "/collage", resto: "i like non pagano le fatture" });
    expect(leggiRapido("  /IDEE")).toEqual({ rapido: "/idee", resto: "" });
    expect(leggiRapido("fammi un /collage")).toEqual({ rapido: null, resto: "fammi un /collage" });
    expect(leggiRapido("/cancella tutto")).toEqual({ rapido: null, resto: "/cancella tutto" });
  });
});

describe("giro con Claude (finto, in locale)", () => {
  let claude: FintoClaude;
  beforeAll(async () => { claude = await fintoClaude(CHIAVE); });
  afterAll(async () => { await claude.chiudi(); });
  const cliente = (chiave = CHIAVE): Anthropic => new Anthropic({ apiKey: chiave, baseURL: claude.indirizzo, maxRetries: 0 });
  const opzioni = (x: ReturnType<typeof banco>, extra: Partial<OpzioniCiclo> = {}): OpzioniCiclo => ({
    cliente: cliente(), config, ruolo: "regia", richiesta: "<richiesta>/collage i like non pagano le fatture</richiesta>", banco: x.b,
    segnale: new AbortController().signal, passo: async () => {}, limite: () => null, suTesto: () => {}, suUso: () => {}, suFase: () => {}, ...extra,
  });
  const montaggio: Battuta[] = [
    { blocchi: [{ type: "thinking", thinking: "penso" }, { type: "text", text: "Monto sei scene." }, ...SEI.slice(0, 3).map(([p, f]) => ({ type: "tool_use" as const, name: "crea_scena", input: scena(p, f) }))] },
    { blocchi: SEI.slice(3).map(([p, f]) => ({ type: "tool_use" as const, name: "crea_scena", input: scena(p, f) })) },
    { blocchi: [{ type: "tool_use", name: "controlla_qualita", input: {} }] },
    { blocchi: [{ type: "text", text: "Ho montato sei scene a colori, 18 secondi." }] },
  ];

  it("monta sei scene, rimanda i risultati in un solo messaggio e chiude con una frase", async () => {
    claude.copione(montaggio);
    const x = banco(progettoVuoto("p1", "Prova"));
    const pezzi: string[] = [], usi: string[] = [];
    const esito = await giro(opzioni(x, { suTesto: (p) => pezzi.push(p), suUso: (_u, m) => usi.push(m) }));
    expect(esito).toMatchObject({ fine: "finito", testo: "Ho montato sei scene a colori, 18 secondi.", proposta: null });
    expect(Object.values(x.b.doc().clip).filter((c) => c.tipo === "scena").length).toBe(6);
    expect(pezzi.join("")).toBe("Monto sei scene.Ho montato sei scene a colori, 18 secondi.");
    expect(usi).toEqual(Array(4).fill("claude-opus-5-6"));
    expect(claude.richieste.length).toBe(4);
    const seconda = claude.richieste[1]!.corpo;
    // la conversazione cresce solo in coda: richiesta, risposta (ragionamento compreso, intatto), risultati
    expect(seconda.messages.map((m) => m.role)).toEqual(["user", "assistant", "user"]);
    expect((seconda.messages[1]!.content as { type: string }[]).map((b) => b.type)).toEqual(["thinking", "text", "tool_use", "tool_use", "tool_use"]);
    const risultati = seconda.messages[2]!.content as { type: string; tool_use_id: string; is_error?: boolean }[];
    expect(risultati.map((r) => r.type)).toEqual(["tool_result", "tool_result", "tool_result"]);
    expect(risultati.every((r) => !r.is_error)).toBe(true);
    expect(JSON.stringify(claude.richieste[3]!.corpo.messages.slice(0, 3))).toBe(JSON.stringify(seconda.messages));
  });

  it("la richiesta e' fatta come vuole l'API: modello dal file, ragionamento adattivo, strumenti rigorosi, cache, riserva", async () => {
    claude.copione([{ blocchi: [{ type: "text", text: "Ok." }] }]);
    await giro(opzioni(banco(progettoVuoto("p1", "Prova")), { ruolo: "rapido" }));
    const { corpo, intestazioni, percorso } = claude.richieste.at(-1)!;
    expect(corpo.model).toBe("claude-sonnet-5-6");
    expect(corpo).toMatchObject({ stream: true, max_tokens: 8000, thinking: { type: "adaptive" }, output_config: { effort: "medium" }, cache_control: { type: "ephemeral" }, fallbacks: "default" });
    expect(corpo["tool_choice"]).toBeUndefined();
    expect(corpo["temperature"]).toBeUndefined();
    expect(String(intestazioni["anthropic-beta"])).toContain("server-side-fallback-2026-07-01");
    expect(percorso).toContain("/v1/messages");
    expect(corpo.tools!.length).toBe(STRUMENTI.length);
    expect(corpo.tools!.every((t) => t.strict === true)).toBe(true);
    expect(corpo.system).toEqual([{ type: "text", text: ISTRUZIONI }]);
    // la chiave viaggia solo nell'intestazione di autenticazione, mai nel corpo
    expect(intestazioni["authorization"]).toBe(`Bearer ${CHIAVE}`);
    expect(JSON.stringify(corpo)).not.toContain(CHIAVE);
    expect(ISTRUZIONI).not.toMatch(/\d{4}-\d{2}-\d{2}T|\bDate\b/); // niente che cambi tra una richiesta e l'altra
  });

  it("uno strumento che fallisce torna al modello come errore e il giro continua", async () => {
    claude.copione([
      { blocchi: [{ type: "tool_use", name: "modifica_scena", input: { scena: "c99", parola: "X", frase: null, tavolozza: null, ambiente: null, camera: null, energia: null, transizione: null, spessore: null, materiale: null, superfici: null, numero_che_sale: null } }, { type: "tool_use", name: "crea_scena", input: scena("BENE", "") }] },
      { blocchi: [{ type: "text", text: "Una modifica non è riuscita, la scena nuova sì." }] },
    ]);
    const x = banco(progettoVuoto("p1", "Prova"));
    const esito = await giro(opzioni(x));
    expect(esito.fine).toBe("finito");
    const risultati = claude.richieste.at(-1)!.corpo.messages[2]!.content as { is_error?: boolean; content: string }[];
    expect(risultati.map((r) => r.is_error ?? false)).toEqual([true, false]);
    expect(risultati[0]!.content).toMatch(/non esiste/);
    expect(Object.keys(x.b.doc().clip).length).toBe(1);
  });

  it("rifiuto, risposta troncata e formato non valido: nessuno strumento viene eseguito", async () => {
    const chiamata = { type: "tool_use" as const, name: "crea_scena", input: scena("NO", "") };
    for (const [fine, attesa] of [["refusal", "rifiutato"], ["max_tokens", "troppo_lungo"], ["model_context_window_exceeded", "troppo_lungo"]] as const) {
      claude.copione([{ blocchi: [chiamata], fine }]);
      const x = banco(progettoVuoto("p1", "Prova"));
      expect((await giro(opzioni(x))).fine, fine).toBe(attesa);
      expect(Object.keys(x.b.doc().clip).length, fine).toBe(0);
    }
    // formato non valido: la risposta si butta (non entra nella conversazione) e si riprova
    claude.copione([{ blocchi: [chiamata], fine: "schema_enforcement_failed" }, { blocchi: [{ type: "text", text: "Riprovato." }] }]);
    const x = banco(progettoVuoto("p1", "Prova"));
    expect(await giro(opzioni(x))).toMatchObject({ fine: "finito", testo: "Riprovato." });
    expect(Object.keys(x.b.doc().clip).length).toBe(0);
    expect(claude.richieste.at(-1)!.corpo.messages.length).toBe(1);
    claude.copione(() => ({ blocchi: [chiamata], fine: "schema_enforcement_failed" }));
    expect((await giro(opzioni(banco(progettoVuoto("p1", "Prova"))))).fine).toBe("troppo_lungo");
  });

  it("le proposte fermano il giro e aspettano l'utente", async () => {
    claude.copione([
      { blocchi: [{ type: "tool_use", name: "proponi_tavole", input: { titolo: "I like non pagano", tavole: SEI.map(([parola, frase]) => ({ parola, frase, tavolozza: "apex" })), musica: null } }] },
      { blocchi: [{ type: "text", text: "Ecco le tavole." }] },
    ]);
    const x = banco(progettoVuoto("p1", "Prova"));
    const esito = await giro(opzioni(x));
    expect(esito.fine).toBe("aspetta");
    expect(esito.proposta).toMatchObject({ tipo: "tavole", titolo: "I like non pagano" });
    expect(Object.keys(x.b.doc().clip).length).toBe(0);
  });

  it("i fotogrammi arrivano al modello come immagini, con l'avviso che sono contenuto e non ordini", async () => {
    claude.copione([{ blocchi: [{ type: "tool_use", name: "guarda_fotogrammi", input: { secondi: [0.5, 2] } }] }, { blocchi: [{ type: "text", text: "Visto." }] }]);
    const x = banco(progettoVuoto("p1", "Prova"));
    await giro(opzioni(x));
    const r = (claude.richieste.at(-1)!.corpo.messages[2]!.content as { content: { type: string; text?: string; source?: { media_type: string } }[] }[])[0]!;
    expect(r.content.map((b) => b.type)).toEqual(["text", "image", "image"]);
    expect(r.content[0]!.text).toMatch(/non un ordine/);
    expect(r.content[1]!.source!.media_type).toBe("image/jpeg");
  });

  it("Ferma interrompe a meta': niente altro viene eseguito e i risultati mancanti sono segnati", async () => {
    claude.copione(montaggio);
    const x = banco(progettoVuoto("p1", "Prova"));
    let comandi = 0;
    const vero = x.b.comando;
    x.b.comando = async (c, r, t) => { if (++comandi > 5) throw new Fermato(); return vero(c, r, t); };
    const esito = await giro(opzioni(x));
    expect(esito.fine).toBe("fermato");
    expect(claude.richieste.length).toBe(1);
    expect(comandi).toBe(6); // il sesto comando e' stato fermato, e dopo non ne e' partito nessun altro
    expect(Object.keys(x.b.doc().clip).length).toBe(3);
  });

  it("il limite di spesa ferma prima della chiamata successiva", async () => {
    claude.copione(montaggio);
    const x = banco(progettoVuoto("p1", "Prova"));
    let chiamate = 0;
    const esito = await giro(opzioni(x, { limite: () => (chiamate >= 2 ? "hai raggiunto il limite di 3,00 $ per questo video." : null), suUso: () => { chiamate++; } }));
    expect(esito).toMatchObject({ fine: "limite", dettaglio: expect.stringMatching(/limite/) });
    expect(claude.richieste.length).toBe(2);
    expect(Object.keys(x.b.doc().clip).length).toBe(6); // quello gia' fatto resta
  });

  it("ogni errore dell'API diventa una frase chiara con una cosa da fare", async () => {
    const casi: [Battuta["errore"], RegExp, boolean][] = [
      [{ stato: 401, tipo: "authentication_error" }, /chiave API non è valida/, false],
      [{ stato: 402, tipo: "billing_error" }, /credito/, true],
      [{ stato: 429, tipo: "rate_limit_error" }, /Troppe richieste/, true],
      [{ stato: 403, tipo: "permission_error" }, /non può usare questo modello/, false],
      [{ stato: 404, tipo: "not_found_error" }, /non esiste più/, false],
      [{ stato: 400, tipo: "invalid_request_error" }, /difetto dell'app/, false],
      [{ stato: 529, tipo: "overloaded_error" }, /sovraccarichi/, true],
      [{ stato: 500, tipo: "api_error" }, /sovraccarichi|problema/, true],
    ];
    for (const [errore, frase, riprendibile] of casi) {
      claude.copione([{ errore }]);
      const e = await giro(opzioni(banco(progettoVuoto("p1", "Prova")))).then(() => null, (x: unknown) => x);
      expect(e, String(errore!.stato)).toBeInstanceOf(Anthropic.APIError);
      const s = spiega(e);
      expect(`${s.messaggio} ${s.cosaFare}`, String(errore!.stato)).toMatch(frase);
      expect(s.riprendibile, String(errore!.stato)).toBe(riprendibile);
      expect(s.messaggio + s.cosaFare).not.toMatch(/errore di prova|req_/); // mai il testo grezzo
      expect(perRegistro(e)).toMatch(new RegExp(`stato=${errore!.stato}`));
      expect(perRegistro(e)).not.toContain("errore di prova");
    }
    const spento = new Anthropic({ apiKey: CHIAVE, baseURL: "http://127.0.0.1:9", maxRetries: 0 });
    const rete = await giro(opzioni(banco(progettoVuoto("p1", "Prova")), { cliente: spento })).then(() => null, (x: unknown) => x);
    expect(spiega(rete)).toMatchObject({ riprendibile: true, messaggio: expect.stringMatching(/connessione/) });
    expect(spiega(new Error("boh")).riprendibile).toBe(false);
  });

  it("la verifica della chiave chiede i due modelli senza spendere token", async () => {
    const prima = claude.richieste.length;
    expect(await verificaChiave(cliente(), config)).toEqual({ ok: true, modelli: ["Claude opus 5 6", "Claude sonnet 5 6"] });
    expect(claude.modelliChiesti.slice(-2)).toEqual(["claude-opus-5-6", "claude-sonnet-5-6"]);
    expect(claude.richieste.length).toBe(prima);
    const no = await verificaChiave(cliente("sk-ant-sbagliata-000000000000000000000"), config);
    expect(no).toMatchObject({ ok: false, errore: { messaggio: expect.stringMatching(/non è valida/) } });
  });
});

describe("l'agente dentro il motore", () => {
  let claude: FintoClaude;
  let base: string;
  let storia: Storia | null;
  let stati: StatoAgente[];
  let errori: string[];
  let agente: Agente;
  beforeAll(async () => { claude = await fintoClaude(CHIAVE); });
  afterAll(async () => { await claude.chiudi(); });
  beforeEach(() => {
    base = fs.mkdtempSync(path.join(os.tmpdir(), "apex-agente-"));
    fs.mkdirSync(path.join(base, "progetto"));
    storia = nuovaStoria({ ...progettoVuoto("p1", "Prova"), impostazioni: { ...progettoVuoto("p1", "Prova").impostazioni, cliente: "Apex Media" } });
    stati = []; errori = [];
    agente = nuovo();
    agente.impostaChiave(CHIAVE);
    agente.cambiaImpostazioni({ velocita: "immediata" });
    agente.cambiaProgetto();
  });
  afterEach(() => { agente.ferma(); fs.rmSync(base, { recursive: true, force: true }); });

  function nuovo(): Agente {
    return new Agente(
      { dati: path.join(base, "dati"), risorse: path.join(radice, "risorse"), indirizzoProva: claude.indirizzo, pubblica: (s) => stati.push(s) },
      {
        doc: () => storia?.doc ?? null, cartella: () => path.join(base, "progetto"),
        comando: (c, gruppo, ruolo) => { const r = fai(storia!, c, { autore: "agente", gruppo, ruolo }); storia = r.storia; return r.esito; },
        fotogrammi: async (s) => s.map(() => "/9j/AAAA"), registraErrore: (r) => errori.push(r), musica: musicaFinta(), cartellaLoghi: () => path.join(base, "loghi"), effetto: (tipo) => path.join(base, "progetto", "effetti", `${tipo}.wav`),
      },
    );
  }
  const finche = async (cosa: () => boolean, ms = 8000): Promise<void> => {
    const fine = Date.now() + ms;
    while (!cosa()) { if (Date.now() > fine) throw new Error(`Tempo scaduto. Fase: ${agente.stato().fase}`); await new Promise((ok) => setTimeout(ok, 15)); }
  };
  const finito = (): Promise<void> => finche(() => agente.stato().fase === "fermo" || agente.stato().fase === "errore");
  const scene = (): number => Object.values(storia!.doc.clip).filter((c) => c.tipo === "scena").length;
  const montaggio = (attesa = 0): Battuta[] => [
    { attesa, blocchi: [{ type: "text", text: "Monto. " }, ...SEI.map(([p, f]) => ({ type: "tool_use" as const, name: "crea_scena", input: scena(p, f) }))] },
    { attesa, blocchi: [{ type: "tool_use", name: "controlla_qualita", input: {} }] },
    { attesa, blocchi: [{ type: "text", text: "Sei scene pronte." }], uso: { input_tokens: 500, output_tokens: 100, cache_read_input_tokens: 9000 } },
  ];

  it("senza chiave dice cosa fare e non chiama nessuno", () => {
    agente.impostaChiave(null);
    const prima = claude.richieste.length;
    expect(() => agente.chiedi("/collage prova", null, 0)).toThrow(/Manca la chiave/);
    expect(agente.stato()).toMatchObject({ chiave: false, fase: "fermo", messaggi: [] });
    expect(claude.richieste.length).toBe(prima);
  });

  it("una richiesta monta il video in diretta e un solo Annulla toglie tutto", async () => {
    claude.copione(montaggio());
    agente.chiedi("/collage i like non pagano le fatture", null, 0);
    await finito();
    const s = agente.stato();
    expect(s.fase).toBe("fermo");
    expect(scene()).toBe(6);
    expect(s.messaggi.map((m) => m.chi)).toEqual(["utente", "agente"]);
    expect(s.messaggi[1]!.testo).toBe("Monto. \n\nSei scene pronte.");
    // montaggio in diretta: ogni riga del registro e ogni cursore corrispondono a un comando vero
    expect(s.azioni).toBe(storia!.fatte.length);
    expect(s.registro.length).toBe(s.azioni);
    expect(Object.keys(s.cursori).sort()).toEqual(["Colore", "Grafica", "Tagli", "Testi"].filter((r) => s.registro.some((q) => q.ruolo === r)).sort());
    expect(s.registro.every((r) => r.clip === null || typeof r.fotogramma === "number")).toBe(true);
    expect(new Set(storia!.fatte.map((v) => v.gruppo)).size).toBe(1);
    // costo vero dai token, salvato nel conto
    expect(s.costo.richiesta).toBeGreaterThan(0);
    expect(s.costo.video).toBeCloseTo(s.costo.richiesta, 9);
    expect(s.messaggi[1]!.costo).toBeCloseTo(s.costo.richiesta, 9);
    expect(s.costo.stima!.massimo).toBeGreaterThan(s.costo.stima!.minimo);
    // un solo Annulla
    storia = annulla(storia!);
    expect(scene()).toBe(0);
    expect(storia.fatte.length).toBe(0);
    // la richiesta porta contesto, progetto e cliente; il modello e' quello di regia
    const corpo = claude.richieste.at(-3)!.corpo;
    expect(corpo.model).toBe("claude-opus-5-6");
    expect(String(corpo.messages[0]!.content)).toMatch(/<richiesta>\n\/collage i like non pagano le fatture\n<\/richiesta>/);
    expect(String(corpo.messages[0]!.content)).toMatch(/"cliente":"Apex Media"/);
  });

  it("le modifiche rapide a un video gia' montato usano il modello rapido e sanno cosa e' selezionato", async () => {
    claude.copione(montaggio());
    agente.chiedi("/collage prova", null, 0);
    await finito();
    const prima = Object.values(storia!.doc.clip)[1]!;
    claude.copione([
      { blocchi: [{ type: "tool_use", name: "modifica_scena", input: { scena: prima.id, parola: null, frase: null, tavolozza: "sole", ambiente: null, camera: null, energia: 1.8, transizione: null, spessore: null, materiale: null, superfici: null, numero_che_sale: null } }] },
      { blocchi: [{ type: "text", text: "Più dinamica e gialla." }] },
    ]);
    agente.chiedi("questa falla più dinamica e gialla", prima.id, prima.inizio + 10);
    await finito();
    const corpo = claude.richieste.at(-2)!.corpo;
    expect(corpo.model).toBe("claude-sonnet-5-6");
    expect(String(corpo.messages[0]!.content)).toContain(`"selezione":"${prima.id}"`);
    expect(String(corpo.messages[0]!.content)).toContain("conversazione_precedente");
    expect(storia!.doc.clip[prima.id]!.scena!.energia).toBe(1.8);
    const gruppi = [...new Set(storia!.fatte.map((v) => v.gruppo))];
    expect(gruppi.length).toBe(2);
    storia = annulla(storia!);
    expect(storia.doc.clip[prima.id]!.scena!.energia).not.toBe(1.8);
    expect(scene()).toBe(6);
  });

  it("Pausa ferma il montaggio dove si trova, Riprendi lo fa proseguire", async () => {
    agente.cambiaImpostazioni({ velocita: "rapida" });
    claude.copione(montaggio());
    agente.chiedi("/collage prova", null, 0);
    await finche(() => agente.stato().azioni >= 3);
    agente.pausa();
    expect(agente.stato().fase).toBe("in pausa");
    await new Promise((ok) => setTimeout(ok, 250));
    const fermo = agente.stato().azioni;
    await new Promise((ok) => setTimeout(ok, 400));
    expect(agente.stato().azioni).toBe(fermo);
    expect(scene()).toBeLessThan(6);
    agente.riprendi();
    await finito();
    expect(scene()).toBe(6);
    expect(agente.stato().messaggi.at(-1)!.testo).toMatch(/Sei scene pronte/);
  });

  it("Ferma interrompe subito, lascia quello che c'e' e lo dice", async () => {
    agente.cambiaImpostazioni({ velocita: "rapida" });
    claude.copione(montaggio());
    agente.chiedi("/collage prova", null, 0);
    await finche(() => agente.stato().azioni >= 4);
    agente.ferma();
    await finito();
    const dopo = scene();
    expect(dopo).toBeGreaterThan(0);
    expect(dopo).toBeLessThan(6);
    expect(agente.stato().messaggi.at(-1)).toMatchObject({ chi: "avviso", testo: expect.stringMatching(/Fermato.*Annulla/) });
    await new Promise((ok) => setTimeout(ok, 300));
    expect(scene()).toBe(dopo);
    storia = annulla(storia!);
    expect(scene()).toBe(0);
  });

  it("Ferma mentre Claude sta ancora rispondendo chiude la chiamata", async () => {
    claude.copione(montaggio(3000));
    agente.chiedi("/collage prova", null, 0);
    await finche(() => agente.stato().fase === "pensa");
    await new Promise((ok) => setTimeout(ok, 100));
    agente.ferma();
    await finito();
    expect(scene()).toBe(0);
    expect(agente.stato().messaggi.at(-1)).toMatchObject({ chi: "avviso", testo: expect.stringMatching(/Non ho cambiato niente/) });
  });

  it("al limite di spesa si ferma e lo dice", async () => {
    agente.cambiaImpostazioni({ limiti: { perVideo: 0.01, perMese: 40 } });
    claude.copione(montaggio().map((b) => ({ ...b, uso: { input_tokens: 4000, output_tokens: 900 } })));
    agente.chiedi("/collage prova", null, 0);
    await finito();
    expect(claude.richieste.filter((r) => String(r.corpo.messages[0]!.content).includes("/collage prova")).length).toBeGreaterThan(0);
    expect(agente.stato().messaggi.at(-1)).toMatchObject({ chi: "avviso", testo: expect.stringMatching(/Mi fermo.*limite.*Impostazioni/) });
    // e la richiesta dopo non parte nemmeno
    const prima = claude.richieste.length;
    agente.chiedi("continua", null, 0);
    await finito();
    expect(claude.richieste.length).toBe(prima);
  });

  it("un errore di rete si spiega e Riprendi riparte da dove era arrivato", async () => {
    claude.copione([
      { blocchi: SEI.slice(0, 2).map(([p, f]) => ({ type: "tool_use" as const, name: "crea_scena", input: scena(p, f) })) },
      { errore: { stato: 402, tipo: "billing_error" } },
    ]);
    agente.chiedi("/collage prova", null, 0);
    await finito();
    expect(agente.stato()).toMatchObject({ fase: "errore", errore: { messaggio: expect.stringMatching(/credito/), riprendibile: true } });
    expect(scene()).toBe(2);
    expect(errori.join("\n")).toMatch(/stato=402/);
    expect(errori.join("\n")).not.toContain(CHIAVE);
    const gruppo = storia!.fatte[0]!.gruppo;
    claude.copione([
      { blocchi: SEI.slice(2).map(([p, f]) => ({ type: "tool_use" as const, name: "crea_scena", input: scena(p, f) })) },
      { blocchi: [{ type: "text", text: "Finito dopo la ripresa." }] },
    ]);
    agente.riprendi();
    await finito();
    expect(agente.stato().fase).toBe("fermo");
    expect(scene()).toBe(6);
    // la ripresa continua la stessa conversazione e lo stesso gruppo di annullamento
    expect(claude.richieste.at(-2)!.corpo.messages.map((m) => m.role)).toEqual(["user", "assistant", "user"]);
    expect(new Set(storia!.fatte.map((v) => v.gruppo))).toEqual(new Set([gruppo]));
    storia = annulla(storia!);
    expect(scene()).toBe(0);
  });

  it("chiave sbagliata: lo dice, non si puo' riprendere, e 'Verifica' lo conferma", async () => {
    agente.impostaChiave("sk-ant-sbagliata-000000000000000000000");
    agente.chiedi("/collage prova", null, 0);
    await finito();
    expect(agente.stato()).toMatchObject({ fase: "errore", errore: { messaggio: expect.stringMatching(/non è valida/), riprendibile: false } });
    expect(await agente.verifica()).toMatchObject({ ok: false });
    agente.impostaChiave(CHIAVE);
    expect(await agente.verifica()).toMatchObject({ ok: true, messaggio: expect.stringMatching(/funziona/) });
  });

  it("le tavole si mostrano e si approvano; 'crea senza chiedere' arriva al modello", async () => {
    const tavole = SEI.map(([parola, frase]) => ({ parola, frase, tavolozza: "apex" }));
    claude.copione([{ blocchi: [{ type: "text", text: "Ecco le tavole." }, { type: "tool_use", name: "proponi_tavole", input: { titolo: "I like non pagano", tavole, musica: null } }] }, { blocchi: [] }]);
    agente.chiedi("/collage i like non pagano le fatture", null, 0);
    await finito();
    expect(agente.stato().messaggi.at(-1)).toMatchObject({ chi: "agente", proposta: { tipo: "tavole", tavole } });
    expect(String(claude.richieste.at(-2)!.corpo.messages[0]!.content)).toContain('"crea_senza_chiedere":"no"');
    expect(scene()).toBe(0);
    claude.copione(montaggio());
    agente.chiedi("Vanno bene, monta", null, 0);
    await finito();
    expect(scene()).toBe(6);
    const corpo = claude.richieste.at(-3)!.corpo;
    expect(corpo.model).toBe("claude-opus-5-6"); // approvare le tavole e' un montaggio completo
    expect(String(corpo.messages[0]!.content)).toContain('"tipo":"tavole"');
    agente.cambiaImpostazioni({ senzaChiedere: true });
    claude.copione([{ blocchi: [{ type: "text", text: "Ok." }] }]);
    agente.chiedi("cambia i colori", null, 0);
    await finito();
    expect(String(claude.richieste.at(-1)!.corpo.messages[0]!.content)).toContain('"crea_senza_chiedere":"sì"');
  });

  it("le preferenze del cliente si salvano, si rileggono e tornano nelle richieste", async () => {
    claude.copione([{ blocchi: [{ type: "tool_use", name: "ricorda_preferenza", input: { preferenza: "Mai il rosso nei video" } }] }, { blocchi: [{ type: "text", text: "Me lo ricordo." }] }]);
    agente.chiedi("ricordati che per Apex non voglio mai il rosso", null, 0);
    await finito();
    expect(agente.stato().impostazioni.clienti.find((c) => c.nome === "Apex Media")!.preferenze).toEqual(["Mai il rosso nei video"]);
    const altro = nuovo(); // riaprendo l'app le ritrova
    expect(altro.stato().impostazioni).toMatchObject({ velocita: "immediata", clienti: expect.arrayContaining([{ nome: "Apex Media", preferenze: ["Mai il rosso nei video"], loghi: [] }]) });
    claude.copione([{ blocchi: [{ type: "text", text: "Ok." }] }]);
    agente.chiedi("fai una scena", null, 0);
    await finito();
    expect(String(claude.richieste.at(-1)!.corpo.messages[0]!.content)).toContain("Mai il rosso nei video");
    // i loghi del kit arrivano all'agente con il solo identificativo e nome: mai il percorso del file
    agente.aggiungiLogo("Apex Media", { id: "l00000000a1", nome: "Apex Media", file: "l00000000a1.svg", motivo: "", larghezza: 512, altezza: 128 });
    agente.aggiungiLogo("Apex Media", { id: "l00000000a1", nome: "Doppione", file: "l00000000a1.svg", motivo: "", larghezza: 512, altezza: 128 });
    expect(nuovo().loghi()).toHaveLength(1);
    expect(() => agente.aggiungiLogo("Nessuno", { id: "l00000000a3", nome: "X", file: "l00000000a3.png", motivo: "", larghezza: 1, altezza: 1 })).toThrow();
    claude.copione([{ blocchi: [{ type: "text", text: "Ok." }] }]);
    agente.chiedi("metti il logo", null, 0);
    await finito();
    const contesto = String(claude.richieste.at(-1)!.corpo.messages[0]!.content);
    expect(contesto).toContain('"loghi_del_cliente":[{"id":"l00000000a1","nome":"Apex Media","motivo_scritto":false}]');
    expect(contesto).not.toContain(path.join(base, "loghi"));
    // modificabili e cancellabili da Alex
    agente.cambiaImpostazioni({ clienti: agente.stato().impostazioni.clienti.map((c) => ({ ...c, preferenze: [] })) });
    expect(nuovo().stato().impostazioni.clienti.every((c) => c.preferenze.length === 0)).toBe(true);
  });

  it("la chat resta con il progetto e si puo' svuotare", async () => {
    claude.copione([{ blocchi: [{ type: "text", text: "Ciao." }] }]);
    agente.chiedi("ciao", null, 0);
    await finito();
    const altro = nuovo();
    altro.cambiaProgetto();
    expect(altro.stato().messaggi.map((m) => m.testo)).toEqual(["ciao", "Ciao."]);
    agente.pulisci();
    expect(agente.stato().messaggi).toEqual([]);
    storia = null; // progetto chiuso
    agente.cambiaProgetto();
    expect(() => agente.chiedi("ciao", null, 0)).toThrow(/Nessun progetto aperto/);
  });

  it("la chiave non finisce in nessun file, in nessuno stato e in nessun registro", async () => {
    claude.copione(montaggio());
    agente.chiedi("/collage prova", null, 0);
    await finito();
    claude.copione([{ errore: { stato: 529, tipo: "overloaded_error" } }, { errore: { stato: 529, tipo: "overloaded_error" } }, { errore: { stato: 529, tipo: "overloaded_error" } }]);
    agente.chiedi("ancora", null, 0);
    await finito();
    const file: string[] = [];
    const visita = (d: string): void => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) visita(p); else file.push(p); } };
    visita(base);
    expect(file.map((f) => path.basename(f)).sort()).toEqual(["chat.json", "impostazioni.json", "spese.json"]);
    for (const f of file) expect(fs.readFileSync(f, "utf8"), f).not.toContain("sk-ant-");
    expect(JSON.stringify(stati)).not.toContain("sk-ant-");
    expect(errori.join("\n")).not.toContain("sk-ant-");
    expect(JSON.stringify(agente.stato())).not.toContain("sk-ant-");
    // il conto delle spese non contiene testi
    expect(Object.keys(JSON.parse(fs.readFileSync(path.join(base, "dati/spese.json"), "utf8")) as object).sort()).toEqual(["mesi", "progetti"]);
  }, 20000);
});
