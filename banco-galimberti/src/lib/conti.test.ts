import { describe, expect, it } from "vitest";
import { generaSeed } from "@/data/seed";
import { giornate } from "@/lib/repo";
import { affluenza, csvCorrispettivi, csvEuro, kpi, lordoGiornata, serieMese, topMargine } from "./conti";

const adesso = new Date(2026, 11, 15, 16, 30);
const oggi = "2026-12-15";
const d = generaSeed(oggi, adesso);

describe("conti", () => {
  it("la serie del mese torna con le giornate", () => {
    const s = serieMese(d, "2026-12", oggi);
    expect(s).toHaveLength(15);
    const banco = giornate(d).filter((g) => g.data.startsWith("2026-12")).reduce((a, g) => a + lordoGiornata(g), 0);
    expect(s.reduce((a, g) => a + g.banco, 0)).toBe(banco);
  });
  it("il CSV dei corrispettivi somma come le giornate e lo scorporo torna al centesimo", () => {
    const csv = csvCorrispettivi(d, "2026-11");
    const righe = csv.trim().split("\r\n").slice(2, -1).map((r) => r.split(";"));
    for (const r of righe) {
      const n = r.slice(3, 9).map((x) => Number(x.replace(",", ".")));
      const tot = Number(r[9].replace(",", "."));
      expect(Math.round(n.reduce((a, b) => a + b, 0) * 100)).toBe(Math.round(tot * 100));
      const metodi = r.slice(10, 13).map((x) => Number(x.replace(",", ".")));
      expect(Math.round(metodi.reduce((a, b) => a + b, 0) * 100)).toBe(Math.round(tot * 100));
    }
    expect(csv).toContain("DEMO");
  });
  it("kpi, affluenza e margini hanno senso", () => {
    const k = kpi(d, oggi);
    expect(k.scontrinoMedio).toBeGreaterThan(500);
    expect(k.scontrinoMedio).toBeLessThan(6000);
    expect(k.mese.prima).toBeGreaterThan(0);
    const a = affluenza(d, oggi);
    expect(a.medie[0].every((x) => x === 0)).toBe(true); // lunedì chiuso
    const t = topMargine(d, oggi);
    expect(t).toHaveLength(10);
    expect(t[0].margine).toBeGreaterThanOrEqual(t[9].margine);
    expect(csvEuro(-1234)).toBe("-12,34");
  });
});
