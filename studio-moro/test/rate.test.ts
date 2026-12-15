import { describe, expect, it } from "vitest";
import { euro, euroTondo, piano, tanPer, rateggiabile } from "@/lib/rate";

describe("rate del preventivo", () => {
  it("fino a 12 mesi il TAN è zero e la rata è l'importo diviso i mesi", () => {
    expect(tanPer(6)).toBe(0);
    expect(tanPer(12)).toBe(0);
    const p = piano(1200, 12);
    expect(p.rata).toBe(10000);
    expect(p.interessi).toBe(0);
    expect(p.totale).toBe(120000);
  });

  it("a tasso zero arrotonda la rata per eccesso, mai sotto il capitale", () => {
    const p = piano(1000, 6);
    expect(p.rata).toBe(16667);
    expect(p.totale).toBeGreaterThanOrEqual(100000);
  });

  it("oltre 12 mesi usa il TAN di esempio con ammortamento francese", () => {
    expect(tanPer(24)).toBe(6.9);
    const p = piano(3000, 24);
    // 3000 € a 24 mesi, TAN 6,9%: rata 134,18 € (verificata a parte)
    expect(p.rata).toBe(13418);
    expect(p.interessi).toBe(13418 * 24 - 300000);
    const q = piano(12500, 36);
    expect(q.rata).toBe(38539);
  });

  it("importi nulli o sotto il minimo", () => {
    expect(piano(0, 12).rata).toBe(0);
    expect(rateggiabile(299)).toBe(false);
    expect(rateggiabile(300)).toBe(true);
  });

  it("formatta gli importi all'italiana", () => {
    expect(euroTondo(1200)).toBe("1.200 €");
    expect(euroTondo(12500)).toBe("12.500 €");
    expect(euro(13418)).toBe("134,18 €");
    expect(euro(120000)).toBe("1.200 €");
  });
});
