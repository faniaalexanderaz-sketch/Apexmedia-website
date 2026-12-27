// Scene collage: documento, comandi, movimenti, transizioni, inquadratura. Tutto senza scheda grafica.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { Vector3 } from "three";
import { compila } from "../src/core/compila";
import { ErroreComando, esegui } from "../src/core/comandi";
import { CAMERE, ENTRATE_ELEMENTO, MOTI, Scena, problemiDelDocumento, progettoVuoto, type ElementoScena, type Progetto } from "../src/core/schema";
import { annulla, fai, nuovaStoria } from "../src/core/storia";
import { MISURA, angoliBlocco, camera, coperture, geometria, postoElemento, proietta, proporzioneImmagine, proporzioniElementi, statoTransizione, zonaSicura } from "../src/scena/disposizione";
import { caso } from "../src/scena/matematica";
import { TAVOLOZZE, scenaPredefinita, tavolozzaDi } from "../src/scena/modelli";
import { battito, entrataElemento, motoElemento, posaCamera } from "../src/scena/moto";
import { RIPOSO, TRANSIZIONI, transizione } from "../src/scena/transizioni";

const FORMATI = [[1080, 1920], [1080, 1350], [1080, 1080], [1920, 1080]] as const;
const elemento = (extra: Partial<ElementoScena> = {}): Omit<ElementoScena, "id"> => ({
  tipo: "solido", media: null, solido: "sfera", testo: null, colore: "#FFD84D", x: 0.5, y: -1, z: 0.9, scala: 0.6, rotazione: 0, entrata: "cade", ritardo: 10, moto: "ruota", ...extra,
});

function conScena(): { doc: Progetto; clip: string; traccia: string } {
  let doc = progettoVuoto("p1", "Prova");
  const traccia = doc.tracce.find((t) => t.tipo === "scene")!.id;
  const esito = esegui(doc, { tipo: "aggiungi_clip", traccia, clip: "scena", inizio: 0, durata: 60, scena: scenaPredefinita(7, "Fatture", "I like non pagano le") });
  doc = esito.doc;
  return { doc, clip: esito.creati[0]!, traccia };
}

describe("scena nel documento", () => {
  it("la scena predefinita e' valida, a colori e sempre uguale con lo stesso seme", () => {
    const a = scenaPredefinita(42, "Clienti", "Servono persone che diventano");
    expect(Scena.safeParse(a).success).toBe(true);
    expect(scenaPredefinita(42, "Clienti", "Servono persone che diventano")).toEqual(a);
    expect(scenaPredefinita(43, "Clienti", "Servono persone che diventano")).not.toEqual(a);
    for (let seme = 0; seme < 200; seme++) {
      const s = scenaPredefinita(seme, "Parola", "frase");
      expect(tavolozzaDi(s.colori)?.id).not.toBe("bianco_nero"); // il bianco e nero solo se lo si chiede
      expect(s.elementi.length).toBeGreaterThanOrEqual(3);
      // gli oggetti di contorno non coprono mai la parola: in nessun formato, con nessuna camera, per tutto il movimento
      for (const [l, a] of [[1080, 1920], [1080, 1350], [1080, 1080], [1920, 1080]] as const) expect(coperture(s, l, a), `seme ${seme} ${s.camera} ${l}x${a}`).toEqual([]);
      for (const e of s.elementi) if (e.z > 0.5) expect(e.entrata, "in primo piano niente caduta davanti alla parola").not.toBe("cade");
    }
  });

  it("scene in fila: mai la stessa transizione due volte, ne' la stessa camera o tavolozza di seguito", () => {
    const prima: Array<{ camera: Scena["camera"]; entrata: string; tavolozza: string; ambiente: Scena["ambiente"] }> = [];
    for (let i = 0; i < 40; i++) {
      const s = scenaPredefinita(1000 + i * 17, "P", "f", prima);
      const ultima = prima[prima.length - 1], penultima = prima[prima.length - 2];
      if (ultima) {
        expect(s.entrata).not.toBe(ultima.entrata);
        expect(s.camera).not.toBe(ultima.camera);
        expect(tavolozzaDi(s.colori)!.id).not.toBe(ultima.tavolozza);
      }
      if (penultima) expect(s.entrata).not.toBe(penultima.entrata);
      expect(s.entrata).not.toBe("taglio");
      prima.push({ camera: s.camera, entrata: s.entrata, ambiente: s.ambiente, tavolozza: tavolozzaDi(s.colori)!.id });
    }
  });

  it("la scena sta solo sulla traccia Scene, e li' non ci sta altro", () => {
    const { doc, traccia } = conScena();
    expect(problemiDelDocumento(doc)).toEqual([]);
    const grafica = doc.tracce.find((t) => t.tipo === "grafica")!.id;
    expect(() => esegui(doc, { tipo: "aggiungi_clip", traccia: grafica, clip: "scena", inizio: 0, durata: 30, scena: scenaPredefinita(1, "A", "b") })).toThrow(ErroreComando);
    expect(() => esegui(doc, { tipo: "aggiungi_clip", traccia, clip: "forma", inizio: 100, durata: 30, forma: { tipo: "cerchio", larghezza: 10, altezza: 10, colore: "#111111" } })).toThrow(ErroreComando);
    expect(() => esegui(doc, { tipo: "aggiungi_clip", traccia, clip: "scena", inizio: 100, durata: 30 })).toThrow(/scena mancante/);
  });

  it("cambio parola, colori e transizione; una transizione che non esiste viene rifiutata", () => {
    const { doc, clip } = conScena();
    const dopo = esegui(doc, { tipo: "imposta_scena", clip, scena: { parola: { testo: "Soldi" }, colori: { parete: "#FF0000" }, entrata: "tuffo", energia: 1.5 } }).doc;
    const s = dopo.clip[clip]!.scena!;
    expect(s.parola).toMatchObject({ testo: "Soldi", materiale: "opaco" }); // il resto della parola non si perde
    expect(s.colori.parete).toBe("#FF0000");
    expect(s.colori.parola).toBe(doc.clip[clip]!.scena!.colori.parola);
    expect(s.entrata).toBe("tuffo");
    expect(() => esegui(doc, { tipo: "imposta_scena", clip, scena: { entrata: "non_esiste" } })).toThrow(ErroreComando);
    expect(() => esegui(doc, { tipo: "imposta_scena", clip, scena: { energia: 9 } })).toThrow(ErroreComando);
  });

  it("elementi: aggiungo, cambio, tolgo; un ritaglio vuole un'immagine vera; un annulla rimette tutto", () => {
    const { doc, clip } = conScena();
    let storia = nuovaStoria(doc);
    const quanti = doc.clip[clip]!.scena!.elementi.length;
    const esito = fai(storia, { tipo: "aggiungi_elemento_scena", clip, elemento: elemento({ tipo: "etichetta", solido: null, testo: "+38% contatti" }) }, { gruppo: "g1" });
    storia = esito.storia;
    const eid = esito.esito.creati[0]!;
    storia = fai(storia, { tipo: "imposta_elemento_scena", clip, elemento: eid, modifiche: { x: -0.4, moto: "pulsa" } }, { gruppo: "g1" }).storia;
    expect(storia.doc.clip[clip]!.scena!.elementi.find((e) => e.id === eid)).toMatchObject({ x: -0.4, moto: "pulsa", testo: "+38% contatti" });
    expect(new Set(storia.doc.clip[clip]!.scena!.elementi.map((e) => e.id)).size).toBe(quanti + 1);
    storia = annulla(storia)!;
    expect(storia.doc.clip[clip]!.scena!.elementi.length).toBe(quanti); // un solo annulla per tutto il gruppo
    expect(() => esegui(doc, { tipo: "aggiungi_elemento_scena", clip, elemento: elemento({ tipo: "ritaglio", solido: null, media: "m99" }) })).toThrow(/immagine che non esiste/);
    expect(() => esegui(doc, { tipo: "aggiungi_elemento_scena", clip, elemento: elemento({ tipo: "etichetta", solido: null, testo: null }) })).toThrow(/vuota/);
    expect(() => esegui(doc, { tipo: "rimuovi_elemento_scena", clip, elemento: "e999" })).toThrow(ErroreComando);
    const tolto = esegui(doc, { tipo: "rimuovi_elemento_scena", clip, elemento: doc.clip[clip]!.scena!.elementi[0]!.id }).doc;
    expect(tolto.clip[clip]!.scena!.elementi.length).toBe(quanti - 1);
  });

  it("un'immagine usata come ritaglio non si puo' togliere dalla libreria; l'agente non tocca una scena bloccata", () => {
    let { doc, clip } = conScena();
    doc = esegui(doc, { tipo: "aggiungi_media", media: { tipo: "immagine", nome: "prodotto.png", originale: "/x/prodotto.png", proxy: null, durata: 0, larghezza: 600, altezza: 800, haAudio: false, maschera: null, licenza: null } }).doc;
    const mid = Object.keys(doc.media)[0]!;
    doc = esegui(doc, { tipo: "aggiungi_elemento_scena", clip, elemento: elemento({ tipo: "ritaglio", solido: null, media: mid }) }).doc;
    expect(() => esegui(doc, { tipo: "rimuovi_media", media: mid })).toThrow(/usato nella timeline/);
    doc = esegui(doc, { tipo: "blocca_clip", clip, bloccata: true }).doc;
    expect(() => esegui(doc, { tipo: "imposta_scena", clip, scena: { frase: "x" } }, "agente")).toThrow(ErroreComando);
  });
});

describe("movimenti", () => {
  it("il caso con seme e' ripetibile", () => {
    const a = caso(5), b = caso(5), c = caso(6);
    const sa = [a(), a(), a()], sb = [b(), b(), b()];
    expect(sa).toEqual(sb);
    expect([c(), c(), c()]).not.toEqual(sa);
    for (const v of sa) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(1); }
  });

  it("la camera non sta mai ferma: ogni decimo di scena la posa cambia", () => {
    for (const tipo of CAMERE) for (const seme of [1, 2, 99]) {
      for (let i = 0; i < 10; i++) {
        const a = posaCamera(tipo, i / 10, seme, 1), b = posaCamera(tipo, (i + 1) / 10, seme, 1);
        const mossa = Math.abs(a.azimut - b.azimut) * 10 + Math.abs(a.elevazione - b.elevazione) * 10 + Math.abs(a.distanza - b.distanza) * 10 + Math.abs(a.dx - b.dx) + Math.abs(a.dy - b.dy);
        expect(mossa, `${tipo} fermo tra ${i} e ${i + 1}`).toBeGreaterThan(0.03);
      }
      expect(posaCamera(tipo, 0.37, seme, 1)).toEqual(posaCamera(tipo, 0.37, seme, 1));
    }
  });

  it("a ogni secondo c'e' un colpo, che parte forte e si spegne", () => {
    expect(battito(0, 30)).toBe(0); // la prima immagine e' pulita
    expect(battito(29, 30)).toBe(0);
    expect(battito(30, 30)).toBe(1);
    expect(battito(34, 30)).toBeGreaterThan(0);
    expect(battito(34, 30)).toBeLessThan(battito(31, 30));
    expect(battito(45, 30)).toBe(0);
    expect(battito(60, 30)).toBe(1);
  });

  it("ogni entrata parte fuori posto e finisce esattamente al suo posto", () => {
    for (const tipo of ENTRATE_ELEMENTO) {
      expect(entrataElemento(tipo, -1, 30, 1).visibile).toBe(false);
      const inizio = entrataElemento(tipo, 0, 30, 1), fine = entrataElemento(tipo, 30, 30, 1);
      expect(inizio.visibile).toBe(true);
      expect(fine).toEqual({ visibile: true, dx: 0, dy: 0, dz: 0, scala: 1, rotY: 0, rotZ: 0 });
      expect(Math.abs(inizio.dx) + Math.abs(inizio.dy) + Math.abs(inizio.dz) + Math.abs(inizio.scala - 1) + Math.abs(inizio.rotY)).toBeGreaterThan(0.2);
    }
    for (const tipo of MOTI) {
      const a = motoElemento(tipo, 0.3, 1), b = motoElemento(tipo, 0.8, 1);
      if (tipo === "fermo") expect(a).toEqual(b); else expect(a).not.toEqual(b);
    }
  });
});

describe("transizioni: una per file, provate tutte in automatico", () => {
  it("ce ne sono almeno 12, con nomi diversi", () => {
    expect(TRANSIZIONI.length).toBeGreaterThanOrEqual(12);
    expect(new Set(TRANSIZIONI.map((t) => t.id)).size).toBe(TRANSIZIONI.length);
    expect(new Set(TRANSIZIONI.map((t) => t.nome)).size).toBe(TRANSIZIONI.length);
    const file = fs.readdirSync(path.resolve(__dirname, "../src/scena/transizioni")).filter((f) => f.endsWith(".ts") && f !== "index.ts" && f !== "tipi.ts");
    expect(TRANSIZIONI.map((t) => `${t.id}.ts`).sort()).toEqual(file.sort()); // il nome del file e' il nome scritto nel documento
  });

  for (const t of TRANSIZIONI) {
    it(`${t.id}: riposo ai bordi, numeri sempre validi, taglio nascosto a meta'`, () => {
      for (const verso of [1, -1] as const) {
        expect(transizione(t.id, -1, verso)).toEqual(RIPOSO);
        expect(transizione(t.id, 1, verso)).toEqual(RIPOSO);
        for (let p = -0.99; p < 1; p += 0.01) {
          const s = transizione(t.id, p, verso);
          for (const v of [s.azimut, s.elevazione, s.distanza, s.rollio, s.rotMondo, s.xMondo, s.yMondo, s.scalaMondo, s.telo.posizione, s.telo.opacita]) expect(Number.isFinite(v)).toBe(true);
          expect(s.distanza).toBeGreaterThan(0.05);
          expect(transizione(t.id, p, verso)).toEqual(s); // stessa domanda, stessa risposta
        }
        if (t.id === "taglio") continue;
        // subito prima e subito dopo il cambio: o il telo copre tutto, o il set e' lontano dal riposo
        for (const p of [-0.02, 0.02]) {
          const s = transizione(t.id, p, verso);
          const coperto = (s.telo.tipo === "pieno" && s.telo.opacita > 0.9) || (s.telo.tipo !== "nessuno" && s.telo.tipo !== "pieno" && Math.abs(s.telo.posizione) < 0.05);
          const mosso = Math.abs(s.azimut) > 0.5 || Math.abs(s.elevazione) > 0.4 || Math.abs(s.distanza - 1) > 0.5 || Math.abs(s.rollio) > 0.8 || Math.abs(s.rotMondo) > 1.2 || Math.abs(s.xMondo) > 15 || Math.abs(s.yMondo) > 15;
          expect(coperto || mosso, `${t.id} a p=${p}: il taglio si vedrebbe`).toBe(true);
        }
        // appena iniziata e quasi finita e' vicina al riposo: niente scatti all'inizio e alla fine
        for (const p of [-0.97, 0.97]) {
          const s = transizione(t.id, p, verso);
          expect(Math.abs(s.azimut) + Math.abs(s.elevazione) + Math.abs(s.distanza - 1) + Math.abs(s.rollio) + Math.abs(s.rotMondo) + Math.abs(s.xMondo) / 30 + Math.abs(s.yMondo) / 30).toBeLessThan(0.06);
          if (s.telo.tipo !== "nessuno" && s.telo.tipo !== "pieno") expect(Math.abs(s.telo.posizione)).toBeGreaterThan(0.9);
          if (s.telo.tipo === "pieno") expect(s.telo.opacita).toBeLessThan(0.05);
        }
      }
    });
  }

  it("la meta' in entrata vale solo se prima c'e' un'altra scena; la meta' in uscita la decide la scena dopo", () => {
    const s = scenaPredefinita(3, "A", "b");
    s.entrata = "frustata"; s.durataEntrata = 12;
    expect(statoTransizione(s, 60, 2, false, null)).toEqual(RIPOSO); // prima scena del video: prima immagine pulita
    expect(statoTransizione(s, 60, 2, true, null).azimut).not.toBe(0);
    expect(statoTransizione(s, 60, 6, true, null)).toEqual(RIPOSO);
    const dopo = { entrata: "tuffo", durataEntrata: 12, seme: 9, durata: 60 };
    expect(statoTransizione(s, 60, 54, true, dopo)).toEqual(RIPOSO);
    expect(statoTransizione(s, 60, 58, true, dopo).distanza).toBeLessThan(1);
    expect(statoTransizione(s, 60, 58, true, null)).toEqual(RIPOSO);
  });
});

describe("inquadratura", () => {
  it("parola e frase restano fuori dalle zone coperte da TikTok e Instagram, in ogni formato e con ogni camera", () => {
    for (const [W, H] of FORMATI) {
      const g = geometria(W, H), z = zonaSicura(W, H);
      for (const tipo of CAMERE) for (const seme of [1, 2, 3, 4]) for (const energia of [0.5, 1]) {
        const s = { ...scenaPredefinita(seme, "Fatture", "frase"), camera: tipo, energia };
        for (const f of [0, 15, 30, 45, 59.9]) {
          const cam = camera(g, s, 60, f, RIPOSO, 30);
          for (const p of angoliBlocco().map((a) => proietta(cam, a))) {
            const dove = `${W}x${H} ${tipo} seme ${seme} energia ${energia} f ${f}`;
            expect(p.davanti, dove).toBe(true);
            expect(p.x, dove).toBeGreaterThanOrEqual(z.sinistra - 0.005);
            expect(p.x, dove).toBeLessThanOrEqual(1 - (H > W ? 0.06 : z.destra) + 0.005);
            expect(p.y, dove).toBeGreaterThanOrEqual(z.alto - 0.005);
            expect(p.y, dove).toBeLessThanOrEqual((H > W * 1.5 ? 0.62 : 1 - z.basso) + 0.005); // in verticale finisce sopra la colonna dei pulsanti
          }
        }
      }
    }
  });

  it("col movimento al massimo il blocco resta comunque dentro il fotogramma", () => {
    for (const [W, H] of FORMATI) for (const tipo of CAMERE) {
      const g = geometria(W, H);
      const s = { ...scenaPredefinita(5, "Fatture", "frase"), camera: tipo, energia: 2 };
      for (const f of [0, 20, 40, 59.9]) for (const p of angoliBlocco().map((a) => proietta(camera(g, s, 60, f, RIPOSO, 30), a))) {
        expect(p.x).toBeGreaterThan(0); expect(p.x).toBeLessThan(1); expect(p.y).toBeGreaterThan(0); expect(p.y).toBeLessThan(1);
      }
    }
  });

  it("gli elementi si ridispongono col formato: ai quattro estremi restano nella zona libera", () => {
    for (const [W, H] of FORMATI) {
      const g = geometria(W, H), z = zonaSicura(W, H);
      const s = { ...scenaPredefinita(8, "A", "b"), camera: "spinta" as const, energia: 0.3 };
      const cam = camera(g, s, 60, 30, RIPOSO, 30);
      for (const x of [-1, 1]) for (const zeta of [0.1, 0.5, 0.95]) {
        const e = { id: "e", ...elemento({ x, y: 1, z: zeta, scala: 0.6 }) };
        const posto = postoElemento(g, e, 1, 0, 8);
        const centro = proietta(cam, new Vector3(posto.x, posto.y, posto.z));
        expect(centro.x, `${W}x${H} x ${x} z ${zeta}`).toBeGreaterThan(z.sinistra - 0.03);
        expect(centro.x, `${W}x${H} x ${x} z ${zeta}`).toBeLessThan(1 - z.destra + 0.03);
        expect(centro.y).toBeGreaterThan(z.alto - 0.03);
        const basso = postoElemento(g, { ...e, y: -1 }, 1, 0, 8);
        expect(basso.y).toBeCloseTo(basso.altezza / 2, 5); // appoggiato al pavimento
      }
    }
  });

  it("un elemento più largo della zona libera (un logo lungo in primo piano) si rimpicciolisce: i bordi restano dentro", () => {
    for (const [W, H] of FORMATI) {
      const g = geometria(W, H), z = zonaSicura(W, H);
      const s = { ...scenaPredefinita(8, "A", "b"), camera: "spinta" as const, energia: 0 };
      const cam = camera(g, s, 60, 30, RIPOSO, 30);
      for (const x of [-1, 0, 1]) {
        const e = { id: "e", ...elemento({ tipo: "ritaglio", solido: null, moto: "fermo", x, y: -0.7, z: 0.85, scala: 0.9 }) };
        const lungo = proporzioneImmagine(480, 160, true); // un logo 3:1 sul suo cartellino
        const posto = postoElemento(g, e, lungo, 0, 8);
        expect(posto.larghezza / posto.altezza).toBeCloseTo(lungo, 5); // rimpicciolito, mai deformato
        const sx = proietta(cam, new Vector3(posto.x - posto.larghezza / 2, posto.y, posto.z)).x, dx = proietta(cam, new Vector3(posto.x + posto.larghezza / 2, posto.y, posto.z)).x;
        expect(sx, `${W}x${H} x ${x}`).toBeGreaterThan(z.sinistra - 0.02);
        expect(dx, `${W}x${H} x ${x}`).toBeLessThan(1 - z.destra + 0.02);
        // un elemento stretto non cambia misura
        expect(postoElemento(g, { ...e, scala: 0.3 }, 1, 0, 8).altezza).toBeCloseTo(MISURA.ritaglio * 0.3, 5);
      }
    }
    expect(proporzioneImmagine(480, 160)).toBe(3);
    expect(proporzioneImmagine(480, 160, true)).toBeCloseTo(3.44 / 1.44, 5);
    const sc = scenaPredefinita(8, "A", "b");
    sc.elementi = [{ id: "logo", ...elemento({ media: "m1" }) }, { id: "foto", ...elemento({ media: "m2" }) }, { id: "senza", ...elemento({}) }];
    expect(proporzioniElementi(sc, { m1: { larghezza: 480, altezza: 160, logo: true }, m2: { larghezza: 100, altezza: 200 } })).toEqual({ logo: proporzioneImmagine(480, 160, true), foto: 0.5 });
  });

  it("segnala gli elementi che coprono la parola", () => {
    const s = scenaPredefinita(8, "A", "b");
    s.elementi = [{ id: "sopra", ...elemento({ x: 0, y: -0.2, z: 0.6, scala: 2 }) }, { id: "dietro", ...elemento({ x: 0, y: 0.2, z: 0.05, scala: 2 }) }, { id: "lato", ...elemento({ x: -1, y: -1, z: 0.95, scala: 0.5 }) }];
    expect(coperture(s, 1080, 1920)).toEqual(["sopra"]);
  });
});

describe("pagina del video", () => {
  const op = { modo: "esportazione" as const, vendor: "vendor", font: [], percorso: () => "x" };

  it("senza scene la pagina non carica il motore 3D", () => {
    const html = compila(progettoVuoto("p", "Vuoto"), op);
    expect(html).not.toContain("apex-scena.js");
    expect(html).not.toContain("ac-scene");
  });

  it("con le scene: un solo strato 3D, dati al posto del codice, vicine riconosciute", () => {
    let { doc, clip, traccia } = conScena();
    doc = esegui(doc, { tipo: "aggiungi_clip", traccia, clip: "scena", inizio: 60, durata: 60, scena: { ...scenaPredefinita(9, "Clienti", "x"), entrata: "tuffo" } }).doc;
    doc = esegui(doc, { tipo: "aggiungi_clip", traccia, clip: "scena", inizio: 200, durata: 60, scena: scenaPredefinita(10, "Dopo", "x") }).doc;
    doc = esegui(doc, { tipo: "imposta_scena", clip, scena: { frase: `</script><script>alert(1)</script> & "virgolette"` } }).doc;
    const html = compila(doc, op);
    expect(html.match(/<canvas id="ac-scene"/g)?.length).toBe(1);
    expect(html).toContain(`<script src="vendor/apex-scena.js"></script>`);
    expect(html).not.toContain("alert(1)</script>");
    expect(html.match(/<script/g)?.length).toBe(4); // gsap, motore scene, dati, timeline: il testo non ne apre altri
    const dati = JSON.parse(/<script type="application\/json" id="ac-scene-dati">(.*?)<\/script>/s.exec(html)![1]!);
    expect(dati.scene[0].scena.frase).toBe(`</script><script>alert(1)</script> & "virgolette"`); // il testo arriva intatto, come testo
    expect(dati.scalaPixel).toBe(1);
    expect(dati.scene.map((s: { prima: boolean; dopo: { entrata: string } | null }) => [s.prima, s.dopo?.entrata ?? null])).toEqual([[false, "tuffo"], [true, null], [false, null]]);
    expect(compila(doc, { ...op, modo: "anteprima" })).toContain(`"scalaPixel":0.5`);
    expect(compila(doc, op)).toBe(html); // stesso documento, stessa pagina
  });

  it("una traccia Scene nascosta toglie le scene dal video", () => {
    let { doc, traccia } = conScena();
    doc = esegui(doc, { tipo: "imposta_traccia", traccia, modifiche: { nascosta: true } }).doc;
    expect(compila(doc, op)).not.toContain("ac-scene");
  });

  it("nel codice delle scene non c'e' orologio ne' caso senza seme", () => {
    const cartelle = [path.resolve(__dirname, "../src/scena"), path.resolve(__dirname, "../src/scena/transizioni")];
    for (const dir of cartelle) for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".ts"))) {
      const codice = fs.readFileSync(path.join(dir, f), "utf8").replace(/\/\/.*$/gm, "");
      expect(codice, f).not.toMatch(/Date\.now|performance\.now|Math\.random|new Date\(|requestAnimationFrame|setInterval|setTimeout/);
    }
    expect(TAVOLOZZE.length).toBeGreaterThanOrEqual(8);
  });
});
