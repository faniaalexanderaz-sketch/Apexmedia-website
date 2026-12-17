import { describe, expect, it } from "vitest";
import { etaDi, etaTesto, mesiCompiuti, posizioneRighello, tappaDi } from "@/lib/eta";
import { calendarioVaccinale, scadenzeVicine } from "@/lib/vaccini";
import { codicePrenotazione, festivo, giorniPrenotabili, slotDi, slotPrimoDisponibile } from "@/lib/agenda";
import { creaIcs } from "@/lib/ics";
import { VETERINARI } from "@data/veterinari";
import { TAPPE } from "@data/tappe";

const oggi = new Date(2026, 11, 17);

describe("età", () => {
  it("conta i mesi compiuti", () => {
    expect(mesiCompiuti(new Date(2022, 9, 20), oggi)).toBe(49);
    expect(mesiCompiuti(new Date(2026, 10, 18), oggi)).toBe(0);
  });
  it("scrive l'età in italiano", () => {
    expect(etaTesto(0)).toBe("meno di un mese");
    expect(etaTesto(1)).toBe("1 mese");
    expect(etaTesto(12)).toBe("1 anno");
    expect(etaTesto(50)).toBe("4 anni e 2 mesi");
  });
  it("assegna la tappa", () => {
    expect(tappaDi(2)).toBe(0);
    expect(tappaDi(6)).toBe(1);
    expect(tappaDi(12)).toBe(2);
    expect(tappaDi(84)).toBe(3);
    expect(tappaDi(120)).toBe(4);
    expect(tappaDi(400)).toBe(4);
  });
  it("posiziona sul righello dentro la tappa giusta", () => {
    expect(posizioneRighello(0)).toBe(0);
    expect(posizioneRighello(3)).toBeCloseTo(0.5);
    expect(posizioneRighello(48)).toBeCloseTo(2.5);
    expect(posizioneRighello(999)).toBe(5);
  });
  it("rifiuta date future o non valide", () => {
    expect(etaDi("2027-01-01", oggi)).toBeNull();
    expect(etaDi("2024-02-31", oggi)).toBeNull();
    expect(etaDi("2022-10-20", oggi)?.testo).toBe("4 anni e 1 mese");
  });
});

describe("contenuti", () => {
  it("ogni tappa ha due righe per gruppo e una sola nota breve", () => {
    for (const t of TAPPE) for (const s of ["cane", "gatto"] as const) {
      const c = t.contenuto[s];
      expect(c.visite.length).toBe(2);
      expect(c.vaccini.length).toBe(2);
      expect(c.esami.length).toBe(2);
      expect(c.nota.length).toBeLessThanOrEqual(34);
      expect(c.guida).not.toMatch(/[!?]/);
    }
  });
});

describe("calendario vaccinale", () => {
  it("cane: tre dosi a 8, 12, 16 settimane e richiamo a 12 mesi", () => {
    const c = calendarioVaccinale("cane", new Date(2026, 9, 1), oggi);
    expect(c[0].data).toEqual(new Date(2026, 10, 26));
    expect(c[1].data).toEqual(new Date(2026, 11, 24));
    expect(c[3].data).toEqual(new Date(2027, 9, 1));
    expect(c[0].passata).toBe(true);
    expect(c[1].passata).toBe(false);
  });
  it("il trivalente torna a 4 anni", () => {
    const c = calendarioVaccinale("cane", new Date(2023, 5, 10), oggi);
    expect(c.find((v) => v.dettaglio.startsWith("A 4 anni"))?.nome).toBe("Leptospirosi e trivalente");
    expect(scadenzeVicine(c).filter((s) => !s.passata).length).toBeGreaterThan(0);
  });
});

describe("agenda", () => {
  it("salta domeniche e festivi", () => {
    const g = giorniPrenotabili(oggi, 12);
    expect(g.length).toBe(12);
    expect(g.every((d) => d.getDay() !== 0)).toBe(true);
    expect(festivo(new Date(2026, 11, 25))).toBe(true);
    expect(festivo(new Date(2027, 2, 29))).toBe(true); // lunedì dell'Angelo 2027
    expect(g.some((d) => d.getMonth() === 11 && d.getDate() === 25)).toBe(false);
  });
  it("il sabato solo mattino", () => {
    const sabato = new Date(2026, 11, 19);
    for (const v of VETERINARI) expect(slotDi(v, sabato).every((s) => Number(s.ora.split(":")[0]) < 13)).toBe(true);
  });
  it("gli slot occupati sono stabili e quelli presi spariscono", () => {
    const g = new Date(2026, 11, 21);
    const a = slotDi(VETERINARI[0], g);
    expect(slotDi(VETERINARI[0], g)).toEqual(a);
    const libero = a.find((s) => s.libero)!;
    const dopo = slotDi(VETERINARI[0], g, [`rossetti|2026-12-21|${libero.ora}`]);
    expect(dopo.find((s) => s.ora === libero.ora)?.libero).toBe(false);
  });
  it("le agende dei veterinari sono diverse", () => {
    const g = new Date(2026, 11, 22);
    const ore = VETERINARI.map((v) => slotDi(v, g).map((s) => s.ora).join());
    expect(new Set(ore).size).toBeGreaterThan(1);
    expect(slotPrimoDisponibile(g).some((s) => s.libero)).toBe(true);
  });
  it("il codice ha il formato ROS-XXXXXX", () => {
    expect(codicePrenotazione("a")).toMatch(/^ROS-[A-Z2-9]{6}$/);
    expect(codicePrenotazione("a")).not.toBe(codicePrenotazione("b"));
  });
});

describe("ics", () => {
  it("produce un evento con fuso e durata", () => {
    const ics = creaIcs({ codice: "ROS-ABC234", giorno: "2026-12-21", ora: "9:30", minuti: 45, motivo: "Prima visita", veterinario: "Dott. Gallo", animale: "Rex", portare: ["Libretto sanitario"] }, oggi);
    expect(ics).toContain("DTSTART;TZID=Europe/Rome:20261221T093000");
    expect(ics).toContain("DTEND;TZID=Europe/Rome:20261221T101500");
    expect(ics).toContain("UID:ROS-ABC234@");
    expect(ics.split("\r\n")[0]).toBe("BEGIN:VCALENDAR");
  });
});
