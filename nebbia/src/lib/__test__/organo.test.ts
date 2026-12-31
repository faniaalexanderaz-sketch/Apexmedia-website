import { describe, expect, it } from "vitest";
import { PROFUMI } from "@data/profumi";
import { MATERIE, materiaDaNota } from "@data/materie";
import { valuta, completo } from "../accordo";

describe("organo", () => {
  it("ogni nota dei sei profumi ha la sua boccetta sull'organo, al gradino giusto", () => {
    for (const p of PROFUMI)
      for (const g of ["testa", "cuore", "fondo"] as const)
        for (const n of p.note[g]) {
          const m = materiaDaNota(n);
          expect(m, n).toBeTruthy();
          expect(m!.gradino).toBe(g);
        }
  });
  it("le boccette hanno id unici e 16 per gradino", () => {
    expect(new Set(MATERIE.map((m) => m.id)).size).toBe(MATERIE.length);
    for (const g of ["testa", "cuore", "fondo"]) expect(MATERIE.filter((m) => m.gradino === g).length).toBe(16);
  });
  it("comporre le note di Feltro restituisce Feltro", () => {
    const e = valuta({ testa: "violetta", cuore: "tabacco", fondo: "tonka" });
    expect(e[0].profumo.slug).toBe("feltro");
    expect(e[0].motivi.every((m) => m.uguale)).toBe(true);
  });
  it("con materie di riserva trova comunque il più vicino per famiglia", () => {
    const e = valuta({ testa: "limone", cuore: "rosa", fondo: "sandalo" });
    expect(e[0].punti).toBeGreaterThan(0);
    expect(completo({ testa: "limone", cuore: null, fondo: "sandalo" })).toBe(false);
  });
});

describe("organo sul telefono", () => {
  it("tutte le 48 boccette stanno dentro lo schermo stretto, senza scorrere di lato", async () => {
    const { disponiStretto, STRETTO } = await import("../organo");
    const { w, h, ripiani } = disponiStretto();
    const tutti = ripiani.flatMap((r) => r.punti);
    expect(tutti.length).toBe(48);
    for (const p of tutti) {
      const largo = p.h * (150 / 420);
      expect(p.x - largo / 2).toBeGreaterThanOrEqual(0);
      expect(p.x + largo / 2).toBeLessThanOrEqual(w);
      expect(p.y).toBeLessThanOrEqual(h);
      expect(p.y - p.h).toBeGreaterThanOrEqual(0);
    }
    // nella stessa fila le boccette distano almeno 40 unità: c'è posto per il dito
    for (const r of ripiani)
      for (const z of [1, 2]) {
        const xs = r.punti.filter((p) => p.z === z).map((p) => p.x).sort((a, b) => a - b);
        expect(xs.length).toBe(8);
        for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1]).toBeGreaterThanOrEqual(40);
      }
    expect(STRETTO.w).toBe(w);
  });
});
