import { describe, expect, it } from "vitest";
import { calcolaMatch, SOGLIA_FORTE } from "./match";
import type { Criteri, Immobile } from "./tipi";

const casa = (p: Partial<Immobile> = {}): Immobile => ({
  id: "i1", rif: "TC-0001", contratto: "vendita", tipologia: "Appartamento", indirizzo: "Via Milano 41", zona: "Centro",
  prezzo: 165000, storicoPrezzi: [], mq: 95, locali: 3, bagni: 1, piano: 2, pianiEdificio: 5, ascensore: true, box: false,
  giardino: false, balcone: true, classe: "D", speseCondominio: 90, anno: 1968, riscaldamento: "centralizzato", descrizione: "",
  foto: [], agenteId: "chiara", proprietarioId: "c1", mandato: { tipo: "esclusiva", inizio: "2026-09-01", scadenza: "2027-03-01" },
  stato: "disponibile", pubblicatoIl: "2026-09-02", mappa: { x: 0, y: 0 }, ...p,
});

const cerca = (p: Partial<Criteri> = {}): Criteri => ({
  contratto: "vendita", zone: ["Centro"], budgetMax: 170000, mqMin: 90, localiMin: 3, piano: "qualsiasi",
  ascensore: false, box: false, giardino: false, classeMin: null, ...p,
});

describe("calcolaMatch", () => {
  it("dà 100% quando tutti i criteri sono rispettati", () => {
    const r = calcolaMatch(cerca(), casa())!;
    expect(r.punteggio).toBe(100);
    expect(r.motivi.every((m) => m.esito === "ok")).toBe(true);
  });

  it("non fa match tra vendita e affitto", () => {
    expect(calcolaMatch(cerca({ contratto: "affitto" }), casa())).toBeNull();
  });

  it("segna il budget sforato di poco come 'quasi' con la percentuale", () => {
    const r = calcolaMatch(cerca({ budgetMax: 160000 }), casa({ prezzo: 166400 }))!;
    const budget = r.motivi.find((m) => m.criterio === "budget")!;
    expect(budget.esito).toBe("quasi");
    expect(budget.etichetta).toBe("Budget +4%");
    expect(r.punteggio).toBeLessThan(100);
    expect(r.punteggio).toBeGreaterThanOrEqual(SOGLIA_FORTE);
  });

  it("non supera il 50% se il prezzo è oltre il budget di più del 10%", () => {
    const r = calcolaMatch(cerca({ budgetMax: 140000 }), casa({ prezzo: 190000 }))!;
    expect(r.motivi.find((m) => m.criterio === "budget")!.esito).toBe("no");
    expect(r.punteggio).toBeLessThanOrEqual(50);
  });

  it("considera 'quasi' un quartiere confinante e 'no' uno lontano", () => {
    const vicino = calcolaMatch(cerca(), casa({ zona: "Orti" }))!;
    const lontano = calcolaMatch(cerca(), casa({ zona: "Spinetta" }))!;
    expect(vicino.motivi.find((m) => m.criterio === "zona")!.esito).toBe("quasi");
    expect(lontano.motivi.find((m) => m.criterio === "zona")!.esito).toBe("no");
    expect(lontano.punteggio).toBeLessThanOrEqual(60);
    expect(vicino.punteggio).toBeGreaterThan(lontano.punteggio);
  });

  it("cambia davvero quando cambiano i criteri dell'acquirente", () => {
    const i = casa({ box: false, giardino: false, classe: "F" });
    const prima = calcolaMatch(cerca(), i)!.punteggio;
    const dopo = calcolaMatch(cerca({ box: true, giardino: true, classeMin: "C" }), i)!.punteggio;
    expect(dopo).toBeLessThan(prima);
  });

  it("tratta l'ascensore come 'quasi' al primo piano e 'no' ai piani alti", () => {
    const basso = calcolaMatch(cerca({ ascensore: true }), casa({ ascensore: false, piano: 1 }))!;
    const alto = calcolaMatch(cerca({ ascensore: true }), casa({ ascensore: false, piano: 4 }))!;
    expect(basso.motivi.find((m) => m.criterio === "ascensore")!.esito).toBe("quasi");
    expect(alto.motivi.find((m) => m.criterio === "ascensore")!.esito).toBe("no");
  });

  it("mette per primi i criteri mancanti, poi i quasi, poi quelli rispettati", () => {
    const r = calcolaMatch(cerca({ box: true, mqMin: 100 }), casa({ mq: 92 }))!;
    const esiti = r.motivi.map((m) => m.esito);
    expect(esiti[0]).toBe("no");
    expect(esiti.indexOf("quasi")).toBeGreaterThan(esiti.lastIndexOf("no"));
    expect(esiti.indexOf("ok")).toBeGreaterThan(esiti.lastIndexOf("quasi"));
  });

  it("non propone mai una casa troppo piccola anche se il resto torna", () => {
    const r = calcolaMatch(cerca({ mqMin: 90 }), casa({ mq: 55, locali: 2 }))!;
    expect(r.punteggio).toBeLessThanOrEqual(65);
    expect(r.punteggio).toBeLessThan(SOGLIA_FORTE);
  });

  it("ignora i criteri che l'acquirente non ha impostato", () => {
    const r = calcolaMatch(cerca({ zone: [], mqMin: 0, localiMin: 0 }), casa())!;
    expect(r.motivi.map((m) => m.criterio)).toEqual(["budget"]);
    expect(r.punteggio).toBe(100);
  });
});
