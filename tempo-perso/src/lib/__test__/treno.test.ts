import { describe, expect, it } from "vitest";
import { alternanzeOra, giriOra, FREQUENZA_HZ, angoli } from "../treno";

describe("treno del tempo", () => {
  it("la ruota dei secondi fa un giro al minuto", () => {
    expect(giriOra().quarta).toBe(60);
  });
  it("il bariletto fa un giro ogni 8 ore", () => {
    expect(giriOra().bariletto).toBeCloseTo(1 / 8);
  });
  it("18.000 alternanze all'ora, 2,5 Hz", () => {
    expect(alternanzeOra()).toBe(18000);
    expect(FREQUENZA_HZ).toBeCloseTo(2.5);
  });
  it("ruote che ingranano girano in verso opposto", () => {
    const a = angoli(10);
    expect(Math.sign(a.centro)).toBe(-Math.sign(a.terza));
    expect(Math.sign(a.terza)).toBe(-Math.sign(a.quarta));
  });
  it("in un minuto la ruota dei secondi torna al punto di partenza", () => {
    expect(Math.abs(angoli(60).quarta) % 360).toBeCloseTo(0);
  });
});
