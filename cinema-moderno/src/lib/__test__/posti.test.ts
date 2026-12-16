import { test } from "node:test";
import assert from "node:assert/strict";
import { POSTI, occupati, vista } from "../posti.ts";
import { programma, prossimo, proiezioneDa } from "../programma.ts";
import { giornoDa, istante } from "../tempo.ts";

test("la sala ha 180 posti e 4 spazi carrozzina", () => {
  assert.equal(POSTI.length, 180);
  assert.equal(POSTI.filter((p) => p.carrozzina).length, 4);
});

test("i posti occupati sono stabili e mai sulle carrozzine", () => {
  const a = occupati("2026-12-16_2100"), b = occupati("2026-12-16_2100");
  assert.deepEqual([...a], [...b]);
  for (const id of ["L1", "L2", "L14", "L15"]) assert.ok(!a.has(id));
  assert.ok(a.size > 20 && a.size < 160);
});

test("il mercoledì c'è il cineforum alle 21", () => {
  const g = programma(giornoDa(2026, 12, 16), 1)[0];
  const cf = g.spettacoli.find((s) => s.tipo === "cineforum");
  assert.equal(cf?.ora, "21:00");
});

test("ora di Roma: 21:00 d'inverno è 20:00 UTC, d'estate 19:00", () => {
  assert.equal(new Date(istante(giornoDa(2026, 12, 16), "21:00")).toISOString(), "2026-12-16T20:00:00.000Z");
  assert.equal(new Date(istante(giornoDa(2027, 7, 1), "21:00")).toISOString(), "2027-07-01T19:00:00.000Z");
});

test("prossimo spettacolo e ricerca per id", () => {
  const adesso = Date.parse("2026-12-16T19:30:00Z"); // 20:30 a Roma
  const p = prossimo(adesso);
  assert.equal(p.ora, "21:00");
  assert.equal(proiezioneDa(p.id)?.film, p.film);
});

test("la vista dal posto ruota verso il centro", () => {
  assert.ok(Math.abs(vista({ r: 11, n: 8 }).ruota) < Math.abs(vista({ r: 0, n: 1 }).ruota));
});
