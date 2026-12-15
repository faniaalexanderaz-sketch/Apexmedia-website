import { describe, expect, it } from "vitest";
import { contoCassa, costoSpedizione, dateConsegna, riepilogo, type Riga } from "../carrello";
import { aggiungiGiorni, giornoSettimana } from "../date";

describe("cassa da 6", () => {
  it("non sconta una cassa incompleta e dice quante ne mancano", () => {
    const c = contoCassa(["grignolino", "dolcetto", "cortese", "barbera-d-asti"]);
    expect(c.pieno).toBe(1300 + 1200 + 1400 + 1500);
    expect(c.sconto).toBe(0);
    expect(c.mancano).toBe(2);
  });
  it("sconta il 10% sulla cassa completa", () => {
    const sei = ["grignolino", "barbera-d-asti", "barbera-superiore", "dolcetto", "cortese", "metodo-classico"];
    const c = contoCassa(sei);
    expect(c.pieno).toBe(10600);
    expect(c.sconto).toBe(1060);
    expect(c.totale).toBe(9540);
  });
  it("arrotonda al centesimo", () => {
    const c = contoCassa(Array(6).fill("grignolino").map((s, i) => (i === 0 ? "dolcetto" : s)));
    // 1200 + 5×1300 = 7700 → sconto 770
    expect(c.sconto).toBe(770);
  });
});

describe("spedizione", () => {
  it("costa 12 € sotto i 90 €", () => expect(costoSpedizione(8999, "spedizione")).toBe(1200));
  it("è gratis da 90 € in su", () => expect(costoSpedizione(9000, "spedizione")).toBe(0));
  it("il ritiro in cantina è sempre gratis", () => expect(costoSpedizione(1200, "ritiro")).toBe(0));
  it("carrello vuoto: niente spedizione", () => expect(costoSpedizione(0, "spedizione")).toBe(0));
});

describe("riepilogo", () => {
  it("somma bottiglie sciolte e casse, la soglia guarda la merce scontata", () => {
    const righe: Riga[] = [
      { tipo: "bottiglia", slug: "barbera-superiore", qta: 2 },
      { tipo: "cassa", id: "c1", bottiglie: Array(6).fill("dolcetto") },
    ];
    const r = riepilogo(righe, "spedizione");
    expect(r.bottiglie).toBe(8);
    expect(r.pieno).toBe(4800 + 7200);
    expect(r.sconto).toBe(720);
    expect(r.merce).toBe(11280);
    expect(r.spedizione).toBe(0);
    expect(r.totale).toBe(11280);
  });
  it("una cassa da 100 € che scende a 90 € resta con spedizione gratis; sotto paga", () => {
    const sotto: Riga[] = [{ tipo: "cassa", id: "c", bottiglie: Array(6).fill("barbera-d-asti") }]; // 9000 − 900 = 8100
    const r = riepilogo(sotto, "spedizione");
    expect(r.merce).toBe(8100);
    expect(r.spedizione).toBe(1200);
    expect(r.mancaPerGratis).toBe(900);
    expect(r.totale).toBe(9300);
  });
});

describe("date di consegna", () => {
  it("parte dal terzo giorno lavorativo e salta i fine settimana", () => {
    // martedì 15 dicembre 2026 → mer 16, gio 17, ven 18: prima data venerdì 18
    const d = dateConsegna("2026-12-15", aggiungiGiorni, giornoSettimana);
    expect(d[0]).toBe("2026-12-18");
    expect(d[1]).toBe("2026-12-21");
    expect(d).toHaveLength(10);
    expect(d.every((x) => ![0, 6].includes(giornoSettimana(x)))).toBe(true);
  });
});
