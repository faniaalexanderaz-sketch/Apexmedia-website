import { test } from "node:test";
import assert from "node:assert/strict";
import { cartellone, insegna, titoloInsegna } from "../insegna.ts";

test("l'insegna ha sempre quattro righe e solo spettacoli non iniziati", () => {
  for (let h = 0; h < 24 * 40; h += 5) {
    const t = Date.parse("2026-12-10T00:00:00Z") + h * 3600e3;
    const righe = insegna(t).flatMap((b) => b.spettacoli);
    assert.equal(righe.length, 4);
    assert.ok(righe.every((s) => s.inizio > t));
  }
});

test("titolo dell'insegna: stasera, oggi, domani", () => {
  assert.equal(titoloInsegna(insegna(Date.parse("2026-12-16T10:00:00Z"))[0]), "Stasera");
  assert.equal(titoloInsegna(insegna(Date.parse("2026-12-19T10:00:00Z"))[0]), "Oggi");
  assert.equal(titoloInsegna(insegna(Date.parse("2026-12-16T22:00:00Z"))[0]), "Domani");
});

test("in cartellone ogni film compare una volta sola, dal più vicino", () => {
  const c = cartellone(Date.parse("2026-12-16T10:00:00Z"));
  assert.equal(new Set(c.map((x) => x.film)).size, c.length);
  assert.ok(c.length >= 8);
  for (let i = 1; i < c.length; i++) assert.ok(c[i].spettacoli[0].inizio >= c[i - 1].spettacoli[0].inizio);
});
