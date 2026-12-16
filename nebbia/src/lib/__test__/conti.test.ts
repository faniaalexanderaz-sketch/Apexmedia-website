import { describe, expect, it } from "vitest";
import { riepilogo, euro } from "../conti";
import { calcolaEsito } from "@data/trova";
import { calendario, creaIcs } from "../agenda";

describe("carrello", () => {
  it("spedizione gratis da 80 €", () => {
    expect(riepilogo([{ id: "a", slug: "brina", formato: "50", qta: 1 }], null).spedizione).toBe(0);
    expect(riepilogo([{ id: "a", slug: "brina", formato: "2", qta: 2 }], null).spedizione).toBe(690);
  });
  it("il set si scala solo con un flacone", () => {
    const soloSet = riepilogo([{ id: "s", slug: "set-campioni", formato: "set", qta: 1 }], "nebbia24");
    expect(soloSet.sconto).toBe(0);
    expect(soloSet.codiceInattesa).toBe(true);
    const conFlacone = riepilogo([{ id: "a", slug: "argine", formato: "50", qta: 1 }], "NEBBIA24");
    expect(conFlacone.sconto).toBe(2400);
    expect(conFlacone.totale).toBe(9500 - 2400 + 690);
  });
  it("formatta gli euro", () => {
    expect(euro(9500)).toBe("95 €");
    expect(euro(690)).toBe("6,90 €");
  });
});

describe("trova il tuo profumo", () => {
  it("bastioni e sera portano a Cittadella o Feltro", () => {
    const e = calcolaEsito({ ora: "sera", stagione: "inverno", luogo: "bastioni", parola: "radici" }, ["prima-nebbia", "cittadella", "argine", "feltro", "sabato", "brina"]);
    expect(e.slug).toBe("cittadella");
    expect(e.motivi).toHaveLength(4);
  });
});

describe("agenda", () => {
  it("solo martedì–sabato, mai nel passato", () => {
    const c = calendario(new Date(2026, 11, 16));
    const giorni = c.filter(Boolean).map((g) => g!.data.getDay());
    expect(giorni.every((d) => d >= 2 && d <= 6)).toBe(true);
    expect(c.filter(Boolean).every((g) => g!.data > new Date(2026, 11, 16))).toBe(true);
  });
  it("crea un ics valido", () => {
    const ics = creaIcs({ codice: "PB-TEST1", iso: "2026-12-19", ora: "18:00", nome: "Anna", via: "Via San Lorenzo 21" });
    expect(ics).toContain("DTSTART;TZID=Europe/Rome:20261219T180000");
    expect(ics).toContain("DTEND;TZID=Europe/Rome:20261219T183000");
  });
});

describe("feste", () => {
  it("il 25 e 26 dicembre la bottega è chiusa", async () => {
    const { calendario } = await import("@/lib/agenda");
    const celle = calendario(new Date(2026, 11, 16), 3).filter(Boolean);
    const natale = celle.find((c) => c!.iso === "2026-12-25")!;
    expect(natale.festa).toBe(true);
    expect(natale.orari.every((o) => !o.libero)).toBe(true);
    expect(celle.find((c) => c!.iso === "2026-12-24")!.festa).toBe(false);
  });
});
