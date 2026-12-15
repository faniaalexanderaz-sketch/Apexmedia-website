import { describe, expect, it } from "vitest";
import { CAPIENZA_TURNO, esperienzaDa } from "@data/esperienze";
import { cantinaChiusa, postiLiberi, postiPresiDemo, statoTurno, verificaPrenotazione } from "../disponibilita";

const OGGI = "2026-12-15";
const degustazione = esperienzaDa("degustazione")!;
const pranzo = esperienzaDa("pranzo")!;

describe("calendario", () => {
  it("lunedì, Natale e pausa di gennaio sono chiusi", () => {
    expect(cantinaChiusa("2027-03-15")).toBe(true); // lunedì
    expect(cantinaChiusa("2026-12-25")).toBe(true);
    expect(cantinaChiusa("2027-01-20")).toBe(true);
    expect(cantinaChiusa("2027-03-16")).toBe(false);
  });
  it("il pranzo in vigna si fa solo da maggio a ottobre, ven-sab-dom", () => {
    expect(statoTurno(pranzo, "2027-04-17", "12:30", OGGI)).toBe("fuori-stagione"); // sabato di aprile
    expect(statoTurno(pranzo, "2027-05-19", "12:30", OGGI)).toBe("fuori-stagione"); // mercoledì
    expect(statoTurno(pranzo, "2027-05-15", "12:30", OGGI)).not.toBe("fuori-stagione"); // sabato di maggio
    expect(statoTurno(pranzo, "2027-11-06", "12:30", OGGI)).toBe("fuori-stagione");
  });
  it("le date passate e oggi non si prenotano", () => {
    expect(statoTurno(degustazione, "2026-12-15", "17:30", OGGI)).toBe("passato");
  });
});

describe("capienza", () => {
  it("i posti presi dagli altri sono stabili e mai oltre la capienza", () => {
    const a = postiPresiDemo("degustazione", "2027-03-20", "11:00");
    expect(postiPresiDemo("degustazione", "2027-03-20", "11:00")).toBe(a);
    expect(a).toBeLessThanOrEqual(CAPIENZA_TURNO);
  });
  it("le mie prenotazioni tolgono posti dal turno giusto", () => {
    const liberi = postiLiberi("degustazione", "2027-03-17", "15:30");
    const mie = [{ esperienza: "degustazione", data: "2027-03-17", ora: "15:30", persone: 2 }];
    expect(postiLiberi("degustazione", "2027-03-17", "15:30", mie)).toBe(Math.max(0, liberi - 2));
    expect(postiLiberi("degustazione", "2027-03-17", "11:00", mie)).toBe(postiLiberi("degustazione", "2027-03-17", "11:00"));
  });
  it("non si prenota oltre i posti liberi", () => {
    const liberi = postiLiberi("degustazione", "2027-03-17", "15:30");
    const ok = verificaPrenotazione({ esperienza: "degustazione", data: "2027-03-17", ora: "15:30", persone: liberi }, OGGI);
    const ko = verificaPrenotazione({ esperienza: "degustazione", data: "2027-03-17", ora: "15:30", persone: liberi + 1 }, OGGI);
    expect(ok).toBeNull();
    expect(ko).toMatch(/posti|pieno/);
  });
  it("un turno riempito dalle mie prenotazioni diventa pieno", () => {
    const liberi = postiLiberi("degustazione", "2027-03-18", "11:00");
    const mie = [{ esperienza: "degustazione", data: "2027-03-18", ora: "11:00", persone: liberi }];
    expect(statoTurno(degustazione, "2027-03-18", "11:00", OGGI, mie)).toBe("pieno");
  });
  it("con 3 posti o meno il turno è 'ultimi posti'", () => {
    const liberi = postiLiberi("degustazione", "2027-03-19", "17:30");
    const mie = [{ esperienza: "degustazione", data: "2027-03-19", ora: "17:30", persone: liberi - 2 }];
    expect(statoTurno(degustazione, "2027-03-19", "17:30", OGGI, mie)).toBe("ultimi");
  });
});
