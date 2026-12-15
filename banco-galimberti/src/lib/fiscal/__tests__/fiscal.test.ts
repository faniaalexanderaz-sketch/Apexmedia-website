import { describe, expect, it } from "vitest";
import { calcolaFattura, calcolaResto, calcolaScontrino, importoSconto, lordoRigaBanco, righeFatturaDaScontrino, ripartisci, tagliSuggeriti } from "../calcoli";
import { arrotonda, euro, leggiEuro, puntoDecimale } from "../importi";
import { assegnaNumero, controllaEmissione, formattaNumero, numeriMancanti, prossimoNumero } from "../numerazione";
import { carattereControlloCf, cifraControlloPiva, validaCap, validaCf, validaCodiceDestinatario, validaIban, validaPiva, validaProvincia } from "../validazioni";
import type { RigaBanco, RigaFattura } from "@/lib/tipi";

let n = 0;
const id = () => `t${++n}`;
const pezzo = (prezzo: number, quantita: number, aliquota: 4 | 10 | 22, extra: Partial<RigaBanco> = {}): RigaBanco => ({ id: id(), descrizione: "x", unita: "pezzo", quantita, prezzo, aliquota, ...extra });
const peso = (prezzoKg: number, grammi: number, aliquota: 4 | 10 | 22, extra: Partial<RigaBanco> = {}): RigaBanco => ({ id: id(), descrizione: "x", unita: "peso", quantita: grammi, prezzo: prezzoKg, aliquota, ...extra });

describe("importi", () => {
  it("arrotonda metà per eccesso, anche con errori di virgola mobile", () => {
    expect(arrotonda(2.5)).toBe(3);
    expect(arrotonda(1.005 * 100)).toBe(101);
    expect(arrotonda(-2.5)).toBe(-3);
    expect(arrotonda(2.4999)).toBe(2);
  });
  it("formatta e legge gli euro", () => {
    expect(euro(123456)).toBe("1.234,56\u00a0€");
    expect(puntoDecimale(-5)).toBe("-0.05");
    expect(leggiEuro("12,5")).toBe(1250);
    expect(leggiEuro("1.234,56")).toBe(123456);
    expect(leggiEuro("7.50")).toBe(750);
    expect(leggiEuro("abc")).toBeNull();
  });
});

describe("righe al banco", () => {
  it("articolo a peso: grammi × prezzo al kg", () => {
    // Prosciutto crudo 3,20 €/etto = 32,00 €/kg, 150 g = 4,80 €
    expect(lordoRigaBanco({ unita: "peso", quantita: 150, prezzo: 3200 })).toBe(480);
    // 137 g a 18,90 €/kg = 2,5893 -> 2,59
    expect(lordoRigaBanco({ unita: "peso", quantita: 137, prezzo: 1890 })).toBe(259);
  });
  it("sconti: percentuale arrotondata, in euro mai oltre la base", () => {
    expect(importoSconto(999, { tipo: "perc", valore: 10 })).toBe(100);
    expect(importoSconto(500, { tipo: "euro", valore: 800 })).toBe(500);
    expect(importoSconto(500, undefined)).toBe(0);
  });
  it("ripartisci torna sempre al centesimo", () => {
    expect(ripartisci(100, [1, 1, 1])).toEqual([34, 33, 33]);
    const q = ripartisci(287, [480, 750, 1190, 280]);
    expect(q.reduce((a, b) => a + b, 0)).toBe(287);
  });
});

describe("scontrino con tre aliquote", () => {
  // Pane 4%, crudo e lasagna 10%, Barbera 22%
  const righe = [
    pezzo(380, 1, 4), // filone 3,80
    peso(3200, 150, 10), // crudo 4,80
    pezzo(750, 2, 10), // lasagna 2 × 7,50 = 15,00
    pezzo(1190, 1, 22), // Barbera 11,90
  ];
  it("totale e scorporo IVA per aliquota al centesimo", () => {
    const c = calcolaScontrino(righe);
    expect(c.totale).toBe(380 + 480 + 1500 + 1190);
    const r = Object.fromEntries(c.riepilogo.map((v) => [v.chiave, v]));
    expect(r["4"]).toMatchObject({ totale: 380, imponibile: 365, imposta: 15 }); // 380/1,04 = 365,38
    expect(r["10"]).toMatchObject({ totale: 1980, imponibile: 1800, imposta: 180 });
    expect(r["22"]).toMatchObject({ totale: 1190, imponibile: 975, imposta: 215 }); // 1190/1,22 = 975,41
    expect(c.riepilogo.reduce((a, v) => a + v.imponibile + v.imposta, 0)).toBe(c.totale);
  });
  it("sconto sul totale ripartito sulle aliquote senza perdere centesimi", () => {
    const c = calcolaScontrino(righe, { tipo: "perc", valore: 10 });
    expect(c.subtotale).toBe(3550);
    expect(c.scontoTotale).toBe(355);
    expect(c.totale).toBe(3195);
    expect(c.righe.reduce((a, r) => a + r.netto, 0)).toBe(3195);
    expect(c.riepilogo.reduce((a, v) => a + v.totale, 0)).toBe(3195);
  });
  it("sconto di riga prima di quello sul totale", () => {
    const c = calcolaScontrino([pezzo(1190, 1, 22, { sconto: { tipo: "euro", valore: 190 } })], { tipo: "euro", valore: 100 });
    expect(c.totale).toBe(900);
  });
});

describe("pagamento e resto", () => {
  it("contanti: resto giusto", () => {
    expect(calcolaResto(2340, 0, 0, 5000)).toEqual({ ok: true, resto: 2660, contantiDovuti: 2340 });
  });
  it("contanti insufficienti: dice quanto manca", () => {
    expect(calcolaResto(2340, 0, 0, 2000)).toMatchObject({ ok: false, manca: 340 });
  });
  it("misto carta + contanti", () => {
    expect(calcolaResto(5590, 3000, 0, 3000)).toEqual({ ok: true, resto: 410, contantiDovuti: 2590 });
  });
  it("buono pasto: niente resto sul buono", () => {
    expect(calcolaResto(700, 0, 800, 0).ok).toBe(false);
    expect(calcolaResto(1530, 0, 800, 1000)).toEqual({ ok: true, resto: 270, contantiDovuti: 730 });
  });
  it("tagli suggeriti sopra il dovuto", () => {
    expect(tagliSuggeriti(2340)).toEqual([2500, 3000, 5000]);
    expect(tagliSuggeriti(780)).toEqual([1000, 2000, 5000]);
  });
});

describe("fattura", () => {
  const r = (prezzo: number, quantita: number, aliquota: 0 | 4 | 10 | 22, extra: Partial<RigaFattura> = {}): RigaFattura => ({ id: id(), descrizione: "x", quantita, unitaMisura: "pz", prezzo, aliquota, ...extra });
  it("righe arrotondate e imposta per aliquota", () => {
    const f = calcolaFattura([r(1650, 40000, 22), r(682, 12000, 10, { scontoPerc: 5 }), r(1083, 350, 10)]);
    // 40 coperti × 16,50 = 660,00; 12 × 6,82 = 81,84 -5% = 77,75 (4,092 -> 4,09); 0,350 × 10,83 = 3,79
    expect(f.righe.map((x) => x.totale)).toEqual([66000, 7775, 379]);
    const v = Object.fromEntries(f.riepilogo.map((x) => [x.chiave, x]));
    expect(v["22"].imposta).toBe(14520);
    expect(v["10"]).toMatchObject({ imponibile: 8154, imposta: 815 });
    expect(f.totale).toBe(66000 + 14520 + 8154 + 815);
    expect(f.bollo).toBe(0);
  });
  it("bollo da 2 € sopra 77,47 € senza IVA", () => {
    expect(calcolaFattura([r(7747, 1000, 0, { natura: "N4" })]).bollo).toBe(0);
    const f = calcolaFattura([r(7748, 1000, 0, { natura: "N4" }), r(1000, 1000, 22)]);
    expect(f.bollo).toBe(200);
    expect(f.totale).toBe(7748 + 1000 + 220 + 200);
  });
  it("imposta fissata accettata solo entro 1 centesimo", () => {
    expect(calcolaFattura([r(909, 1000, 10)], { "10": 92 }).riepilogo[0].imposta).toBe(92);
    expect(calcolaFattura([r(909, 1000, 10)], { "10": 95 }).riepilogo[0].imposta).toBe(91);
  });
});

describe("trasforma scontrino in fattura", () => {
  it("la fattura torna al centesimo con lo scontrino, aliquota per aliquota", () => {
    for (let k = 0; k < 200; k++) {
      const righe: RigaBanco[] = [
        peso(2000 + ((k * 37) % 3000), 80 + ((k * 13) % 400), 10),
        pezzo(250 + ((k * 7) % 900), 1 + (k % 3), 4),
        pezzo(990 + ((k * 11) % 2000), 1 + (k % 2), 22),
        peso(1800 + ((k * 3) % 900), 120 + k, 10, { sconto: { tipo: "perc", valore: k % 15 } }),
      ];
      const sconto = k % 4 === 0 ? { tipo: "euro" as const, valore: 150 } : undefined;
      const sc = calcolaScontrino(righe, sconto);
      const tr = righeFatturaDaScontrino(righe, sconto, id);
      const f = calcolaFattura(tr.righe, tr.impostaFissata);
      expect(f.totale).toBe(sc.totale);
      for (const v of sc.riepilogo) {
        const w = f.riepilogo.find((x) => x.chiave === v.chiave)!;
        expect(w.imponibile).toBe(v.imponibile);
        expect(w.imposta).toBe(v.imposta);
      }
    }
  });
});

describe("validazioni", () => {
  it("P.IVA: cifra di controllo", () => {
    const base = "0123456789".slice(0, 10);
    const ok = base + cifraControlloPiva(base);
    expect(validaPiva(ok)).toBeNull();
    expect(validaPiva("IT " + ok)).toBeNull();
    const sbagliata = base + ((cifraControlloPiva(base) + 1) % 10);
    expect(validaPiva(sbagliata)).toMatch(/cifra di controllo/);
    expect(validaPiva("1234567890")).toMatch(/11 cifre/);
    expect(validaPiva("1234567890A")).toMatch(/solo cifre/);
  });
  it("Codice Fiscale: 16 caratteri con controllo, oppure numerico", () => {
    expect(carattereControlloCf("RSSMRA85T10A562")).toBe("S");
    expect(validaCf("RSSMRA85T10A562S")).toBeNull();
    expect(validaCf("rssmra85t10a562s")).toBeNull();
    expect(validaCf("RSSMRA85T10A562X")).toMatch(/controllo/);
    expect(validaCf("RSSMRA85T10A56")).toMatch(/16 caratteri/);
    const piva = "0123456789" + cifraControlloPiva("0123456789");
    expect(validaCf(piva)).toBeNull();
  });
  it("codice destinatario o PEC, CAP, provincia, IBAN", () => {
    expect(validaCodiceDestinatario("M5UXCR1")).toBeNull();
    expect(validaCodiceDestinatario("ABC12")).toMatch(/7 caratteri/);
    expect(validaCodiceDestinatario("0000000")).toMatch(/PEC/);
    expect(validaCodiceDestinatario("0000000", "amm@pec.esempio.it")).toBeNull();
    expect(validaCap("15121")).toBeNull();
    expect(validaCap("1512")).not.toBeNull();
    expect(validaProvincia("al")).toBeNull();
    expect(validaProvincia("XX")).toMatch(/non è la sigla/);
    expect(validaIban("IT60X0542811101000000123456")).toBeNull();
    expect(validaIban("IT61X0542811101000000123456")).not.toBeNull();
  });
});

describe("numerazione progressiva", () => {
  const f = (anno: number, numero: number | null, data: string) => ({ anno, numero, data });
  it("riparte da 1 ogni anno e non salta", () => {
    const elenco = [f(2025, 311, "2025-12-30"), f(2026, 1, "2026-01-08"), f(2026, 2, "2026-01-09"), f(2026, null, "2026-01-10")];
    expect(prossimoNumero(elenco, 2026)).toBe(3);
    expect(prossimoNumero(elenco, 2027)).toBe(1);
    expect(numeriMancanti(elenco, 2026)).toEqual([]);
    expect(numeriMancanti([f(2026, 1, "2026-01-01"), f(2026, 3, "2026-01-02")], 2026)).toEqual([2]);
    expect(formattaNumero(2026, 143)).toBe("2026/0143");
  });
  it("una bozza prende il numero solo all'emissione, e non prima dell'ultima data", () => {
    const elenco = [f(2026, 142, "2026-12-10")];
    expect(assegnaNumero(elenco, f(2026, null, "2026-12-15")).numero).toBe(143);
    expect(() => assegnaNumero(elenco, f(2026, null, "2026-12-01"))).toThrow(/data precedente/);
    expect(controllaEmissione(elenco, "2026-12-10")).toBeNull();
    // Il reinvio dopo uno scarto tiene lo stesso numero
    expect(assegnaNumero(elenco, f(2026, 142, "2026-12-10")).numero).toBe(142);
  });
});
