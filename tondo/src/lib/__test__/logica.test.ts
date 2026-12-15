import { describe, expect, it } from "vitest";
import { INGREDIENTI, MAX_INGREDIENTI, ingrediente } from "@/data/ingredienti";
import { MENU, voceMenu } from "@/data/menu";
import { ZONE } from "@/data/zone";
import { calcolaTotali, contaPizze, scontoPizzaGratis, subtotale, type Riga } from "../carrello";
import { faseAttuale, spintaPerProssimaFase } from "../ordini";
import { alternaIngrediente, avvisi, dettaglioPrezzo, prezzoPizza, puoAggiungere, RICETTA_VUOTA } from "../pizza";
import { proposta, seme } from "../pizzaiolo";
import { euro } from "../soldi";
import { calcolaFasce, oraRoma, statoLocale } from "../tempo";
import { aggiungiTimbri, generaCodice, TESSERA_VUOTA, timbriDaOrdine, verificaCodice } from "../timbri";
import { trovaZona } from "../zone";

const z = (id: "z1" | "z2" | "z3") => ZONE.find((x) => x.id === id)!;
const menu = (voceId: string, qta = 1): Riga => ({ id: voceId, tipo: "menu", voceId, qta, note: "" });

describe("soldi", () => {
  it("formatta in euro con la virgola", () => {
    expect(euro(700)).toBe("7,00 €");
    expect(euro(1255)).toBe("12,55 €");
    expect(euro(5)).toBe("0,05 €");
    expect(euro(150, { segno: true })).toBe("+1,50 €");
  });
});

describe("prezzo della pizza composta", () => {
  it("da zero: base + impasto + ingredienti + finiture, al centesimo", () => {
    const r = { impasto: "multicereali" as const, base: "bianca" as const, ingredienti: ["bufala", "crudo", "capperi"], finiture: ["olio" as const, "basilico" as const] };
    // 650 base bianca + 150 multicereali + 250 bufala + 250 crudo + 100 capperi + 50 olio + 0 basilico
    expect(prezzoPizza({ ricetta: r })).toBe(1450);
    const d = dettaglioPrezzo({ ricetta: r });
    expect(d.voci.reduce((s, v) => s + v.importo, 0)).toBe(d.totale);
  });

  it("una margherita composta a mano costa come quella del menu", () => {
    expect(prezzoPizza({ ricetta: { ...RICETTA_VUOTA, ingredienti: ["fior-di-latte"], finiture: ["basilico"] } })).toBe(700);
  });

  it("da una pizza del menu: prezzo del menu + solo le aggiunte, togliere non scala", () => {
    const nebbia = voceMenu("nebbia")!;
    const r = { ...nebbia.ricetta!, ingredienti: ["fior-di-latte", "salsiccia", "nocciole", "gorgonzola"] }; // tolta salvia, +gorgonzola
    const d = dettaglioPrezzo({ ricetta: r, origine: "nebbia" });
    expect(d.totale).toBe(1200 + 200);
    expect(d.voci.some((v) => v.tipo === "tolto" && v.etichetta === "Senza salvia fritta")).toBe(true);
  });

  it("da menu: cambiare impasto o base costa solo la differenza in più", () => {
    const m = voceMenu("margherita")!;
    expect(prezzoPizza({ ricetta: { ...m.ricetta!, impasto: "multicereali" }, origine: "margherita" })).toBe(850);
    expect(prezzoPizza({ ricetta: { ...m.ricetta!, base: "zucca" }, origine: "margherita" })).toBe(800);
    const bagna = voceMenu("bagna")!; // integrale → classico: non scende
    expect(prezzoPizza({ ricetta: { ...bagna.ricetta!, impasto: "classico" }, origine: "bagna" })).toBe(1250);
  });

  it("il menu rispetta i prezzi del brief", () => {
    expect(voceMenu("margherita")!.prezzo).toBe(700);
    for (const v of MENU.filter((x) => x.categoria === "stagione")) {
      expect(v.prezzo).toBeGreaterThanOrEqual(1000);
      expect(v.prezzo).toBeLessThanOrEqual(1300);
    }
    for (const i of INGREDIENTI) {
      expect(i.prezzo).toBeGreaterThanOrEqual(100);
      expect(i.prezzo).toBeLessThanOrEqual(250);
    }
  });

  it("tutte le ricette del menu usano ingredienti che esistono e stanno nel limite", () => {
    for (const v of MENU) {
      if (!v.ricetta) continue;
      expect(v.ricetta.ingredienti.length).toBeLessThanOrEqual(MAX_INGREDIENTI);
      for (const id of v.ricetta.ingredienti) expect(ingrediente(id), `${v.id}: ${id}`).toBeDefined();
    }
  });
});

describe("limite di 6 ingredienti", () => {
  it("al settimo dice di no, con il messaggio giusto", () => {
    let r = RICETTA_VUOTA;
    for (const id of ["fior-di-latte", "crudo", "funghi", "olive", "capperi", "carciofi"]) r = alternaIngrediente(r, id);
    expect(r.ingredienti).toHaveLength(6);
    const esito = puoAggiungere(r, "salsiccia");
    expect(esito).toEqual({ ok: false, motivo: "Sei ingredienti bastano, fidati del pizzaiolo." });
    expect(alternaIngrediente(r, "salsiccia").ingredienti).toHaveLength(6);
    // togliere si può sempre
    expect(alternaIngrediente(r, "olive").ingredienti).toHaveLength(5);
  });

  it("l'ananas si può, ma con commento", () => {
    const a = avvisi({ ...RICETTA_VUOTA, ingredienti: ["ananas"] });
    expect(a.map((x) => x.testo)).toContain("Lo facciamo. Non lo diciamo a nessuno.");
  });
});

describe("carrello, sconti e consegna", () => {
  const righe = [menu("margherita", 2), menu("nebbia"), menu("chinotto", 2)];

  it("subtotale e pizze contate (le bibite no)", () => {
    expect(subtotale(righe)).toBe(700 * 2 + 1200 + 300 * 2);
    expect(contaPizze(righe)).toBe(3);
  });

  it("consegna 2,50 sotto i 30 €, e quanto manca", () => {
    const t = calcolaTotali({ righe, modalita: "consegna", zona: z("z1") });
    expect(t.subtotale).toBe(3200);
    expect(t.consegna).toBe(0);
    const poco = calcolaTotali({ righe: [menu("margherita"), menu("diavola"), menu("crocche")], modalita: "consegna", zona: z("z1") });
    expect(poco.subtotale).toBe(700 + 850 + 350);
    expect(poco.consegna).toBe(250);
    expect(poco.mancanoPerGratis).toBe(3000 - 1900);
    expect(poco.totale).toBe(1900 + 250);
  });

  it("le zone cambiano il costo", () => {
    const r = [menu("margherita")];
    expect(calcolaTotali({ righe: r, modalita: "consegna", zona: z("z2") }).consegna).toBe(350);
    const z3 = calcolaTotali({ righe: r, modalita: "consegna", zona: z("z3") });
    expect(z3.consegna).toBe(450);
    expect(z3.mancanoPerMinimo).toBe(2000 - 700);
  });

  it("asporto: niente consegna", () => {
    expect(calcolaTotali({ righe: [menu("margherita")], modalita: "asporto" }).totale).toBe(700);
  });

  it("pizza gratis: scala la pizza più cara, una sola, e la soglia si conta dopo lo sconto", () => {
    expect(scontoPizzaGratis(righe)).toBe(1200);
    const t = calcolaTotali({ righe, modalita: "consegna", zona: z("z1"), pizzaGratis: true });
    expect(t.sconto).toBe(1200);
    expect(t.consegna).toBe(250); // 3200 - 1200 = 2000 < 30 €
    expect(t.totale).toBe(2000 + 250);
    // Pizza composta in carrello: conta il suo prezzo calcolato
    const composta: Riga = { id: "x", tipo: "pizza", qta: 1, note: "", pizza: { nome: "Mia", ricetta: { ...RICETTA_VUOTA, ingredienti: ["bufala", "crudo", "burrata"] } } };
    expect(scontoPizzaGratis([menu("margherita"), composta])).toBe(550 + 750);
    expect(scontoPizzaGratis([menu("chinotto")])).toBe(0);
  });
});

describe("timbri", () => {
  it("dieci timbri fanno una pizza gratis e si riparte con gli avanzi", () => {
    let n = 0;
    const codice = () => `TONDO-T${++n}`;
    let { stato } = aggiungiTimbri(TESSERA_VUOTA, 7, codice);
    expect(stato.timbri).toBe(7);
    expect(stato.codici).toHaveLength(0);
    const r = aggiungiTimbri(stato, 5, codice);
    stato = r.stato;
    expect(stato.timbri).toBe(2);
    expect(stato.totali).toBe(12);
    expect(r.nuoviCodici.map((c) => c.codice)).toEqual(["TONDO-T1"]);
    expect(aggiungiTimbri(TESSERA_VUOTA, 23, codice).stato.codici).toHaveLength(2);
  });

  it("la pizza gratis non timbra", () => {
    expect(timbriDaOrdine(3, true)).toBe(2);
    expect(timbriDaOrdine(3, false)).toBe(3);
    expect(timbriDaOrdine(0, true)).toBe(0);
  });

  it("verifica del codice: valido, già usato, inesistente, senza pizze", () => {
    const codici = [{ codice: "TONDO-AB23", creato: 0, usato: false }, { codice: "TONDO-ZZ99", creato: 0, usato: true }];
    expect(verificaCodice(" tondo ab23 ", codici, 1)).toEqual({ ok: true, codice: "TONDO-AB23" });
    expect(verificaCodice("ab23", codici, 1).ok).toBe(true);
    expect(verificaCodice("TONDO-ZZ99", codici, 1).ok).toBe(false);
    expect(verificaCodice("TONDO-NOPE", codici, 1).ok).toBe(false);
    expect(verificaCodice("TONDO-AB23", codici, 0).ok).toBe(false);
    expect(generaCodice(seme(4))).toMatch(/^TONDO-[A-HJ-NP-Z2-9]{4}$/);
  });
});

describe("zone di consegna", () => {
  it("riconosce quartieri, frazioni e CAP", () => {
    const c = trovaZona("borgo rovereto");
    expect(c.stato === "ok" && c.zona.id).toBe("z1");
    const s = trovaZona("spinetta");
    expect(s.stato === "ok" && s.zona.id).toBe("z3");
    expect(trovaZona("15121").stato).toBe("serve-quartiere");
    const f = trovaZona("15122");
    expect(f.stato === "ok" && f.zona.id).toBe("z3");
    expect(trovaZona("20121").stato).toBe("fuori");
    expect(trovaZona("Cristò").stato).toBe("ok");
  });
});

describe("orari e forno", () => {
  // 15/12/2026 è un martedì
  const at = (iso: string) => oraRoma(new Date(iso));

  it("badge aperto/chiuso", () => {
    expect(statoLocale(at("2026-12-15T20:00:00+01:00")).aperto).toBe(true);
    expect(statoLocale(at("2026-12-14T20:00:00+01:00")).testo).toBe("Chiusi · riapriamo domani alle 18:30");
    expect(statoLocale(at("2026-12-15T12:00:00+01:00")).testo).toBe("Chiusi · riapriamo stasera alle 18:30");
    expect(statoLocale(at("2026-12-13T23:30:00+01:00")).testo).toBe("Chiusi · riapriamo martedì alle 18:30");
    // venerdì fino alle 23:30
    expect(statoLocale(at("2026-12-18T23:15:00+01:00")).aperto).toBe(true);
    expect(statoLocale(at("2026-12-17T23:15:00+01:00")).aperto).toBe(false);
  });

  it("fasce da 15 minuti, le 20:30 sono piene e disabilitate", () => {
    const f = calcolaFasce(at("2026-12-15T12:00:00+01:00"), 35, 2);
    expect(f.servizio.etichetta).toBe("stasera");
    expect(f.fasce[0].etichetta).toBe("19:15");
    expect(f.fasce.at(-1)!.etichetta).toBe("22:45");
    const piena = f.fasce.find((x) => x.etichetta === "20:30")!;
    expect(piena.piena).toBe(true);
    expect(f.fasce.every((x) => x.minuti % 15 === 0)).toBe(true);
    expect(f.fasce[f.primaPossibile].piena).toBe(false);
  });

  it("un ordine grosso trova piene anche le fasce con pochi posti", () => {
    const poche = calcolaFasce(at("2026-12-15T12:00:00+01:00"), 20, 1).fasce.filter((x) => !x.piena).length;
    const tante = calcolaFasce(at("2026-12-15T12:00:00+01:00"), 20, 9).fasce.filter((x) => !x.piena).length;
    expect(tante).toBeLessThan(poche);
  });

  it("di lunedì si ordina per martedì", () => {
    const f = calcolaFasce(at("2026-12-14T20:00:00+01:00"), 20, 1);
    expect(f.servizio.etichetta).toBe("domani");
    expect(f.fasce[0].etichetta).toBe("19:00");
  });
});

describe("tracking", () => {
  it("avanza fino a consegnato, anche a spinte", () => {
    const o = { creato: 0, spinta: 0 };
    expect(faseAttuale(o, 0)).toBe(0);
    expect(faseAttuale(o, 61_000)).toBe(4);
    let spinta = 0;
    for (let i = 0; i < 4; i++) spinta += spintaPerProssimaFase({ creato: 0, spinta }, 0);
    expect(faseAttuale({ creato: 0, spinta }, 0)).toBe(4);
  });
});

describe("pizzaiolo", () => {
  it("propone combinazioni sensate: 2–6 ingredienti, niente abbinamenti sconsigliati, base di stagione", () => {
    for (let i = 1; i < 400; i++) {
      const mese = (i % 12) + 1;
      const p = proposta(mese, seme(i));
      expect(p.ricetta.ingredienti.length).toBeGreaterThanOrEqual(2);
      expect(p.ricetta.ingredienti.length).toBeLessThanOrEqual(MAX_INGREDIENTI);
      expect(new Set(p.ricetta.ingredienti).size).toBe(p.ricetta.ingredienti.length);
      for (const id of p.ricetta.ingredienti) expect(ingrediente(id)).toBeDefined();
      expect(avvisi(p.ricetta).filter((a) => a.tono === "ironia")).toEqual([]);
      if (![10, 11, 12, 1, 2].includes(mese)) expect(p.ricetta.base).not.toBe("zucca");
      expect(p.nome.length).toBeGreaterThan(2);
    }
  });
});
