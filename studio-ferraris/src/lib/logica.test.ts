import { describe, expect, it } from "vitest";
import { conOneri, euroEsatti } from "./costi";
import { festivo, giorniDisponibili, orariLiberi, primoLibero, daIso } from "./agenda";
import { indica } from "./percorso";
import { creaIcs } from "./ics";
import { valida } from "./validazione";
import { avvocato, AVVOCATI } from "@data/avvocati";
import { MATERIE } from "@data/materie";
import { ESEMPI } from "@data/costi";

describe("oneri della parcella", () => {
  it("1.000 € di compenso diventano 1.459,12 €", () => {
    const s = conOneri(1000);
    expect(s.speseGenerali).toBe(15000);
    expect(s.cassa).toBe(4600);
    expect(s.iva).toBe(26312);
    expect(euroEsatti(s.totale)).toBe("1.459,12 €");
  });
  it("ogni esempio ha un intervallo sensato", () => {
    for (const m of MATERIE) {
      expect(ESEMPI[m.id]).toHaveLength(3);
      for (const e of ESEMPI[m.id]) expect(e.da).toBeLessThan(e.a);
    }
  });
});

describe("agende", () => {
  it("riconosce Natale, Santo Stefano, Pasquetta e San Baudolino", () => {
    expect(festivo(daIso("2026-12-25"))).toBe(true);
    expect(festivo(daIso("2026-12-26"))).toBe(true);
    expect(festivo(daIso("2027-03-29"))).toBe(true); // Pasquetta 2027
    expect(festivo(daIso("2026-11-10"))).toBe(true);
    expect(festivo(daIso("2026-12-17"))).toBe(false);
  });
  it("propone solo i giorni di ricevimento dell'avvocato, mai festivi", () => {
    const oggi = daIso("2026-12-16");
    for (const av of AVVOCATI) {
      const giorni = giorniDisponibili(av, oggi, 8);
      expect(giorni).toHaveLength(8);
      for (const g of giorni) {
        expect(av.giorni).toContain(daIso(g).getDay());
        expect(festivo(daIso(g))).toBe(false);
        expect(g > "2026-12-16").toBe(true);
      }
    }
  });
  it("una prenotazione occupa davvero l'orario", () => {
    const av = avvocato("bianchi");
    const p = primoLibero(av, daIso("2026-12-16"), [])!;
    const dopo = orariLiberi(av, p.data, [{ ...p, avvocato: "bianchi" }]);
    expect(dopo.find((o) => o.ora === p.ora)!.libero).toBe(false);
  });
  it("le agende non sono tutte uguali", () => {
    const set = new Set(AVVOCATI.map((a) => a.giorni.join() + a.orari.join()));
    expect(set.size).toBe(4);
  });
});

describe("percorso", () => {
  it("indica l'avvocato della materia", () => {
    expect(indica({ ambito: "casa", urgenza: "scadenza", soggetto: "persona" }).avvocato).toBe("ghilardi");
    expect(indica({ ambito: "crediti", urgenza: "mese", soggetto: "impresa" }).avvocato).toBe("cuttica");
    expect(indica({ ambito: "altro", urgenza: "capire", soggetto: "persona" }).avvocato).toBe("ferraris");
  });
  it("con una scadenza segnala l'urgenza e i documenti cambiano per le imprese", () => {
    const a = indica({ ambito: "lavoro", urgenza: "scadenza", soggetto: "persona" });
    const b = indica({ ambito: "lavoro", urgenza: "capire", soggetto: "impresa" });
    expect(a.urgente).toBe(true);
    expect(b.urgente).toBe(false);
    expect(a.documenti).not.toEqual(b.documenti);
  });
});

describe("ics e moduli", () => {
  it("crea un calendario valido con fuso di Roma e righe piegate", () => {
    const t = creaIcs({ uid: "x", data: "2026-12-17", ora: "9:30", minuti: 45, titolo: "Prima consulenza, avv. Ghilardi", luogo: "Via Vochieri 32, Alessandria", descrizione: "Porta: contratto; atto ricevuto. ".repeat(6) });
    expect(t).toContain("DTSTART;TZID=Europe/Rome:20261217T093000");
    expect(t).toContain("DTEND;TZID=Europe/Rome:20261217T101500");
    expect(t).toContain("\\,");
    for (const r of t.split("\r\n")) expect(new TextEncoder().encode(r).length).toBeLessThanOrEqual(75);
  });
  it("valida i dati con messaggi chiari", () => {
    const e = valida({ nome: "A", cognome: "Rossi", email: "rossi@", telefono: "12", privacy: false });
    expect(Object.keys(e).sort()).toEqual(["email", "nome", "privacy", "telefono"]);
    expect(valida({ nome: "Anna", cognome: "Rossi", email: "anna@esempio.it", telefono: "+39 333 123 4567", privacy: true })).toEqual({});
  });
});
