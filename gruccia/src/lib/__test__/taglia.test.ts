import { describe, expect, it } from "vitest";
import { COLLEZIONE, tabellaMisure, trovaCapo, euro } from "@data/collezione";
import { consigliaTaglia, pettoStimato } from "@/lib/taglia";

describe("collezione", () => {
  it("ha 18 capi con prezzi tra 690 e 9.800 €", () => {
    expect(COLLEZIONE).toHaveLength(18);
    for (const c of COLLEZIONE) {
      expect(c.prezzo).toBeGreaterThanOrEqual(690);
      expect(c.prezzo).toBeLessThanOrEqual(9800);
      expect(c.dettagli).toHaveLength(3);
      expect(c.base).toBeLessThan(c.taglie.length);
    }
  });
  it("slug unici", () => {
    expect(new Set(COLLEZIONE.map((c) => c.slug)).size).toBe(18);
  });
  it("le misure crescono con la taglia", () => {
    for (const c of COLLEZIONE) {
      const t = tabellaMisure(c);
      for (let i = 1; i < t.length; i++) t[i].valori.forEach((v, k) => expect(v).toBeGreaterThanOrEqual(t[i - 1].valori[k]));
    }
  });
  it("formatta gli euro all'italiana", () => {
    expect(euro(2400)).toBe("2.400 €");
    expect(euro(290)).toBe("290 €");
  });
});

describe("trova la tua taglia", () => {
  it("il petto stimato cresce col peso", () => {
    expect(pettoStimato(178, 85, "uomo")).toBeGreaterThan(pettoStimato(178, 70, "uomo"));
  });
  it("uomo 180 cm 78 kg: una giacca 48–50", () => {
    const r = consigliaTaglia(trovaCapo("giacca-tanaro")!, 180, 78, "giusta", "uomo")!;
    expect(["48", "50"]).toContain(r.taglia);
    expect(r.perche.length).toBeGreaterThan(20);
  });
  it("aderente non dà mai una taglia più grande di morbida", () => {
    for (const c of COLLEZIONE.filter((x) => x.taglie.length > 1)) {
      const a = consigliaTaglia(c, 170, 65, "aderente", "donna")!;
      const m = consigliaTaglia(c, 170, 65, "morbida", "donna")!;
      expect(a.indice).toBeLessThanOrEqual(m.indice);
    }
  });
  it("la borsa ha taglia unica: nessun consiglio", () => {
    expect(consigliaTaglia(trovaCapo("borsa-solero")!, 170, 60, "giusta", "donna")).toBeNull();
  });
});
