import { describe, expect, it } from "vitest";
import { componi, liberi, tratti, slot, codice, oreA, chiusoIl, prossimiGiorni } from "@/lib/agenda";
import { scheda } from "@/lib/colore";
import { STYLIST } from "@data/stylist";

const giornata = [{ da: 9 * 60, a: 19 * 60 }];

describe("componi: durata e prezzo", () => {
  it("la piega cambia con la lunghezza", () => {
    expect(componi(["piega"], "corti")).toMatchObject({ prezzo: 22, totale: 35, attivo: 35 });
    expect(componi(["piega"], "lunghi")).toMatchObject({ prezzo: 30, totale: 50 });
  });

  it("colore + piega: lavorazione → posa → lavaggio → piega, un solo lavaggio", () => {
    const c = componi(["piega", "colore"], "medi");
    expect(c.fasi.map((f) => f.tipo)).toEqual(["lavorazione", "posa", "lavaggio", "piega"]);
    expect(c.fasi.map((f) => f.min)).toEqual([25, 35, 10, 30]);
    expect(c.totale).toBe(100);
    expect(c.attivo).toBe(65);
    expect(c.prezzo).toBe(55 + 26);
    expect(c.daPreventivo).toBe(true);
  });

  it("taglio + piega non lava due volte e non asciuga due volte", () => {
    const c = componi(["taglio-donna", "piega"], "medi");
    expect(c.fasi.map((f) => f.tipo)).toEqual(["lavaggio", "lavorazione", "piega"]);
    expect(c.totale).toBe(10 + 35 + 30);
    expect(c.prezzo).toBe(42 + 26);
  });

  it("balayage lunghi con ricostruzione e piega", () => {
    const c = componi(["balayage", "ricostruzione", "piega"], "lunghi");
    expect(c.fasi.map((f) => f.tipo)).toEqual(["lavorazione", "posa", "lavaggio", "lavorazione", "posa", "lavaggio", "piega"]);
    expect(c.prezzo).toBe(180 + 35 + 30);
    expect(c.totale).toBe(90 + 40 + 15 + 10 + 15 + 5 + 40);
  });
});

describe("liberi: i tempi di posa liberano lo stylist", () => {
  const colore = componi(["colore"], "corti"); // 20 lavorazione, 35 posa, 10 lavaggio
  const impegniColore = tratti(colore.fasi, 10 * 60).filter((t) => t.tipo !== "posa");

  it("una piega entra durante la posa del colore delle 10:00", () => {
    const piega = componi(["piega"], "corti").fasi; // 35 minuti attivi
    const ok = liberi(impegniColore, giornata, piega, { passo: 5 });
    expect(ok).toContain(10 * 60 + 20); // 10:20 → 10:55, la posa finisce alle 10:55
    expect(ok).not.toContain(10 * 60 + 30); // finirebbe alle 11:05, durante il lavaggio
    expect(ok).not.toContain(10 * 60); // mani occupate sull'applicazione
  });

  it("un taglio di un'ora invece non ci sta nella posa", () => {
    const taglio = componi(["taglio-donna"], "medi").fasi; // 65 minuti attivi
    const ok = liberi(impegniColore, giornata, taglio);
    expect(ok.filter((m) => m > 9 * 60 + 15 && m < 11 * 60 + 5)).toEqual([]);
  });

  it("due colori si incastrano: il secondo si applica durante la posa del primo", () => {
    const ok = liberi(impegniColore, giornata, colore.fasi, { passo: 5 });
    expect(ok).toContain(10 * 60 + 20); // applicazione 10:20–10:40, lavaggio 11:15–11:25
  });

  it("la posa può cadere nella pausa pranzo, le mani no", () => {
    const turni = [{ da: 9 * 60, a: 13 * 60 }, { da: 14 * 60, a: 19 * 60 }];
    const fasi = [{ tipo: "lavorazione" as const, min: 30 }, { tipo: "posa" as const, min: 60 }, { tipo: "lavaggio" as const, min: 15 }];
    const ok = liberi([], turni, fasi);
    expect(ok).toContain(12 * 60 + 30); // mani 12:30–13:00, posa nella pausa, lavaggio alle 14:00
    expect(ok).not.toContain(12 * 60 + 45); // l'applicazione finirebbe nella pausa
    expect(ok).not.toContain(12 * 60 + 15); // il lavaggio cadrebbe alle 13:45, in pausa
  });

  it("niente oltre la chiusura e rispetta il minimo", () => {
    const ok = liberi([], giornata, componi(["piega"], "lunghi").fasi, { minimo: 15 * 60 });
    expect(Math.min(...ok)).toBe(15 * 60);
    expect(Math.max(...ok) + 50).toBeLessThanOrEqual(19 * 60);
  });
});

describe("agenda finta", () => {
  const ora = { data: "2026-12-15", giorno: 2, minuti: 8 * 60 };
  it("domenica, lunedì e Natale sono chiusi", () => {
    expect(chiusoIl("2026-12-20")).toBe(true);
    expect(chiusoIl("2026-12-21")).toBe(true);
    expect(chiusoIl("2026-12-25")).toBe(true);
    expect(chiusoIl("2026-12-17")).toBe(false);
    expect(prossimiGiorni(ora, 7).filter((g) => g.chiuso).map((g) => g.data)).toEqual(["2026-12-20", "2026-12-21"]);
    expect(slot("primo", "2026-12-20", componi(["piega"], "medi").fasi, [], ora)).toEqual([]);
  });

  it("gli slot sono diversi per stylist", () => {
    const fasi = componi(["piega"], "medi").fasi;
    const g = slot("giulia", "2026-12-17", fasi, [], ora).map((s) => s.inizio);
    const m = slot("marco", "2026-12-17", fasi, [], ora).map((s) => s.inizio);
    expect(g).not.toEqual(m);
    expect(Math.min(...m)).toBeGreaterThanOrEqual(13 * 60); // il giovedì Marco entra alle 13
  });

  it("uno slot prenotato poi risulta occupato", () => {
    const fasi = componi(["taglio-donna"], "medi").fasi;
    const prima = slot("marco", "2026-12-18", fasi, [], ora);
    const p = prima[0];
    const mie = [{ codice: "X", stylist: "marco" as const, data: "2026-12-18", inizio: p.inizio, fasi, servizi: ["taglio-donna"], lunghezza: "medi" as const, prezzo: 42, nome: "A", telefono: "3331234567", creata: 0 }];
    const dopo = slot("marco", "2026-12-18", fasi, mie, ora).map((s) => s.inizio);
    expect(dopo).not.toContain(p.inizio);
  });

  it("il giovedì si chiude alle 21", () => {
    const fasi = componi(["piega"], "corti").fasi;
    const tutti = STYLIST.flatMap((s) => slot(s.id, "2026-12-17", fasi, [], ora).map((x) => x.inizio));
    expect(Math.max(...tutti) + 35).toBeLessThanOrEqual(21 * 60);
  });

  it("ore all'appuntamento e codice", () => {
    expect(oreA("2026-12-17", 10 * 60, ora)).toBe(50);
    expect(codice("abc")).toMatch(/^N9-[A-Z0-9]{5}$/);
  });
});

describe("trova il tuo colore", () => {
  it("da castano scuro a biondo cenere: 2 sedute con il pieno", () => {
    const s = scheda("castano-scuro", "cenere", "pieno", "medi");
    expect(s.sedute).toBe(2);
    expect(s.frase).toContain("Da castano scuro a biondo cenere");
    expect(s.servizi).toContain("schiaritura");
    expect(s.servizi).toContain("ricostruzione");
  });
  it("il balayage verso un tono più scuro avvisa", () => {
    expect(scheda("biondo", "cioccolato", "balayage", "medi").avviso).toBeTruthy();
  });
  it("i prezzi crescono con la lunghezza", () => {
    const p = scheda("castano-chiaro", "miele", "balayage", "medi").prezzi;
    expect(p[0].da).toBeLessThan(p[1].da);
    expect(p[1].da).toBeLessThan(p[2].da);
  });
});
