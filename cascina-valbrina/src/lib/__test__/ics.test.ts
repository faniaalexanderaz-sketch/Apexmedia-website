import { describe, expect, it } from "vitest";
import { fileCalendario } from "../ics";

const riga = (ics: string, k: string) => ics.split("\r\n").find((l) => l.startsWith(k + ":"))!.slice(k.length + 1);

describe(".ics", () => {
  it("d'estate (ora legale) il pranzo delle 12:30 dura 3 ore", () => {
    const ics = fileCalendario({ titolo: "Pranzo in vigna", data: "2027-06-12", ora: "12:30", durata: 180, codice: "CV-AAAAA", dettagli: "4 persone" });
    expect(riga(ics, "DTSTART")).toBe("20270612T103000Z");
    expect(riga(ics, "DTEND")).toBe("20270612T133000Z");
  });
  it("d'inverno la degustazione delle 15:30 dura 60 minuti", () => {
    const ics = fileCalendario({ titolo: "Degustazione", data: "2027-02-13", ora: "15:30", durata: 60, codice: "CV-BBBBB", dettagli: "" });
    expect(riga(ics, "DTSTART")).toBe("20270213T143000Z");
    expect(riga(ics, "DTEND")).toBe("20270213T153000Z");
  });
  it("il giorno del cambio d'ora è giusto", () => {
    const ics = fileCalendario({ titolo: "Passeggiata", data: "2027-03-28", ora: "10:00", durata: 120, codice: "CV-C", dettagli: "" });
    expect(riga(ics, "DTSTART")).toBe("20270328T080000Z");
    expect(riga(ics, "DTEND")).toBe("20270328T100000Z");
  });
  it("ha righe CRLF e campi escapati", () => {
    const ics = fileCalendario({ titolo: "Degustazione; prova, sì", data: "2027-02-13", ora: "11:00", durata: 60, codice: "CV-D", dettagli: "a\nb" });
    expect(ics).toContain("\r\n");
    expect(riga(ics, "SUMMARY")).toContain(String.raw`Degustazione\; prova\, sì`);
    expect(ics.startsWith("BEGIN:VCALENDAR")).toBe(true);
  });
});
