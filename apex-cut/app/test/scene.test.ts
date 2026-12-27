// Scene collage: documento, comandi, movimenti, transizioni, inquadratura. Tutto senza scheda grafica.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { Vector3 } from "three";
import { compila } from "../src/core/compila";
import { ErroreComando, esegui } from "../src/core/comandi";
import { CAMERE, ENTRATE_ELEMENTO, MOTI, Scena, problemiDelDocumento, progettoVuoto, type ElementoScena, type Progetto } from "../src/core/schema";
import { annulla, fai, nuovaStoria } from "../src/core/storia";
import { MISURA, angoliBlocco, camera, cameraPerContenuti, coperture, ingombri, tagliati, geometria, postoElemento, proietta, proporzioneImmagine, proporzioniElementi, statoTransizione, zonaSicura } from "../src/scena/disposizione";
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
    expect(TRANSIZIONI.length).toBeGreaterThanOrEqual(23);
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
          for (const v of [s.azimut, s.elevazione, s.distanza, s.rollio, s.rotMondo, s.xMondo, s.yMondo, s.scalaMondo, s.telo.posizione, s.telo.opacita, s.filtro.forza]) expect(Number.isFinite(v)).toBe(true);
          expect(s.distanza).toBeGreaterThan(0.05);
          expect(transizione(t.id, p, verso)).toEqual(s); // stessa domanda, stessa risposta
        }
        if (t.id === "taglio") continue;
        // subito prima e subito dopo il cambio: o il telo copre tutto, o il set e' lontano dal riposo
        for (const p of [-0.02, 0.02]) {
          const s = transizione(t.id, p, verso);
          const coperto = (s.telo.tipo === "pieno" && s.telo.opacita > 0.9) || (s.telo.tipo !== "nessuno" && s.telo.tipo !== "pieno" && Math.abs(s.telo.posizione) < 0.05);
          const mosso = Math.abs(s.azimut) > 0.5 || Math.abs(s.elevazione) > 0.4 || Math.abs(s.distanza - 1) > 0.5 || Math.abs(s.rollio) > 0.8 || Math.abs(s.rotMondo) > 1.2 || Math.abs(s.xMondo) > 15 || Math.abs(s.yMondo) > 15;
          const filtrato = s.filtro.tipo !== "nessuno" && s.filtro.forza > 0.9; // le digitali: sul taglio l'immagine e' tutta trattata
          expect(coperto || mosso || filtrato, `${t.id} a p=${p}: il taglio si vedrebbe`).toBe(true);
        }
        // appena iniziata e quasi finita e' vicina al riposo: niente scatti all'inizio e alla fine
        for (const p of [-0.97, 0.97]) {
          const s = transizione(t.id, p, verso);
          expect(Math.abs(s.azimut) + Math.abs(s.elevazione) + Math.abs(s.distanza - 1) + Math.abs(s.rollio) + Math.abs(s.rotMondo) + Math.abs(s.xMondo) / 30 + Math.abs(s.yMondo) / 30).toBeLessThan(0.06);
          if (s.telo.tipo !== "nessuno" && s.telo.tipo !== "pieno") expect(Math.abs(s.telo.posizione)).toBeGreaterThan(0.9);
          if (s.telo.tipo === "pieno") expect(s.telo.opacita).toBeLessThan(0.05);
          expect(s.filtro.forza).toBeLessThan(0.05);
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

describe("numeri, grafici, telefono, buio e superfici", () => {
  it("il documento accetta i nuovi elementi solo se sono completi", () => {
    const { doc, clip } = conScena();
    const ok = (e: Partial<ElementoScena>) => esegui(doc, { tipo: "aggiungi_elemento_scena", clip, elemento: elemento({ solido: null, ...e }) }).doc;
    const numero = { da: 0, a: 38, decimali: 0, prefisso: "+", suffisso: "%" };
    const valori = [{ etichetta: "Prima", valore: 2 }, { etichetta: "Dopo", valore: 9 }];
    expect(problemiDelDocumento(ok({ tipo: "contatore", numero }))).toEqual([]);
    expect(problemiDelDocumento(ok({ tipo: "barre", valori }))).toEqual([]);
    expect(problemiDelDocumento(ok({ tipo: "telefono" }))).toEqual([]);
    expect(() => ok({ tipo: "contatore" })).toThrow(/non ha un numero/);
    expect(() => ok({ tipo: "barre" })).toThrow(/non ha valori/);
    expect(() => ok({ tipo: "telefono", media: "m404" })).toThrow(/immagine che non esiste/);
    // una voce sola, sette voci, un valore negativo: non sono un grafico
    expect(() => ok({ tipo: "barre", valori: valori.slice(0, 1) })).toThrow();
    expect(() => ok({ tipo: "barre", valori: Array.from({ length: 7 }, (_, i) => ({ etichetta: `v${i}`, valore: i })) })).toThrow();
    expect(() => ok({ tipo: "barre", valori: [{ etichetta: "a", valore: -1 }, { etichetta: "b", valore: 1 }] })).toThrow();
  });

  it("cambiare una cosa della scena non riporta le altre al valore di partenza", () => {
    const { doc, clip } = conScena();
    let d = esegui(doc, { tipo: "imposta_scena", clip, scena: { ambiente: "buio", trama: "griglia", parola: { conta: true } } }).doc;
    expect(d.clip[clip]!.scena).toMatchObject({ ambiente: "buio", trama: "griglia", parola: { conta: true, testo: "Fatture" } });
    d = esegui(d, { tipo: "imposta_scena", clip, scena: { energia: 1.4 } }).doc;
    d = esegui(d, { tipo: "imposta_scena", clip, scena: { parola: { spessore: 0.2 } } }).doc;
    expect(d.clip[clip]!.scena).toMatchObject({ ambiente: "buio", trama: "griglia", energia: 1.4, parola: { conta: true, spessore: 0.2 } });
    expect(problemiDelDocumento(d)).toEqual([]);
  });

  it("le scene salvate prima di questi pezzi si aprono ancora: superfici lisce, nessun numero che sale", () => {
    const vecchia = JSON.parse(JSON.stringify(scenaPredefinita(5, "Vecchia", "di prima"))) as Record<string, unknown>;
    delete vecchia["trama"];
    delete (vecchia["parola"] as Record<string, unknown>)["conta"];
    const letta = Scena.parse(vecchia);
    expect([letta.trama, letta.parola.conta]).toEqual(["liscia", false]);
  });

  it("vestire una scena cambia il vestito e il contorno, e lascia stare parole e contenuti", () => {
    const { doc, clip } = conScena();
    let d = esegui(doc, { tipo: "aggiungi_elemento_scena", clip, elemento: elemento({ tipo: "etichetta", solido: null, testo: "da 300 €", colore: "#FFFFFF" }) }).doc;
    const etichetta = d.clip[clip]!.scena!.elementi.find((e) => e.tipo === "etichetta")!;
    const aspetto = { ambiente: "buio", trama: "carta", colori: TAVOLOZZE.find((t) => t.id === "buio")!.colori, camera: "spinta", energia: 0.5, entrata: "lampo", durataEntrata: 18, spessore: 0.4, materiale: "opaco", conta: false } as const;
    d = esegui(d, { tipo: "vesti_scena", clip, aspetto, contorno: [elemento({ solido: "anello", colore: "#FFFFFF" })], tinte: [{ elemento: etichetta.id, colore: "#F6F5F1" }] }).doc;
    const s = d.clip[clip]!.scena!;
    expect(s).toMatchObject({ ambiente: "buio", trama: "carta", camera: "spinta", entrata: "lampo", frase: "I like non pagano le", parola: { testo: "Fatture", spessore: 0.4 } });
    expect(s.elementi.map((e) => [e.tipo, e.solido ?? e.testo, e.colore])).toEqual([["etichetta", "da 300 €", "#F6F5F1"], ["solido", "anello", "#FFFFFF"]]);
    expect(problemiDelDocumento(d)).toEqual([]);
    // nel contorno entrano solo oggetti con una forma: un'immagine o un numero non passano di qui
    expect(() => esegui(d, { tipo: "vesti_scena", clip, aspetto, contorno: [elemento({ tipo: "etichetta", solido: null, testo: "x" })], tinte: [] })).toThrow(/solo di oggetti/);
  });

  it("le tavolozze degli stili e il buio non vengono mai proposti da soli", () => {
    for (let seme = 0; seme < 300; seme++) {
      const s = scenaPredefinita(seme, "Parola", "frase");
      expect(s.ambiente).not.toBe("buio");
      expect(TAVOLOZZE.find((t) => t.id === tavolozzaDi(s.colori)?.id)?.aMano).toBeFalsy();
      expect([s.trama, s.parola.conta]).toEqual(["liscia", false]);
    }
  });

  it("un grafico alto in primo piano copre la parola e si sa; in fondo e di lato no", () => {
    const sc = scenaPredefinita(8, "Dati", "tre mesi");
    const valori = [{ etichetta: "Prima", valore: 2 }, { etichetta: "Dopo", valore: 9 }];
    sc.elementi = [{ id: "g", ...elemento({ tipo: "barre", solido: null, valori, x: 0, y: 0.1, z: 1, scala: 2.5 }) }];
    expect(coperture(sc, 1080, 1920)).toEqual(["g"]);
    sc.elementi = [{ id: "g", ...elemento({ tipo: "barre", solido: null, valori, x: 0.9, y: 1, z: 0.05, scala: 0.6 }) }];
    for (const [l, a] of FORMATI) expect(coperture(sc, l, a), `${l}x${a}`).toEqual([]);
    // un grafico largo non esce mai dai bordi: si rimpicciolisce
    const sei = Array.from({ length: 6 }, (_, i) => ({ etichetta: `m${i}`, valore: i + 1 }));
    for (const [l, a] of FORMATI) {
      const g = geometria(l, a);
      const p = postoElemento(g, { id: "g", ...elemento({ tipo: "barre", solido: null, valori: sei, x: 1, y: -1, z: 1, scala: 2.5 }) }, 1.6, 0, 8);
      const cam = camera(g, sc, 100, 50, RIPOSO, 30);
      const dx = proietta(cam, new Vector3(p.x + p.larghezza / 2, p.y, p.z));
      expect(dx.x, `${l}x${a}`).toBeLessThanOrEqual(1.02);
    }
  });
});

describe("contenuti dentro l'inquadratura", () => {
  it("un grafico in primo piano attaccato al bordo, con la camera che si avvicina, esce: si sa; piu' piccolo e al centro no", () => {
    const sc = { ...scenaPredefinita(2, "+38%", "richieste in tre mesi"), camera: "spinta" as const };
    const valori = [{ etichetta: "Gen", valore: 12 }, { etichetta: "Feb", valore: 19 }, { etichetta: "Mar", valore: 31 }, { etichetta: "Apr", valore: 46 }];
    sc.elementi = [{ id: "g", ...elemento({ tipo: "barre", solido: null, valori, x: 0.9, y: -1, z: 0.9, scala: 0.9 }) }];
    expect(tagliati(sc, 1080, 1920)).toEqual(["g"]);
    sc.elementi = [{ id: "g", ...elemento({ tipo: "barre", solido: null, valori, x: 0.55, y: -1, z: 0.8, scala: 0.6 }) }];
    expect(tagliati(sc, 1080, 1920)).toEqual([]);
    // gli oggetti di contorno possono uscire: non sono contenuti
    sc.elementi = [{ id: "o", ...elemento({ x: 1, y: -1, z: 1, scala: 2 }) }];
    expect(tagliati(sc, 1080, 1920)).toEqual([]);
  });
  it("in quadrato e in orizzontale non c'e' posto sotto la parola: un grafico in primo piano sul pavimento resta fuori, contro la parete no", () => {
    const valori = [{ etichetta: "Prima", valore: 2 }, { etichetta: "Dopo", valore: 9 }];
    for (const [l, a] of [[1080, 1080], [1920, 1080]] as const) {
      const sc = { ...scenaPredefinita(2, "+38%", "x"), camera: "spinta" as const };
      sc.elementi = [{ id: "g", ...elemento({ tipo: "barre", solido: null, valori, x: 0.9, y: -1, z: 0.9, scala: 0.9 }) }];
      expect(tagliati(sc, l, a), `${l}x${a}`).toEqual(["g"]);
      sc.elementi = [{ id: "g", ...elemento({ tipo: "barre", solido: null, valori, x: 0.8, y: 0.2, z: 0.1, scala: 0.7 }) }];
      expect(tagliati(sc, l, a), `${l}x${a} parete`).toEqual([]);
    }
  });
  it("in verticale etichette e numeri contro la parete restano dentro con tutte le camere; se escono, si sa", () => {
    const fuori: string[] = [];
    for (const cam of CAMERE) for (const [l, a] of FORMATI) for (const x of [-0.7, 0, 0.7]) {
      const sc = { ...scenaPredefinita(11, "Prezzi", "chiari"), camera: cam };
      sc.elementi = [
        { id: "e", ...elemento({ tipo: "etichetta", solido: null, testo: "da 300 €", x, y: 0.6, z: 0.1, scala: 0.8 }) },
        { id: "n", ...elemento({ tipo: "contatore", solido: null, numero: { da: 0, a: 1200, decimali: 0, prefisso: "", suffisso: " €" }, x, y: 0.3, z: 0.1, scala: 0.8 }) },
      ];
      const t = tagliati(sc, l, a);
      if (a > l) expect(t, `${cam} ${l}x${a} x=${x}`).toEqual([]);
      else if (t.length) fuori.push(`${cam} ${l}x${a} x=${x}`);
    }
    // nei formati larghi la camera che gira puo' portare fuori chi sta di lato: il controllo lo dice, non lo nasconde
    for (const f of fuori) expect(f).toMatch(/1080x1080|1920x1080/);
  });
});

describe("il contorno fa posto ai contenuti", () => {
  it("un oggetto davanti a un grafico va tolto; uno dietro, o lontano, resta", () => {
    const sc = { ...scenaPredefinita(2, "+38%", "x"), camera: "spinta" as const };
    const valori = [{ etichetta: "Prima", valore: 2 }, { etichetta: "Dopo", valore: 9 }];
    const grafico = { id: "g", ...elemento({ tipo: "barre", solido: null, valori, x: 0.4, y: -1, z: 0.8, scala: 0.6 }) };
    sc.elementi = [grafico, { id: "davanti", ...elemento({ x: 0.4, y: -1, z: 0.95, scala: 1 }) }, { id: "dietro", ...elemento({ x: 0.4, y: -1, z: 0.6, scala: 1 }) }, { id: "lontano", ...elemento({ x: -0.9, y: 1, z: 0.1, scala: 1 }) }];
    expect(ingombri(sc, 1080, 1920)).toEqual(["davanti"]);
    // senza contenuti, o senza contorno, non c'e' niente da togliere
    sc.elementi = sc.elementi.filter((e) => e.id !== "g");
    expect(ingombri(sc, 1080, 1920)).toEqual([]);
    sc.elementi = [grafico];
    expect(ingombri(sc, 1080, 1920)).toEqual([]);
  });
});

describe("la camera fa posto ai contenuti", () => {
  const telefono = { id: "t", ...elemento({ tipo: "telefono", solido: null, x: 0.5, y: -1, z: 0.8, scala: 0.45 }) };
  it("con la camera che gira un telefono in primo piano esce dai bordi: si passa a una che resta davanti", () => {
    const sc = { ...scenaPredefinita(2, "+38%", "richieste in tre mesi"), camera: "orbita" as const, elementi: [telefono] };
    expect(tagliati(sc, 1080, 1920)).toEqual(["t"]);
    const altra = cameraPerContenuti(sc, 1080, 1920);
    expect(altra).not.toBeNull();
    expect(["spinta", "carrello", "dondolo"]).toContain(altra);
    expect(tagliati({ ...sc, camera: altra! }, 1080, 1920)).toEqual([]);
  });
  it("se niente esce la camera non si tocca; tra le preferite si prende la prima che va bene", () => {
    const sc = { ...scenaPredefinita(2, "+38%", "richieste in tre mesi"), camera: "spinta" as const, elementi: [telefono] };
    expect(cameraPerContenuti(sc, 1080, 1920)).toBeNull();
    const gira = { ...sc, camera: "orbita" as const };
    expect(cameraPerContenuti(gira, 1080, 1920, {}, ["orbita", "gru", "dondolo"])).toBe("gru");
    expect(cameraPerContenuti(gira, 1080, 1920, {}, ["orbita"])).toBe("spinta");
    // senza contenuti non c'e' niente da proteggere
    expect(cameraPerContenuti({ ...gira, elementi: [{ id: "o", ...elemento({ x: 1, y: -1, z: 1, scala: 2 }) }] }, 1080, 1920)).toBeNull();
  });
  it("il posto predefinito di telefono e grafico in verticale non copre parola e frase e non esce, con le camere che restano davanti", () => {
    const grafico = { id: "g", ...elemento({ tipo: "barre", solido: null, valori: [{ etichetta: "Prima", valore: 2 }, { etichetta: "Dopo", valore: 9 }], x: -0.5, y: -1, z: 0.8, scala: 0.5 }) };
    for (const cam of ["spinta", "carrello", "dondolo"] as const) for (const frase of ["x", "una frase lunga su due righe intere"]) {
      const sc = { ...scenaPredefinita(2, "+38%", frase), camera: cam, elementi: [telefono, grafico] };
      expect(coperture(sc, 1080, 1920), `${cam} copre`).toEqual([]);
      expect(tagliati(sc, 1080, 1920), `${cam} esce`).toEqual([]);
    }
  });
});
