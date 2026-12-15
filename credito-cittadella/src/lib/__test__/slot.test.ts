import { describe, expect, it } from "vitest";
import { festivo, pasqua, prossimiLavorativi } from "../festivi";
import { codicePrenotazione, consulentiPer, libero, slotDelGiorno } from "../slot";

describe("festivi e giorni lavorativi", () => {
  it("calcola la Pasqua", () => {
    expect(pasqua(2026)).toBe("2026-04-05");
    expect(pasqua(2027)).toBe("2027-03-28");
    expect(festivo("2027-03-29")).toBe("Lunedì dell'Angelo");
  });

  it("15 giorni lavorativi saltano weekend, Natale, Santo Stefano, Capodanno ed Epifania", () => {
    const g = prossimiLavorativi("2026-12-15", 15);
    expect(g).toHaveLength(15);
    for (const x of ["2026-12-19", "2026-12-20", "2026-12-25", "2027-01-01", "2027-01-06"]) expect(g).not.toContain(x);
    expect(g[0]).toBe("2026-12-15");
    expect(g.at(-1)).toBe("2027-01-07");
  });

  it("San Baudolino è festivo ad Alessandria", () => {
    expect(festivo("2026-11-10")).toMatch(/Baudolino/);
  });
});

describe("slot degli appuntamenti", () => {
  it("sono stabili: stessi dati, stesso risultato", () => {
    expect(slotDelGiorno("mutuo", "primo", "2026-12-16")).toEqual(slotDelGiorno("mutuo", "primo", "2026-12-16"));
  });

  it("rispettano durata e fasce di consulenza", () => {
    for (const s of slotDelGiorno("mutuo", "bosio", "2026-12-16")) {
      // mutuo = 60 minuti: niente slot che sforano la pausa (13:30) o la chiusura (18:00)
      expect(s.inizio + 60 <= 13 * 60 + 30 || (s.inizio >= 14 * 60 + 30 && s.inizio + 60 <= 18 * 60)).toBe(true);
      expect(libero("bosio", "2026-12-16", s.inizio, 60)).toBe(true);
    }
  });

  it("con 'il primo disponibile' trova almeno quanto un solo consulente", () => {
    const uno = slotDelGiorno("conto", "bosio", "2026-12-17").length;
    const primo = slotDelGiorno("conto", "primo", "2026-12-17");
    expect(primo.length).toBeGreaterThanOrEqual(uno);
    const adatti = consulentiPer("conto").map((c) => c.id);
    for (const s of primo) expect(adatti).toContain(s.consulente);
  });

  it("oggi servono 60 minuti di preavviso", () => {
    const s = slotDelGiorno("altro", "primo", "2026-12-16", 10 * 60);
    expect(s.every((x) => x.inizio >= 11 * 60)).toBe(true);
  });

  it("i codici hanno il formato giusto", () => {
    expect(codicePrenotazione("x")).toMatch(/^CC-[A-Z0-9]{5}$/);
  });
});
