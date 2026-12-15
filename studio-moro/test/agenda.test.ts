import { describe, expect, it } from "vitest";
import { EQUIPE, persona } from "@data/equipe";
import { giaPresi, liberi, prossimoLibero, slotDelGiorno, sovrapposti, type Prenotazione } from "@/lib/agenda";

const lun = { data: "2027-01-11", giorno: 1, minuti: 7 * 60 };
const moro = persona("moro")!;

const pren = (x: Partial<Prenotazione>): Prenotazione => ({
  codice: "MA-TEST", motivo: "prima", persona: "moro", data: lun.data, inizio: 0, durata: 45,
  nome: "", telefono: "", email: "", primaVolta: true, note: "", creata: "", ...x,
});

describe("agenda", () => {
  it("gli appuntamenti finti sono stabili e dentro i turni", () => {
    const a = giaPresi(moro, lun.data, 3);
    expect(giaPresi(moro, lun.data, 3)).toEqual(a);
    for (const b of a) expect(b.da >= 510 && b.a <= 1170).toBe(true);
  });

  it("gli slot liberi non toccano gli impegni e stanno nei turni", () => {
    const s = liberi(moro, lun.data, 45, [], lun);
    const presi = giaPresi(moro, lun.data, 0);
    expect(s.length).toBeGreaterThan(0);
    for (const m of s) {
      expect(presi.some((b) => sovrapposti(b, { da: m, a: m + 45 }))).toBe(false);
      const dentro = [[510, 780], [840, 1170]].some(([da, a]) => m >= da && m + 45 <= a);
      expect(dentro).toBe(true);
    }
  });

  it("uno slot prenotato diventa occupato", () => {
    const s = liberi(moro, lun.data, 45, [], lun);
    const dopo = liberi(moro, lun.data, 45, [pren({ inizio: s[0] })], lun);
    expect(dopo).not.toContain(s[0]);
    expect(prossimoLibero("prima", "moro", [pren({ inizio: s[0] })], lun)).not.toEqual(prossimoLibero("prima", "moro", [], lun));
  });

  it("oggi rispetta il preavviso, più corto per le urgenze", () => {
    const ora = { ...lun, minuti: 10 * 60 };
    for (const m of liberi(moro, lun.data, 45, [], ora)) expect(m).toBeGreaterThanOrEqual(11 * 60);
    for (const s of slotDelGiorno("urgenza", "primo", lun.data, [], ora)) expect(s.inizio).toBeGreaterThanOrEqual(10 * 60 + 20);
  });

  it("domenica e giorni di chiusura non hanno slot", () => {
    expect(slotDelGiorno("prima", "primo", "2027-01-10", [], lun)).toEqual([]);
    expect(slotDelGiorno("prima", "primo", "2026-12-25", [], { data: "2026-12-21", giorno: 1, minuti: 600 })).toEqual([]);
  });

  it("le igieniste fanno solo igiene e il primo disponibile unisce le agende", () => {
    const s = slotDelGiorno("igiene", "primo", lun.data, [], lun);
    for (const x of s) expect(["robotti", "caprile"]).toContain(x.persona);
    expect(slotDelGiorno("prima", "robotti", lun.data, [], lun)).toEqual([]);
    expect(EQUIPE.filter((p) => p.segue.includes("bambino")).map((p) => p.id)).toEqual(["bellini"]);
  });

  it("nel passato non si prenota", () => {
    expect(liberi(moro, "2027-01-04", 45, [], lun)).toEqual([]);
  });
});
