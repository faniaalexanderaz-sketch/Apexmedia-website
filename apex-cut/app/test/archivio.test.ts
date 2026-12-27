import { afterEach, beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { apri, creaCartelle, elencoVersioni, ErroreArchivio, FILE_PROGETTO, salva, salvaVersione, scriviAtomico, spazioOccupato, svuotaCache, VERSIONI_DA_TENERE } from "../src/motore/archivio";
import { esegui } from "../src/core/comandi";
import { progettoVuoto, serializza } from "../src/core/schema";

let dir = "";
beforeEach(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), "apex cut è prova ")); creaCartelle(dir); });
afterEach(() => { fs.rmSync(dir, { recursive: true, force: true }); });

const doc0 = () => progettoVuoto("p1", "Caffè dell'Angolo");
const conSegnaposto = (n: number) => esegui(doc0(), { tipo: "aggiungi_segnaposto", t: n, nome: `S${n}` }).doc;

describe("archivio: salvataggio e recupero", () => {
  it("salva e riapre identico, anche con spazi e accenti nel percorso", () => {
    const doc = conSegnaposto(12);
    salva(dir, doc);
    const a = apri(dir);
    expect(a.recuperato).toBe(false);
    expect(serializza(a.doc)).toBe(serializza(doc));
  });

  it("la scrittura atomica non lascia file temporanei e non rovina il file se fallisce", () => {
    const file = path.join(dir, "x.json");
    scriviAtomico(file, "uno");
    expect(() => scriviAtomico(path.join(dir, "non-esiste", "x.json"), "due")).toThrow(ErroreArchivio);
    expect(fs.readFileSync(file, "utf8")).toBe("uno");
    expect(fs.readdirSync(dir).filter((n) => n.includes(".tmp-"))).toEqual([]);
  });

  it("file principale troncato (chiusura improvvisa): riparte dall'ultima versione valida", () => {
    salvaVersione(dir, conSegnaposto(1), "000001");
    const buono = conSegnaposto(2);
    salvaVersione(dir, buono, "000002");
    fs.writeFileSync(path.join(dir, FILE_PROGETTO), serializza(conSegnaposto(3), 1).slice(0, 80)); // scritto a meta'
    fs.writeFileSync(path.join(dir, `${FILE_PROGETTO}.tmp-999`), "resto");
    const a = apri(dir);
    expect(a.recuperato).toBe(true);
    expect(a.messaggio).toMatch(/ultima versione/);
    expect(serializza(a.doc)).toBe(serializza(buono));
    const nomi = fs.readdirSync(dir);
    expect(nomi.some((n) => n.startsWith("progetto.rovinato-"))).toBe(true); // messo da parte, non cancellato
    expect(nomi.some((n) => n.includes(".tmp-"))).toBe(false);
    expect(apri(dir).recuperato).toBe(false); // ora e' di nuovo a posto
  });

  it("file valido come JSON ma incoerente: non viene accettato", () => {
    salvaVersione(dir, conSegnaposto(5), "000001");
    const rotto = JSON.parse(serializza(conSegnaposto(6)));
    rotto.clip.c9 = { id: "c9", traccia: "non-esiste" };
    fs.writeFileSync(path.join(dir, FILE_PROGETTO), JSON.stringify(rotto));
    expect(apri(dir).recuperato).toBe(true);
  });

  it("niente da recuperare: errore chiaro, file lasciato dov'era", () => {
    fs.writeFileSync(path.join(dir, FILE_PROGETTO), "{ rotto");
    let errore: unknown;
    try { apri(dir); } catch (e) { errore = e; }
    expect(errore).toBeInstanceOf(ErroreArchivio);
    expect((errore as ErroreArchivio).cosaFare).toMatch(/Copia dettagli errore/);
    expect(fs.readFileSync(path.join(dir, FILE_PROGETTO), "utf8")).toBe("{ rotto");
  });

  it("progetto salvato da una versione piu' nuova: non lo tocca", () => {
    const futuro = JSON.stringify({ ...JSON.parse(serializza(doc0())), versione: 99 });
    fs.writeFileSync(path.join(dir, FILE_PROGETTO), futuro);
    expect(() => apri(dir)).toThrow(/versione più recente/);
    expect(fs.readFileSync(path.join(dir, FILE_PROGETTO), "utf8")).toBe(futuro);
  });

  it("cartella spostata: lo dice", () => {
    expect(() => apri(path.join(dir, "sparita"))).toThrow(/non esiste più/);
  });

  it("tiene solo le ultime versioni", () => {
    for (let i = 1; i <= VERSIONI_DA_TENERE + 5; i++) salvaVersione(dir, conSegnaposto(i), String(i).padStart(6, "0"));
    const v = elencoVersioni(dir);
    expect(v).toHaveLength(VERSIONI_DA_TENERE);
    expect(v[0]!.nome).toBe(String(VERSIONI_DA_TENERE + 5).padStart(6, "0"));
  });

  it("svuotare la cache toglie solo proxy e cache", () => {
    fs.writeFileSync(path.join(dir, "proxy", "a.mp4"), Buffer.alloc(5000));
    fs.writeFileSync(path.join(dir, "cache", "b.bin"), Buffer.alloc(3000));
    fs.writeFileSync(path.join(dir, "esportazioni", "video.mp4"), Buffer.alloc(700));
    salva(dir, doc0());
    salvaVersione(dir, doc0(), "000001");
    const prima = spazioOccupato(dir);
    expect(svuotaCache(dir)).toBe(8000);
    expect(spazioOccupato(dir)).toBe(prima - 8000);
    expect(fs.existsSync(path.join(dir, "esportazioni", "video.mp4"))).toBe(true);
    expect(elencoVersioni(dir)).toHaveLength(1);
    expect(apri(dir).recuperato).toBe(false);
  });
});
