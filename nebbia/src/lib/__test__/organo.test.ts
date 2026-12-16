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
