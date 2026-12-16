import { describe, expect, it } from "vitest";
import { CAMERE, cameraDaId } from "@data/camere";
import { notti, pasqua, differenza } from "./date";
import { entra, minimoNotti, preventivo, prezzoNotte, tipoNotte } from "./prezzi";
import { cameraLibera, nottiVendute } from "./disponibilita";

const cielo = cameraDaId("201")!;

describe("date", () => {
  it("conta le notti", () => {
    expect(notti("2027-03-10", "2027-03-13")).toEqual(["2027-03-10", "2027-03-11", "2027-03-12"]);
    expect(differenza("2027-02-27", "2027-03-02")).toBe(3);
  });
  it("calcola la Pasqua", () => {
    expect(pasqua(2027)).toBe("2027-03-28");
    expect(pasqua(2026)).toBe("2026-04-05");
  });
});

describe("prezzi", () => {
  it("il weekend costa più di un martedì nello stesso mese", () => {
    // marzo 2027: martedì 9, venerdì 12
    expect(tipoNotte("2027-03-09")).toBe("normale");
    expect(tipoNotte("2027-03-12")).toBe("weekend");
    expect(prezzoNotte(cielo, "2027-03-12")).toBeGreaterThan(prezzoNotte(cielo, "2027-03-09"));
  });
  it("riconosce prefestivi e fiere", () => {
    expect(tipoNotte("2027-04-24")).toBe("fiera"); // sabato di San Giorgio
    expect(tipoNotte("2027-12-24")).toBe("prefestivo");
    expect(tipoNotte("2027-03-28")).toBe("prefestivo"); // notte di Pasqua, domani è Pasquetta
  });
  it("chiede 2 notti nei weekend di fiera", () => {
    expect(minimoNotti("2027-04-23", "2027-04-24")).toBe(2);
    expect(minimoNotti("2027-03-09", "2027-03-10")).toBe(1);
  });
  it("la tariffa non rimborsabile toglie il 12%", () => {
    const f = preventivo(cielo, "2027-03-09", "2027-03-11", { adulti: 2, bambini: [] }, "flessibile");
    const n = preventivo(cielo, "2027-03-09", "2027-03-11", { adulti: 2, bambini: [] }, "nonrimborsabile");
    expect(n.sconto).toBe(Math.round(f.soggiorno * 0.12));
    expect(n.totale).toBe(f.totale - n.sconto);
  });
  it("supplementi, extra e tassa di soggiorno a parte", () => {
    const suite = cameraDaId("301")!;
    const base = prezzoNotte(suite, "2027-03-09");
    expect(prezzoNotte(suite, "2027-03-09", { adulti: 2, bambini: [6, 1] })).toBe(base + 25);
    expect(prezzoNotte(suite, "2027-03-09", { adulti: 3, bambini: [] })).toBe(base + 45);
    const p = preventivo(suite, "2027-03-09", "2027-03-12", { adulti: 2, bambini: [15, 6] }, "flessibile", {
      parcheggio: true,
      vino: true,
      colazioneCamera: true,
    });
    expect(p.extra.find((e) => e.id === "parcheggio")!.importo).toBe(48);
    expect(p.extra.find((e) => e.id === "vino")!.importo).toBe(26);
    expect(p.extra.find((e) => e.id === "colazioneCamera")!.importo).toBe(9 * 4 * 3);
    expect(p.tassa).toEqual({ importo: 22.5, persone: 3, notti: 3 });
    expect(p.totale).toBe(p.soggiorno + 48 + 26 + 108);
  });
  it("capienza e culle", () => {
    const ringhiera = cameraDaId("105")!;
    expect(entra(ringhiera, { adulti: 2, bambini: [] })).toBe(true);
    expect(entra(ringhiera, { adulti: 2, bambini: [1] })).toBe(false); // niente culla
    expect(entra(cielo, { adulti: 2, bambini: [1] })).toBe(true);
    expect(entra(cielo, { adulti: 2, bambini: [5] })).toBe(false);
  });
});

describe("disponibilità", () => {
  it("è stabile e non piena", () => {
    for (const c of CAMERE) {
      const v = nottiVendute(c.id);
      expect(v.size).toBeGreaterThan(80);
      expect(v.size).toBeLessThan(420);
      expect(nottiVendute(c.id)).toBe(v);
    }
  });
  it("una prenotazione della demo occupa le sue notti", () => {
    // trova un soggiorno libero di 2 notti per la 201 e poi lo prenota
    let arrivo = "2027-02-01";
    while (!cameraLibera(cielo, arrivo, addDays(arrivo, 2))) arrivo = addDays(arrivo, 1);
    const p = addDays(arrivo, 2);
    expect(cameraLibera(cielo, arrivo, p)).toBe(true);
    expect(cameraLibera(cielo, arrivo, p, [{ cameraId: "201", arrivo, partenza: p }])).toBe(false);
    expect(cameraLibera(cielo, p, addDays(p, 1), [{ cameraId: "201", arrivo, partenza: p }])).toBe(cameraLibera(cielo, p, addDays(p, 1)));
  });
});

function addDays(s: string, n: number) {
  const d = new Date(s + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
