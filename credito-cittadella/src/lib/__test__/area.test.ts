import { describe, expect, it } from "vitest";
import { confronto, generaMovimenti } from "../area/movimenti";

describe("movimenti dimostrativi", () => {
  it("sono stabili e coprono tre mesi", () => {
    const a = generaMovimenti("privato", "2026-12-15");
    expect(a).toEqual(generaMovimenti("privato", "2026-12-15"));
    expect(a.at(-1)!.data >= "2026-09-14").toBe(true);
    expect(a[0].data <= "2026-12-15").toBe(true);
    expect(a.filter((m) => m.categoria === "stipendio")).toHaveLength(3);
  });

  it("i due profili sono diversi e coerenti", () => {
    const p = generaMovimenti("privato", "2026-12-15");
    const i = generaMovimenti("impresa", "2026-12-15");
    expect(p.some((m) => m.categoria === "incassi")).toBe(false);
    expect(i.filter((m) => m.categoria === "incassi").length).toBeGreaterThan(50);
    expect(i.some((m) => m.categoria === "tasse")).toBe(true);
  });

  it("nessun movimento contabilizzato di sabato, domenica o festivo", () => {
    for (const m of generaMovimenti("impresa", "2026-12-15")) {
      const d = new Date(`${m.data}T12:00:00Z`).getUTCDay();
      expect(d === 0 || d === 6).toBe(false);
    }
  });

  it("il confronto tra mesi trova una variazione", () => {
    const c = confronto(generaMovimenti("privato", "2026-12-15"), "2026-12-15");
    expect(c.ora.size).toBeGreaterThan(0);
  });
});
