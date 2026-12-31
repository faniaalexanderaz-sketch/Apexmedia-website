/* npm test */
import assert from "node:assert/strict";
import { test } from "node:test";
import { offertaAttiva } from "@content/pacchetto-2027";
import { giorniLiberi, giornoDa, giornoPrenotabile, meseVicino, motivoChiuso, oggiRoma, orariLiberi, piuGiorni, settimane } from "../giorni";

const OGGI = "2026-12-31";

test("il primo giorno prenotabile dopo Capodanno è sabato 2 gennaio", () => {
  assert.equal(giorniLiberi(OGGI)[0], "2027-01-02");
  assert.equal(motivoChiuso("2027-01-01", OGGI), "festivo");
});
test("oggi e i giorni passati non si prenotano", () => {
  assert.equal(motivoChiuso(OGGI, OGGI), "passato");
  assert.equal(motivoChiuso("2026-12-30", OGGI), "passato");
});
test("si arriva a 60 giorni da oggi e non oltre", () => {
  assert.equal(piuGiorni(OGGI, 60), "2027-03-01");
  assert.ok(giornoPrenotabile("2027-03-01", OGGI));
  assert.equal(motivoChiuso("2027-03-02", OGGI), "lontano");
  assert.equal(giorniLiberi(OGGI).at(-1), "2027-03-01");
});
test("domeniche, Epifania e Pasquetta sono chiuse", () => {
  assert.equal(motivoChiuso("2027-01-10", OGGI), "domenica");
  assert.equal(motivoChiuso("2027-01-06", OGGI), "festivo");
  assert.equal(motivoChiuso("2027-03-29", "2027-03-01"), "festivo"); // Pasqua 2027: 28 marzo
  assert.equal(motivoChiuso("2027-04-26", "2027-04-01"), null);
});
test("date che non esistono", () => {
  assert.equal(motivoChiuso("2027-02-30", OGGI), "data");
  assert.equal(motivoChiuso("", OGGI), "data");
  assert.equal(giornoDa("2027-13-01"), null);
});
test("un orario preso sparisce, un giorno pieno anche", () => {
  const presi = new Set(["2027-01-02|11:00"]);
  assert.ok(!orariLiberi("2027-01-02", presi).includes("11:00"));
  assert.equal(orariLiberi("2027-01-02", presi).length, 6);
  const pieno = new Set(orariLiberi("2027-01-02", new Set()).map((o) => `2027-01-02|${o}`));
  assert.equal(giorniLiberi(OGGI, pieno)[0], "2027-01-04");
});
test("le settimane partono da lunedì", () => {
  const gen = settimane("2027-01");
  assert.deepEqual(gen[0], [null, null, null, null, "2027-01-01", "2027-01-02", "2027-01-03"]);
  assert.equal(gen.length, 5);
  assert.equal(settimane("2027-02").length, 4);
  assert.equal(settimane("2027-05").length, 6);
  assert.equal(meseVicino("2026-12", 1), "2027-01");
  assert.equal(meseVicino("2027-01", -1), "2026-12");
});
test("il giorno è quello di Roma, non quello del server", () => {
  assert.equal(oggiRoma(new Date("2027-01-11T23:30:00Z")), "2027-01-12");
  assert.equal(oggiRoma(new Date("2027-07-11T22:30:00Z")), "2027-07-12");
});
test("l'offerta finisce il 31 gennaio 2027 alle 23:59 di Roma", () => {
  assert.ok(offertaAttiva(new Date("2027-01-31T23:59:30+01:00")));
  assert.ok(!offertaAttiva(new Date("2027-02-01T00:00:00+01:00")));
});
