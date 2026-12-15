import { describe, expect, it } from "vitest";
import { ltv, piano, pianoAnnuale, rata, riepilogo, taeg } from "../mutuo";

describe("rata del mutuo (ammortamento alla francese)", () => {
  // valori confrontati con le tabelle di ammortamento pubblicate
  it.each([
    [100_000, 3, 20, 554.6],
    [200_000, 3.5, 30, 898.09],
    [150_000, 2.5, 25, 672.93],
  ])("%d € al %d%% per %d anni → %d €", (importo, tan, anni, atteso) => {
    expect(rata(importo, tan, anni)).toBeCloseTo(atteso, 2);
  });

  it("con tasso zero divide l'importo in parti uguali", () => {
    expect(rata(120_000, 0, 10)).toBe(1000);
  });

  it("il piano restituisce tutto il capitale e chiude a zero", () => {
    const p = piano(180_000, 3.2, 25);
    expect(p).toHaveLength(300);
    expect(p.at(-1)!.residuo).toBeCloseTo(0, 4);
    expect(p.reduce((s, r) => s + r.capitale, 0)).toBeCloseTo(180_000, 4);
    // alla francese la quota interessi scende e quella capitale sale
    expect(p[0].interessi).toBeGreaterThan(p[299].interessi);
    expect(p[0].capitale).toBeLessThan(p[299].capitale);
  });

  it("il piano annuale somma i mesi", () => {
    const a = pianoAnnuale(100_000, 3, 20);
    expect(a).toHaveLength(20);
    const tot = a.reduce((s, x) => s + x.capitale + x.interessi, 0);
    expect(tot).toBeCloseTo(rata(100_000, 3, 20) * 240, 4);
  });

  it("LTV e TAEG", () => {
    expect(ltv(160_000, 200_000)).toBe(80);
    const t = taeg(150_000, 3.2, 25);
    expect(t).toBeGreaterThan(3.2);
    expect(t).toBeLessThan(3.6);
    expect(riepilogo(100_000, 3, 20, 125_000).totaleInteressi).toBeCloseTo(rata(100_000, 3, 20) * 240 - 100_000, 6);
  });
});
