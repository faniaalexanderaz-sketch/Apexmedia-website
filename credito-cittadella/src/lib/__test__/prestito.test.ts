import { describe, expect, it } from "vitest";
import { convienePlatinum, importoDaRata, interessiDeposito, rataMesi, riepilogoPrestito, risparmioUnder35, taegPrestito } from "../prestito";
import { CONFRONTO_CONTO, PLATINUM } from "@data/prodotti";

describe("prestito personale", () => {
  it("rata di 10.000 € al 7,90% in 60 mesi", () => {
    expect(rataMesi(10_000, 7.9, 60)).toBeCloseTo(202.29, 2);
  });
  it("tasso zero: rate uguali", () => {
    expect(rataMesi(3_000, 0, 12)).toBe(250);
  });
  it("importoDaRata è l'inverso di rataMesi", () => {
    const q = rataMesi(18_500, 6.49, 84);
    expect(importoDaRata(q, 6.49, 84)).toBeCloseTo(18_500, 6);
    expect(importoDaRata(250, 0, 12)).toBe(3000);
  });
  it("senza spese il TAEG è il tasso effettivo del TAN", () => {
    const q = rataMesi(10_000, 6, 48);
    expect(taegPrestito(10_000, q, 48)).toBeCloseTo((Math.pow(1 + 0.005, 12) - 1) * 100, 4);
  });
  it("con spese il TAEG supera il TAN", () => {
    const r = riepilogoPrestito(10_000, 60, { tan: 7.9, istruttoria: 150 }, false);
    expect(r.taeg).toBeGreaterThan(7.9);
    expect(r.spese).toBeCloseTo(150 + 16 + 1.5 * 60, 6);
    expect(r.totaleDovuto).toBeCloseTo(r.rata * 60 + r.spese, 6);
  });
  it("cauzione a tasso zero: interessi nulli", () => {
    const r = riepilogoPrestito(3_000, 12, { tan: 0, istruttoria: 0 });
    expect(r.interessi).toBeCloseTo(0, 8);
    expect(r.rata).toBe(250);
  });
});

describe("deposito", () => {
  it("10.000 € al 2,75% per 12 mesi", () => {
    const d = interessiDeposito(10_000, 2.75, 12);
    expect(d.lordo).toBeCloseTo(275, 6);
    expect(d.ritenuta).toBeCloseTo(71.5, 6);
    expect(d.bollo).toBeCloseTo(20, 6);
    expect(d.netto).toBeCloseTo(183.5, 6);
  });
});

describe("confronti", () => {
  it("risparmio Under 35", () => {
    const r = risparmioUnder35(2, 1, CONFRONTO_CONTO);
    expect(r.totale).toBe(7 * 12 + 2 * 12 * 1 + 12 * 2 + 15);
  });
  it("Platinum: canone zero oltre la soglia", () => {
    expect(convienePlatinum(25_000, 0, 0, PLATINUM).canone).toBe(0);
    expect(convienePlatinum(5_000, 0, 0, PLATINUM).saldo).toBe(-180);
  });
});
