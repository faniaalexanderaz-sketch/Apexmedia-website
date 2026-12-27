// Effetti sonori generati dal codice: sempre uguali, discreti, con il punto forte dove dichiarato.
import { describe, expect, it } from "vitest";
import { CULMINE, EFFETTI, durataEffetto, effettoPerUso, suona, wav } from "../src/audio/effetti";
import { effettoDi } from "../src/agente/effetti";
import { TRANSIZIONI } from "../src/scena/transizioni";
import { USI } from "../src/scena/transizioni/tipi";

describe("effetti sonori", () => {
  it("ogni effetto è sempre identico, non satura, parte e finisce a zero", () => {
    for (const tipo of EFFETTI) {
      const a = suona(tipo), b = suona(tipo);
      expect(a.length, tipo).toBe(Math.round(durataEffetto(tipo) * 48000));
      expect(Buffer.from(a.buffer).equals(Buffer.from(b.buffer)), tipo).toBe(true);
      let picco = 0;
      for (const v of a) picco = Math.max(picco, Math.abs(v));
      expect(picco, tipo).toBeGreaterThan(0.6);
      expect(picco, tipo).toBeLessThanOrEqual(0.71); // -3 dB
      expect(Math.abs(a[0]!), tipo).toBeLessThan(0.001);
      expect(Math.abs(a.at(-1)!), tipo).toBeLessThan(0.001);
      expect(a.every((v) => Number.isFinite(v)), tipo).toBe(true);
    }
    expect(Buffer.from(suona("soffio").buffer).equals(Buffer.from(suona("carta").buffer))).toBe(false);
  });

  it("il punto più forte cade dove dichiarato: è quello che finisce sul cambio di scena", () => {
    for (const tipo of EFFETTI) {
      const a = suona(tipo), finestra = Math.round(0.03 * 48000);
      // energia a finestre di 30 ms: la finestra piu' forte deve stare attorno al culmine
      let meglio = 0, dove = 0;
      for (let i = 0; i + finestra <= a.length; i += Math.round(finestra / 3)) {
        let e = 0;
        for (let k = i; k < i + finestra; k++) e += a[k]! * a[k]!;
        if (e > meglio) { meglio = e; dove = (i + finestra / 2) / 48000; }
      }
      expect(Math.abs(dove - CULMINE[tipo]), `${tipo}: più forte a ${dove.toFixed(3)} s`).toBeLessThan(0.09);
      expect(CULMINE[tipo]).toBeLessThan(durataEffetto(tipo));
    }
  });

  it("il file WAV è valido: 16 bit, mono, 48 kHz, lungo quanto i campioni", () => {
    const campioni = suona("lampo"), f = Buffer.from(wav(campioni));
    expect(f.toString("latin1", 0, 4)).toBe("RIFF");
    expect(f.toString("latin1", 8, 16)).toBe("WAVEfmt ");
    expect([f.readUInt16LE(20), f.readUInt16LE(22), f.readUInt32LE(24), f.readUInt16LE(34)]).toEqual([1, 1, 48000, 16]);
    expect(f.readUInt32LE(40)).toBe(campioni.length * 2);
    expect(f.length).toBe(44 + campioni.length * 2);
    expect(f.readUInt32LE(4)).toBe(f.length - 8);
  });

  it("ogni transizione ha il suo suono, tranne il taglio netto", () => {
    for (const uso of USI) expect(effettoPerUso(uso) === null, uso).toBe(uso === "taglio");
    for (const t of TRANSIZIONI) expect(effettoDi(t.id) === null, t.id).toBe(t.uso === "taglio");
    expect(effettoDi("non-esiste")).toBeNull();
  });
});
