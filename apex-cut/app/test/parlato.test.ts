// Il parlato: pause, esitazioni, ripetizioni, false partenze, e i tagli che chiudono il buco senza spezzare le parole.
import { describe, expect, it } from "vitest";
import { compila } from "../src/core/compila";
import { MARGINE, frasi, nuda, pezziDi, presente, proposte, rifinisci, rimetti, sulVideo, trattiSulVideo, trattoDelleParole, unisci } from "../src/core/parlato";
import { esegui, ErroreComando, type Comando } from "../src/core/comandi";
import { annulla, fai, nuovaStoria } from "../src/core/storia";
import { problemiDelDocumento, progettoVuoto, serializza, type Parola, type Progetto } from "../src/core/schema";

/** Parole dette una dopo l'altra: testo e, se serve, la pausa prima (ms). Ogni parola dura 300 ms. */
function detto(frase: string, pause: Record<number, number> = {}, inizio = 500): Parola[] {
  let t = inizio;
  return frase.split(" ").map((p, i) => { t += pause[i] ?? 60; const da = t; t += 300; return { t: p, da, a: t, p: 0.9 }; });
}

describe("parole e frasi", () => {
  it("confronta le parole senza maiuscole né punteggiatura, accenti compresi", () => {
    expect(nuda("Perché,")).toBe("perché");
    expect(nuda("«Apex»")).toBe("apex");
    expect(nuda("l'idea.")).toBe("l'idea");
    expect(nuda("...")).toBe("");
  });

  it("le pause finite dentro una parola tornano fuori grazie ai silenzi misurati", () => {
    // whisper: "Ciao" 0→1200 (ma dopo 400 c'e' silenzio fino a 1150), "sono" 1200→1500
    const r = rifinisci([{ t: "Ciao", da: 0, a: 1200 }, { t: "sono", da: 1200, a: 1500 }, { t: "Alex", da: 1500, a: 2600 }], [[400, 1150], [1480, 1900]]);
    expect(r[0]).toMatchObject({ da: 0, a: 400 });
    expect(r[1]).toMatchObject({ da: 1200, a: 1480 });
    expect(r[2]).toMatchObject({ da: 1900, a: 2600 });
    // una parola tutta dentro un silenzio non viene azzerata
    expect(rifinisci([{ t: "eh", da: 500, a: 600 }], [[0, 2000]])[0]).toMatchObject({ da: 500, a: 600 });
    // e non scende mai sotto gli 80 ms
    expect(rifinisci([{ t: "a", da: 0, a: 100 }], [[10, 200]])[0]!.a).toBeGreaterThanOrEqual(80);
  });

  it("le frasi finiscono al punto; senza punteggiatura si spezza alla pausa", () => {
    const p = detto("Ciao a tutti. Oggi parliamo di clienti? Sì.");
    expect(frasi(p)).toEqual([[0, 2], [3, 6], [7, 7]]);
    const lunga = detto(Array.from({ length: 40 }, (_, i) => `p${i}`).join(" "), { 30: 900 });
    expect(frasi(lunga)).toEqual([[0, 29], [30, 39]]);
  });

  it("il taglio di una o più parole sta tra le parole, con un margine, mai dentro", () => {
    const p = detto("uno due tre quattro", { 2: 1000 });
    const [da, a] = trattoDelleParole(p, 1, 1, 10000);
    expect(da).toBeGreaterThanOrEqual(p[0]!.a); // dopo la fine di "uno"
    expect(a).toBeLessThanOrEqual(p[2]!.da); // prima dell'inizio di "tre"
    expect(da - p[0]!.a).toBeLessThanOrEqual(MARGINE);
    expect(p[2]!.da - a).toBe(MARGINE); // pausa lunga dopo: resta il margine
    expect(trattoDelleParole(p, 0, 0, 10000)[0]).toBe(0); // la prima parola: dall'inizio
    expect(trattoDelleParole(p, 3, 3, 10000)[1]).toBe(10000); // l'ultima: fino in fondo
  });
});

describe("cosa si può togliere", () => {
  it("pause: restano corte secondo il ritmo, in testa, in mezzo e in coda; le parole non si toccano", () => {
    const p = detto("uno due tre", { 0: 0, 1: 1500, 2: 300 }, 1000); // 1 s di silenzio in testa, 1,5 s tra uno e due, 0,3 tra due e tre
    const fine = p.at(-1)!.a + 2000;
    for (const [ritmo, resta] of [["naturale", 400], ["serrato", 220], ["molto_serrato", 120]] as const) {
      const pr = proposte(p, ritmo, fine);
      expect(pr.every((x) => x.motivo === "pausa" && x.parole === null), ritmo).toBe(true);
      // nessun taglio entra in una parola
      for (const x of pr) for (const w of p) expect(x.a <= w.da || x.da >= w.a, `${ritmo}: taglio ${x.da}-${x.a} su «${w.t}»`).toBe(true);
      const mezzo = pr.find((x) => x.da >= p[0]!.a && x.a <= p[1]!.da)!;
      expect(1500 - (mezzo.a - mezzo.da), ritmo).toBe(resta);
      expect(pr[0]!.da, ritmo).toBe(0); // la testa parte da zero
      expect(pr.at(-1)!.a, ritmo).toBe(fine); // la coda arriva in fondo
    }
    // 0,3 s tra «due» e «tre»: resta nel naturale e nel serrato, si accorcia solo nel molto serrato
    const tra = (r: "naturale" | "serrato" | "molto_serrato"): boolean => proposte(p, r, fine).some((x) => x.da >= p[1]!.a && x.a <= p[2]!.da);
    expect([tra("naturale"), tra("serrato"), tra("molto_serrato")]).toEqual([false, false, true]);
  });

  it("esitazioni: «ehm» sempre, «cioè» solo nei ritmi serrati", () => {
    const p = detto("Allora ehm oggi cioè parliamo di funnel.");
    const fine = p.at(-1)!.a;
    expect(proposte(p, "naturale", fine).filter((x) => x.motivo === "esitazione").map((x) => x.testo)).toEqual(["ehm"]);
    expect(proposte(p, "serrato", fine).filter((x) => x.motivo === "esitazione").map((x) => x.testo)).toEqual(["ehm", "cioè"]);
  });

  it("ripetizioni: «che che» e «oggi ti oggi ti» perdono la prima volta; «molto molto» e «no, no» restano", () => {
    const p = detto("Penso che che oggi ti oggi ti spiego una cosa molto molto bella. No, no.");
    const pr = proposte(p, "naturale", p.at(-1)!.a).filter((x) => x.motivo === "ripetizione");
    expect(pr.map((x) => x.testo)).toEqual(["che", "oggi ti"]);
    expect(pr.map((x) => x.parole)).toEqual([[1, 1], [3, 4]]);
  });

  it("una frase detta due volte: resta l'ultima; se la prima è detta meglio resta quella; l'altra è solo tagliata", () => {
    const p = detto("Ciao a tutti. Oggi ti spiego perché i like non pagano. Oggi ti spiego perché i like non pagano le fatture. Scrivimi.");
    const pr = proposte(p, "naturale", p.at(-1)!.a).filter((x) => x.motivo === "ripetizione");
    expect(pr).toHaveLength(1);
    expect(pr[0]!.testo).toBe("Oggi ti spiego perché i like non pagano.");
    // la seconda detta male (parole incerte e un'esitazione): tolgo quella
    const male = p.map((w, i) => (i >= 11 && i <= 20 ? { ...w, p: 0.4 } : w));
    const pr2 = proposte(male, "naturale", p.at(-1)!.a).filter((x) => x.motivo === "ripetizione");
    expect(pr2[0]!.parole).toEqual([11, 20]);
  });

  it("due riprese scritte un po' diverse (come le sente la trascrizione) sono la stessa frase; due frasi diverse no", () => {
    // la prima ripresa ha «ehm» e due parole storpiate: 8 parole su 10 uguali
    const p = detto("Ehm, oggi ti spiego perché i like non pagano le fatture. Oggi ti stiego perché i like non pagano le fattove. Scrivimi e ti mostro come si fa.", { 11: 1500, 21: 400 });
    const rip = proposte(p, "serrato", 30000).filter((x) => x.motivo === "ripetizione");
    expect(rip).toHaveLength(1);
    expect(rip[0]!.parole).toEqual([0, 10]); // via la prima, con il suo «ehm»
    // stessa lunghezza e stesso attacco, ma dicono altro: restano tutte e due
    const diverse = detto("Oggi ti spiego perché i like non pagano le fatture. Oggi ti mostro come i clienti arrivano dal sito.", { 10: 600 });
    expect(proposte(diverse, "serrato", 30000).filter((x) => x.motivo === "ripetizione")).toEqual([]);
  });

  it("falsa partenza: un inizio lasciato a metà e ripreso subito sparisce", () => {
    const p = detto("Oggi ti. Oggi ti spiego come trovare clienti. Poi vediamo.");
    const pr = proposte(p, "naturale", p.at(-1)!.a);
    expect(pr.filter((x) => x.motivo === "falsa partenza").map((x) => x.testo)).toEqual(["Oggi ti."]);
    expect(pr.filter((x) => x.motivo === "ripetizione")).toHaveLength(0); // non due proposte per la stessa cosa
  });

  it("le proposte non si accavallano e sono in ordine", () => {
    const p = detto("Ehm ciao ciao. Oggi ti. Oggi ti spiego ehm una cosa. Oggi ti spiego una cosa. Fine.", { 3: 1200, 8: 900 });
    const pr = proposte(p, "molto_serrato", p.at(-1)!.a + 1500);
    for (let i = 1; i < pr.length; i++) expect(pr[i]!.da, `${pr[i - 1]!.testo} / ${pr[i]!.testo}`).toBeGreaterThanOrEqual(pr[i - 1]!.a);
    expect(pr.map((x) => x.motivo)).toEqual(["esitazione", "falsa partenza", "ripetizione", "pausa"]);
    expect(unisci([[0, 10], [5, 20], [30, 40], [40, 45]])).toEqual([[0, 20], [30, 45]]);
  });
});

describe("dal testo alla timeline", () => {
  /** Un video parlato di 10 s (300 fotogrammi) con video e audio; la sorgente parte dal fotogramma 30. */
  function parlato(): Progetto {
    let doc = progettoVuoto("p1", "Parlato");
    const fa = (c: Comando): void => { doc = esegui(doc, c).doc; };
    fa({ tipo: "aggiungi_media", media: { tipo: "video", nome: "grezzo.mp4", originale: "/v/grezzo.mp4", proxy: null, durata: 600, larghezza: 1080, altezza: 1920, haAudio: true, maschera: null, licenza: null, ritmo: null, logo: false } });
    const t = (tipo: string): string => doc.tracce.find((x) => x.tipo === tipo)!.id;
    fa({ tipo: "aggiungi_clip", traccia: t("video"), clip: "video", inizio: 0, durata: 300, sorgente: { media: "m1", da: 30 } });
    fa({ tipo: "aggiungi_clip", traccia: t("voce"), clip: "audio", inizio: 0, durata: 300, sorgente: { media: "m1", da: 30 } });
    fa({ tipo: "aggiungi_clip", traccia: t("parola"), clip: "testo", inizio: 60, durata: 120, testo: { contenuto: "CLIENTI", font: "Inter", peso: 800, dimensione: 120, colore: "#FFFFFF", allineamento: "centro", interlinea: 1, spaziatura: 0, maiuscole: true } });
    fa({ tipo: "aggiungi_clip", traccia: t("musica"), clip: "audio", inizio: 0, durata: 300, sorgente: { media: "m1", da: 0 }, abbassa: true });
    fa({ tipo: "imposta_progetto", modifiche: { durata: 300 } });
    fa({ tipo: "aggiungi_segnaposto", t: 200, nome: "qui" });
    return doc;
  }
  const clip = (doc: Progetto, tipo: string): Progetto["clip"][string][] => Object.values(doc.clip).filter((c) => doc.tracce.find((x) => x.id === c.traccia)!.tipo === tipo).sort((a, b) => a.inizio - b.inizio);

  it("togliere un tratto chiude il buco: video e voce in due pezzi, il resto arriva prima, la musica non si spezza", () => {
    const prima = parlato();
    const r = esegui(prima, { tipo: "togli_tratto", da: 90, a: 150 });
    const doc = r.doc;
    expect(problemiDelDocumento(doc)).toEqual([]);
    for (const tipo of ["video", "voce"]) {
      const [a, b] = clip(doc, tipo);
      expect([a!.inizio, a!.durata, a!.sorgente!.da], tipo).toEqual([0, 90, 30]);
      expect([b!.inizio, b!.durata, b!.sorgente!.da], tipo).toEqual([90, 150, 180]); // riparte dal fotogramma 150 del video: 30 + 150
    }
    expect(clip(doc, "parola")[0]).toMatchObject({ inizio: 60, durata: 60 }); // il testo a cavallo si accorcia
    expect(clip(doc, "musica")).toHaveLength(1);
    expect(clip(doc, "musica")[0]).toMatchObject({ inizio: 0, durata: 300 });
    expect(doc.impostazioni.durata).toBe(240);
    expect(doc.segnaposti[0]!.t).toBe(140);
    // un Annulla rimette tutto identico
    const s = fai(nuovaStoria(prima), { tipo: "togli_tratto", da: 90, a: 150 }).storia;
    expect(serializza(annulla(s).doc)).toBe(serializza(prima));
  });

  it("il tratto tolto si rimette: si riapre lo spazio e il pezzo prima si riallunga sulla stessa sorgente", () => {
    let doc = esegui(parlato(), { tipo: "togli_tratto", da: 90, a: 150 }).doc;
    doc = esegui(doc, { tipo: "apri_spazio", da: 90, durata: 60 }).doc;
    for (const tipo of ["video", "voce"]) doc = esegui(doc, { tipo: "ridimensiona_clip", clip: clip(doc, tipo)[0]!.id, lato: "fine", fotogramma: 150 }).doc;
    expect(problemiDelDocumento(doc)).toEqual([]);
    const pezzi = pezziDi(doc, "m1");
    // la sorgente scorre di nuovo senza salti: ogni fotogramma della timeline suona il suo fotogramma di prima
    for (const f of [0, 89, 90, 149, 150, 299]) expect(sulVideo(pezzi, ((f + 30) / 30) * 1000, 30)).toBe(f);
    expect(doc.impostazioni.durata).toBe(300);
    expect(doc.segnaposti[0]!.t).toBe(200);
  });

  it("«Rimetti»: il pezzo tagliato torna intero, in mezzo, in testa e in coda, e ogni parola si risente", () => {
    const intero = parlato();
    const parole: Parola[] = [{ t: "uno", da: 1100, a: 1500 }, { t: "due", da: 4000, a: 4500 }, { t: "tre", da: 9000, a: 9600 }];
    const applica = (doc: Progetto, cmd: Comando[]): Progetto => cmd.reduce((d, c) => esegui(d, c).doc, doc);
    // in mezzo
    let doc = esegui(intero, { tipo: "togli_tratto", da: 80, a: 110 }).doc; // toglie «due» (sorgente 110-140)
    expect(presente(pezziDi(doc, "m1"), parole[1]!, 30)).toBe(false);
    expect(rimetti(doc, "m1", 1200)).toBeNull(); // «uno» si sente gia'
    doc = applica(doc, rimetti(doc, "m1", 4200)!);
    expect(problemiDelDocumento(doc)).toEqual([]);
    expect(pezziDi(doc, "m1").reduce((s, p) => s + p.durata, 0)).toBe(300);
    expect(doc.impostazioni.durata).toBe(300);
    for (const f of [0, 79, 80, 109, 110, 299]) expect(sulVideo(pezziDi(doc, "m1"), ((f + 30) / 30) * 1000, 30)).toBe(f);
    // in testa: il video ora parte da «due»
    doc = esegui(intero, { tipo: "togli_tratto", da: 0, a: 60 }).doc;
    expect(presente(pezziDi(doc, "m1"), parole[0]!, 30)).toBe(false);
    doc = applica(doc, rimetti(doc, "m1", 1200)!);
    expect(problemiDelDocumento(doc)).toEqual([]);
    // la clip partiva gia' dal fotogramma 30 del file: tornano anche quei 30 (tutto quello che c'e' prima nel file)
    expect(clip(doc, "video")[0]).toMatchObject({ inizio: 0, durata: 330 });
    expect(clip(doc, "video")[0]!.sorgente!.da).toBe(0);
    expect(clip(doc, "voce")[0]).toMatchObject({ inizio: 0, durata: 330 });
    expect(presente(pezziDi(doc, "m1"), parole[0]!, 30)).toBe(true);
    // in coda
    doc = esegui(intero, { tipo: "togli_tratto", da: 200, a: 300 }).doc;
    expect(presente(pezziDi(doc, "m1"), parole[2]!, 30)).toBe(false);
    doc = applica(doc, rimetti(doc, "m1", 9100)!);
    expect(problemiDelDocumento(doc)).toEqual([]);
    expect(presente(pezziDi(doc, "m1"), parole[2]!, 30)).toBe(true);
    expect(clip(doc, "video")[0]!.durata).toBe(570); // fino alla fine del file: 600 - 30
    expect(rimetti(doc, "senza", 100)).toBeNull();
  });

  it("ai bordi di un taglio la voce sale e scende in 12 millesimi: niente scatti; un file intero non viene toccato", () => {
    const pagina = (d: Progetto): string => compila(d, { modo: "esportazione", percorso: (m) => `originali/${m.id}.m4a`, vendor: "vendor", font: [] });
    const curve = (d: Progetto): Array<Array<{ t: number; v: number }>> => {
      const voce = clip(d, "voce").map((c) => c.id);
      return [...pagina(d).matchAll(/<audio id="a-([^"]+)"[^>]*?(?:data-automation='([^']+)')?><\/audio>/g)].filter((m) => voce.includes(m[1]!))
        .map((m) => (m[2] ? (JSON.parse(m[2]) as { lanes: Array<{ target: string; points: Array<{ t: number; v: number }> }> }).lanes[0]!.points : []));
    };
    const tagliato = esegui(parlato(), { tipo: "togli_tratto", da: 80, a: 110 }).doc;
    const v = clip(tagliato, "voce")[0]!.volume;
    // primo pezzo: 80 fotogrammi (2,667 s), secondo: 190 (6,333 s); tutti e due hanno un taglio da ogni lato
    expect(curve(tagliato)).toEqual([
      [{ t: 0, v: 0 }, { t: 0.012, v }, { t: 2.655, v }, { t: 2.667, v: 0 }],
      [{ t: 0, v: 0 }, { t: 0.012, v }, { t: 6.321, v }, { t: 6.333, v: 0 }],
    ]);
    // un parlato usato tutto intero, dall'inizio alla fine del file: nessuna curva
    let intero = progettoVuoto("p2", "Intero");
    intero = esegui(intero, { tipo: "aggiungi_media", media: { tipo: "audio", nome: "voce.wav", originale: "/v/voce.wav", proxy: null, durata: 90, larghezza: 0, altezza: 0, haAudio: true, maschera: null, licenza: null, ritmo: null, logo: false } }).doc;
    intero = esegui(intero, { tipo: "aggiungi_clip", traccia: intero.tracce.find((x) => x.tipo === "voce")!.id, clip: "audio", inizio: 0, durata: 90, sorgente: { media: "m1", da: 0 } }).doc;
    expect(curve(intero)).toEqual([[]]);
    // tagliato solo in coda: sale subito, scende alla fine
    const coda = esegui(intero, { tipo: "togli_tratto", da: 60, a: 90 }).doc;
    expect(curve(coda)).toEqual([[{ t: 0, v: 1 }, { t: 1.988, v: 1 }, { t: 2, v: 0 }]]);
  });

  it("clip tutte dentro il tratto spariscono, quelle che iniziano dentro perdono la testa; traccia bloccata: non si taglia", () => {
    let doc = parlato();
    const t = doc.tracce.find((x) => x.tipo === "grafica")!.id;
    doc = esegui(doc, { tipo: "aggiungi_clip", traccia: t, clip: "forma", inizio: 100, durata: 20, forma: { tipo: "cerchio", larghezza: 100, altezza: 100, colore: "#FF0000" } }).doc;
    doc = esegui(doc, { tipo: "aggiungi_clip", traccia: t, clip: "forma", inizio: 130, durata: 60, forma: { tipo: "cerchio", larghezza: 100, altezza: 100, colore: "#00FF00" } }).doc;
    const dopo = esegui(doc, { tipo: "togli_tratto", da: 90, a: 150 }).doc;
    expect(clip(dopo, "grafica").map((c) => [c.inizio, c.durata])).toEqual([[90, 40]]);
    const bloccato = esegui(doc, { tipo: "imposta_traccia", traccia: doc.tracce.find((x) => x.tipo === "video")!.id, modifiche: { bloccata: true } }).doc;
    expect(() => esegui(bloccato, { tipo: "togli_tratto", da: 90, a: 150 })).toThrow(ErroreComando);
    expect(() => esegui(doc, { tipo: "togli_tratto", da: 90, a: 90 })).toThrow(ErroreComando);
  });

  it("parole e timeline: dove si sente una parola, quali sono tagliate, quali tratti togliere", () => {
    let doc = parlato();
    const parole: Parola[] = [{ t: "Ciao", da: 1200, a: 1600 }, { t: "ehm", da: 4100, a: 4700 }, { t: "clienti.", da: 5200, a: 5900 }];
    doc = esegui(doc, { tipo: "imposta_trascrizione", media: "m1", trascrizione: { modello: "prova", lingua: "it", parole } }).doc;
    let pezzi = pezziDi(doc, "m1");
    expect(pezzi).toHaveLength(1); // conta l'audio, non due volte video e audio
    expect(sulVideo(pezzi, 1200, 30)).toBe(6); // 1,2 s di sorgente = fotogramma 36, la clip parte da 30
    expect(sulVideo(pezzi, 500, 30)).toBeNull(); // prima dell'inizio della clip
    // tolgo «ehm» con il suo margine
    const [da, a] = trattoDelleParole(parole, 1, 1, 20000);
    const tratti = trattiSulVideo(pezzi, da, a, 30);
    expect(tratti).toHaveLength(1);
    for (const [x, y] of [...tratti].reverse()) doc = esegui(doc, { tipo: "togli_tratto", da: x, a: y }).doc;
    pezzi = pezziDi(doc, "m1");
    expect(parole.map((p) => presente(pezzi, p, 30))).toEqual([true, false, true]);
    // «clienti» ora arriva prima, e si sente per intero
    expect(sulVideo(pezzi, 5200, 30)).toBeLessThan(126);
    expect(sulVideo(pezzi, 5890, 30)).not.toBeNull();
    // l'agente non corregge le parole; io sì
    expect(() => esegui(doc, { tipo: "correggi_parola", media: "m1", indice: 0, testo: "Salve" }, "agente")).toThrow(/correggo io/);
    expect(esegui(doc, { tipo: "correggi_parola", media: "m1", indice: 0, testo: " Salve " }).doc.media["m1"]!.trascrizione!.parole[0]!.t).toBe("Salve");
    expect(() => esegui(doc, { tipo: "correggi_parola", media: "m1", indice: 9, testo: "x" })).toThrow(ErroreComando);
  });
});
