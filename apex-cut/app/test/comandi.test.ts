import { describe, expect, it } from "vitest";
import * as fc from "fast-check";
import { esegui, ErroreComando, type Comando } from "../src/core/comandi";
import { annulla, fai, nuovaStoria, ripeti, type Storia } from "../src/core/storia";
import { problemiDelDocumento, progettoVuoto, serializza, type Progetto } from "../src/core/schema";

const TESTO = { contenuto: "CLIENTI", font: "Anton", peso: 400, dimensione: 320, colore: "#111111", allineamento: "centro" as const, maiuscole: true, interlinea: 1, spaziatura: 0 };
const VIDEO = { tipo: "video" as const, nome: "grezzo è pronto.mp4", originale: "/Video/grezzo è pronto.mp4", proxy: null, durata: 900, larghezza: 1080, altezza: 1920, haAudio: true, maschera: "maschere/m1.webm", licenza: null, ritmo: null, logo: false };

/** Progetto di partenza con un video, la persona, un testo, una forma e la voce. */
function base(): Progetto {
  let doc = progettoVuoto("p1", "Prova");
  const fa = (c: Comando) => { doc = esegui(doc, c).doc; };
  fa({ tipo: "aggiungi_media", media: VIDEO });
  fa({ tipo: "aggiungi_clip", traccia: "t8", clip: "video", inizio: 0, durata: 120, sorgente: { media: "m1", da: 30 } });
  fa({ tipo: "aggiungi_clip", traccia: "t6", clip: "persona", inizio: 0, durata: 120, sorgente: { media: "m1", da: 30 } });
  fa({ tipo: "aggiungi_clip", traccia: "t2", clip: "testo", inizio: 10, durata: 50, testo: TESTO });
  fa({ tipo: "aggiungi_clip", traccia: "t4", clip: "forma", inizio: 0, durata: 90, forma: { tipo: "cerchio", larghezza: 900, altezza: 900, colore: "#5B2EFF" } });
  fa({ tipo: "aggiungi_clip", traccia: "t11", clip: "audio", inizio: 0, durata: 120, sorgente: { media: "m1", da: 30 } });
  fa({ tipo: "imposta_chiavi", clip: "c4", proprieta: "scala", chiavi: [{ t: 0, valore: 0.8, curva: "expo.out" }, { t: 20, valore: 1, curva: "expo.out" }, { t: 45, valore: 1.1, curva: "sine.inOut" }] });
  fa({ tipo: "imposta_trascrizione", media: "m1", trascrizione: { modello: "prova", lingua: "it", parole: [{ t: "Ciao,", da: 1000, a: 1400 }, { t: "sono", da: 1450, a: 1700 }, { t: "Alex.", da: 1750, a: 2200 }] } });
  return doc;
}

/** Un esempio valido per OGNI comando, sul progetto di base. */
const ESEMPI: Comando[] = [
  { tipo: "aggiungi_media", media: { ...VIDEO, nome: "b.mp4", maschera: null } },
  { tipo: "aggiorna_media", media: "m1", modifiche: { proxy: "proxy/m1.mp4", licenza: "girato da noi" } },
  { tipo: "aggiungi_clip", traccia: "t1", clip: "testo", inizio: 0, durata: 30, testo: { ...TESTO, contenuto: "perché è così" } },
  { tipo: "rimuovi_clip", clip: "c4" },
  { tipo: "sposta_clip", clip: "c4", inizio: 200 },
  { tipo: "sposta_clip", clip: "c4", inizio: 5, traccia: "t1" },
  { tipo: "ridimensiona_clip", clip: "c2", lato: "inizio", fotogramma: 20 },
  { tipo: "ridimensiona_clip", clip: "c4", lato: "inizio", fotogramma: 25 },
  { tipo: "ridimensiona_clip", clip: "c4", lato: "fine", fotogramma: 40 },
  { tipo: "taglia_clip", clip: "c2", fotogramma: 60 },
  { tipo: "taglia_clip", clip: "c4", fotogramma: 30 },
  { tipo: "duplica_clip", clip: "c4", inizio: 100 },
  { tipo: "imposta_trasformazione", clip: "c3", trasformazione: { x: 40, scala: 0.74 } },
  { tipo: "imposta_testo", clip: "c4", testo: { contenuto: "SUBITO", colore: "#5B2EFF" } },
  { tipo: "imposta_forma", clip: "c5", forma: { colore: "#FFD84D" } },
  { tipo: "imposta_volume", clip: "c6", volume: 0.5 },
  { tipo: "rinomina_clip", clip: "c2", nome: "Apertura" },
  { tipo: "imposta_chiavi", clip: "c3", proprieta: "opacita", chiavi: [{ t: 0, valore: 0, curva: "power2.out" }, { t: 12, valore: 1, curva: "power2.out" }] },
  { tipo: "imposta_chiavi", clip: "c4", proprieta: "scala", chiavi: [] },
  { tipo: "blocca_clip", clip: "c4", bloccata: true },
  { tipo: "imposta_traccia", traccia: "t2", modifiche: { muta: true, nome: "Titoli" } },
  { tipo: "imposta_progetto", modifiche: { nome: "Reel dicembre", durata: 900, sfondo: "#111111" } },
  { tipo: "aggiungi_segnaposto", t: 45, nome: "Pausa" },
  { tipo: "imposta_trascrizione", media: "m1", trascrizione: null },
  { tipo: "correggi_parola", media: "m1", indice: 2, testo: "Alex!" },
  { tipo: "togli_tratto", da: 30, a: 70 },
  { tipo: "apri_spazio", da: 40, durata: 25 },
];

describe("ogni comando: esegui, annulla, ripeti", () => {
  for (const cmd of ESEMPI) {
    it(`${cmd.tipo} ${JSON.stringify(cmd).slice(0, 60)}`, () => {
      const prima = base();
      const copiaPrima = serializza(prima);
      const s0 = nuovaStoria(prima);
      const { storia: s1 } = fai(s0, cmd);
      expect(problemiDelDocumento(s1.doc)).toEqual([]);
      expect(serializza(prima)).toBe(copiaPrima); // il documento ricevuto non viene mai toccato
      const dopo = serializza(s1.doc);
      expect(dopo).not.toBe(copiaPrima);
      const s2 = annulla(s1);
      expect(serializza(s2.doc)).toBe(copiaPrima);
      const s3 = ripeti(s2);
      expect(serializza(s3.doc)).toBe(dopo);
      expect(serializza(annulla(s3).doc)).toBe(copiaPrima);
    });
  }

  it("rimuovi_media e rimuovi_segnaposto", () => {
    let s = nuovaStoria(base());
    const m = fai(s, ESEMPI[0]!); // un secondo file, non usato nella timeline
    const sg = fai(m.storia, { tipo: "aggiungi_segnaposto", t: 10, nome: "A" });
    s = sg.storia;
    const prima = serializza(s.doc);
    const via = fai(s, { tipo: "rimuovi_media", media: m.esito.creati[0]! }).storia;
    const s2 = fai(via, { tipo: "rimuovi_segnaposto", segnaposto: sg.esito.creati[0]! }).storia;
    expect(Object.keys(s2.doc.media)).toEqual(["m1"]);
    expect(s2.doc.segnaposti).toHaveLength(0);
    expect(serializza(annulla(annulla(s2)).doc)).toBe(prima);
    expect(serializza(ripeti(ripeti(annulla(annulla(s2)))).doc)).toBe(serializza(s2.doc));
  });

  it("ogni tipo di comando ha almeno un esempio provato", () => {
    const provati = new Set([...ESEMPI.map((c) => c.tipo), "rimuovi_media", "rimuovi_segnaposto"]);
    const tutti = ["aggiungi_media", "aggiorna_media", "rimuovi_media", "aggiungi_clip", "rimuovi_clip", "sposta_clip", "ridimensiona_clip", "taglia_clip", "duplica_clip", "imposta_trasformazione", "imposta_testo", "imposta_forma", "imposta_volume", "rinomina_clip", "imposta_chiavi", "blocca_clip", "imposta_traccia", "imposta_progetto", "aggiungi_segnaposto", "rimuovi_segnaposto"];
    for (const t of tutti) expect(provati.has(t as Comando["tipo"]), t).toBe(true);
  });
});

describe("regole", () => {
  const rifiuta = (doc: Progetto, cmd: unknown, autore: "utente" | "agente" = "utente") => {
    const prima = serializza(doc);
    expect(() => esegui(doc, cmd, autore)).toThrow(ErroreComando);
    expect(serializza(doc)).toBe(prima);
  };

  it("il taglio divide la clip senza perdere fotogrammi della sorgente", () => {
    const { doc, creati } = esegui(base(), { tipo: "taglia_clip", clip: "c2", fotogramma: 50 });
    const a = doc.clip.c2!, b = doc.clip[creati[0]!]!;
    expect([a.inizio, a.durata, a.sorgente!.da]).toEqual([0, 50, 30]);
    expect([b.inizio, b.durata, b.sorgente!.da]).toEqual([50, 70, 80]);
  });

  it("il taglio distribuisce i fotogrammi chiave", () => {
    const { doc, creati } = esegui(base(), { tipo: "taglia_clip", clip: "c4", fotogramma: 30 }); // c4 parte da 10
    expect(doc.clip.c4!.chiavi.scala!.map((k) => k.t)).toEqual([0, 20]);
    expect(doc.clip[creati[0]!]!.chiavi.scala!.map((k) => k.t)).toEqual([0, 25]);
  });

  it("rifiuta i comandi sbagliati senza cambiare nulla", () => {
    const doc = base();
    rifiuta(doc, { tipo: "comando_inventato" });
    rifiuta(doc, { tipo: "sposta_clip", clip: "c2", inizio: -5 });
    rifiuta(doc, { tipo: "sposta_clip", clip: "c2", inizio: 1.5 });
    rifiuta(doc, { tipo: "sposta_clip", clip: "non-esiste", inizio: 0 });
    rifiuta(doc, { tipo: "taglia_clip", clip: "c2", fotogramma: 0 });
    rifiuta(doc, { tipo: "taglia_clip", clip: "c2", fotogramma: 120 });
    rifiuta(doc, { tipo: "ridimensiona_clip", clip: "c2", lato: "fine", fotogramma: 2000 }); // oltre la fine del file
    rifiuta(doc, { tipo: "ridimensiona_clip", clip: "c2", lato: "inizio", fotogramma: 120 });
    rifiuta(doc, { tipo: "aggiungi_clip", traccia: "t8", clip: "video", inizio: 100, durata: 50, sorgente: { media: "m1", da: 0 } }); // sovrapposta
    rifiuta(doc, { tipo: "aggiungi_clip", traccia: "t8", clip: "testo", inizio: 300, durata: 50 }); // testo senza testo
    rifiuta(doc, { tipo: "aggiungi_clip", traccia: "t11", clip: "video", inizio: 300, durata: 50, sorgente: { media: "m1", da: 0 } }); // video su traccia audio
    rifiuta(doc, { tipo: "sposta_clip", clip: "c4", inizio: 0, traccia: "t12" }); // testo su traccia audio
    rifiuta(doc, { tipo: "rimuovi_media", media: "m1" }); // usato
    rifiuta(doc, { tipo: "imposta_testo", clip: "c2", testo: { contenuto: "x" } });
    rifiuta(doc, { tipo: "imposta_chiavi", clip: "c4", proprieta: "scala", chiavi: [{ t: 999, valore: 1, curva: "none" }] });
  });

  it("le tracce bloccate fermano tutti, le clip bloccate fermano solo l'agente", () => {
    let doc = esegui(base(), { tipo: "blocca_clip", clip: "c4", bloccata: true }).doc;
    rifiuta(doc, { tipo: "sposta_clip", clip: "c4", inizio: 200 }, "agente");
    rifiuta(doc, { tipo: "rimuovi_clip", clip: "c4" }, "agente");
    rifiuta(doc, { tipo: "blocca_clip", clip: "c4", bloccata: false }, "agente");
    rifiuta(doc, { tipo: "imposta_traccia", traccia: "t2", modifiche: { bloccata: true } }, "agente");
    expect(esegui(doc, { tipo: "sposta_clip", clip: "c4", inizio: 200 }, "utente").doc.clip.c4!.inizio).toBe(200);
    doc = esegui(doc, { tipo: "imposta_traccia", traccia: "t2", modifiche: { bloccata: true } }).doc;
    rifiuta(doc, { tipo: "sposta_clip", clip: "c4", inizio: 200 });
    rifiuta(doc, { tipo: "aggiungi_clip", traccia: "t2", clip: "testo", inizio: 300, durata: 10, testo: TESTO });
  });

  it("un gruppo si annulla tutto insieme e la storia registra chi ha fatto cosa", () => {
    const s0 = nuovaStoria(base());
    const prima = serializza(s0.doc);
    let s: Storia = s0;
    s = fai(s, { tipo: "imposta_testo", clip: "c4", testo: { contenuto: "A" } }, { autore: "agente", gruppo: "richiesta-1", ruolo: "Testi" }).storia;
    s = fai(s, { tipo: "sposta_clip", clip: "c4", inizio: 60 }, { autore: "agente", gruppo: "richiesta-1", ruolo: "Tagli" }).storia;
    s = fai(s, { tipo: "imposta_trasformazione", clip: "c3", trasformazione: { scala: 1.2 } }, { autore: "agente", gruppo: "richiesta-1", ruolo: "Camera" }).storia;
    expect(s.fatte.map((v) => [v.autore, v.ruolo])).toEqual([["agente", "Testi"], ["agente", "Tagli"], ["agente", "Camera"]]);
    const dopo = serializza(s.doc);
    const giu = annulla(s);
    expect(serializza(giu.doc)).toBe(prima);
    expect(giu.fatte).toHaveLength(0);
    expect(serializza(ripeti(giu).doc)).toBe(dopo);
    // un comando nuovo dopo un annulla svuota il "ripeti"
    expect(fai(giu, { tipo: "aggiungi_segnaposto", t: 1, nome: "x" }).storia.annullate).toHaveLength(0);
  });

  it("un comando fallito non entra nella storia", () => {
    const s = nuovaStoria(base());
    expect(() => fai(s, { tipo: "rimuovi_clip", clip: "boh" })).toThrow(ErroreComando);
    expect(s.fatte).toHaveLength(0);
  });
});

describe("migliaia di sequenze casuali", () => {
  const idClip = fc.constantFrom("c2", "c3", "c4", "c5", "c6", "c8", "c9", "c10", "c12", "c15", "c20");
  const idTraccia = fc.constantFrom("t1", "t2", "t3", "t4", "t6", "t7", "t8", "t10", "t11", "t12");
  const f = fc.integer({ min: 0, max: 400 });
  const comandoCasuale: fc.Arbitrary<unknown> = fc.oneof(
    fc.record({ tipo: fc.constant("sposta_clip"), clip: idClip, inizio: f }),
    fc.record({ tipo: fc.constant("sposta_clip"), clip: idClip, inizio: f, traccia: idTraccia }),
    fc.record({ tipo: fc.constant("ridimensiona_clip"), clip: idClip, lato: fc.constantFrom("inizio", "fine"), fotogramma: f }),
    fc.record({ tipo: fc.constant("taglia_clip"), clip: idClip, fotogramma: f }),
    fc.record({ tipo: fc.constant("duplica_clip"), clip: idClip, inizio: f }),
    fc.record({ tipo: fc.constant("rimuovi_clip"), clip: idClip }),
    fc.record({ tipo: fc.constant("aggiungi_clip"), traccia: idTraccia, clip: fc.constantFrom("video", "persona", "audio", "testo", "forma"), inizio: f, durata: fc.integer({ min: 1, max: 200 }), sorgente: fc.constant({ media: "m1", da: 0 }) }),
    fc.record({ tipo: fc.constant("aggiungi_clip"), traccia: idTraccia, clip: fc.constant("testo"), inizio: f, durata: fc.integer({ min: 1, max: 200 }), testo: fc.constant(TESTO) }),
    fc.record({ tipo: fc.constant("imposta_trasformazione"), clip: idClip, trasformazione: fc.record({ x: fc.integer({ min: -500, max: 500 }), scala: fc.double({ min: 0.1, max: 3, noNaN: true }) }) }),
    fc.record({ tipo: fc.constant("imposta_chiavi"), clip: idClip, proprieta: fc.constantFrom("x", "scala", "opacita"), chiavi: fc.array(fc.record({ t: fc.integer({ min: 0, max: 150 }), valore: fc.double({ min: 0, max: 1, noNaN: true }), curva: fc.constant("expo.out") }), { maxLength: 4 }) }),
    fc.record({ tipo: fc.constant("imposta_traccia"), traccia: idTraccia, modifiche: fc.record({ bloccata: fc.boolean(), muta: fc.boolean() }) }),
    fc.record({ tipo: fc.constant("blocca_clip"), clip: idClip, bloccata: fc.boolean() }),
    fc.record({ tipo: fc.constant("aggiungi_segnaposto"), t: f, nome: fc.string({ maxLength: 10 }) }),
    fc.record({ tipo: fc.constantFrom("annulla", "ripeti") }),
    fc.record({ tipo: fc.constant("spazzatura"), x: fc.anything() }),
  );

  it("il documento resta sempre valido e annullare tutto riporta all'inizio", () => {
    fc.assert(
      fc.property(fc.array(fc.tuple(comandoCasuale, fc.constantFrom("utente", "agente"), fc.integer({ min: 0, max: 3 })), { maxLength: 60 }), (sequenza: [unknown, string, number][]) => {
        let s = nuovaStoria(base());
        const inizio = serializza(s.doc);
        for (const [cmd, autore, g] of sequenza) {
          const tipo = (cmd as { tipo: string }).tipo;
          if (tipo === "annulla") s = annulla(s);
          else if (tipo === "ripeti") s = ripeti(s);
          else {
            try { s = fai(s, cmd, { autore: autore as "utente" | "agente", gruppo: `g${g}-${s.fatte.length >> 2}` }).storia; }
            catch (e) { if (!(e instanceof ErroreComando)) throw e; }
          }
          const problemi = problemiDelDocumento(s.doc);
          if (problemi.length) throw new Error(problemi.join(" | "));
        }
        while (s.fatte.length) s = annulla(s);
        expect(serializza(s.doc)).toBe(inizio);
        while (s.annullate.length) s = ripeti(s);
        expect(problemiDelDocumento(s.doc)).toEqual([]);
      }),
      { numRuns: 3000 },
    );
  });
});

describe("imposta_progetto", () => {
  it("cambia solo quello che gli dico: una modifica alla durata non tocca l'interruttore degli effetti sonori", () => {
    let doc = esegui(progettoVuoto("p1", "Prova"), { tipo: "imposta_progetto", modifiche: { effettiSonori: true } }).doc;
    doc = esegui(doc, { tipo: "imposta_progetto", modifiche: { durata: 450, nome: "Altro" } }).doc;
    expect(doc.impostazioni).toMatchObject({ effettiSonori: true, durata: 450 });
    expect(doc.nome).toBe("Altro");
  });
});
