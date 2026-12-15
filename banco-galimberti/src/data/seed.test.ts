import { describe, expect, it } from "vitest";
import { generaSeed } from "./seed";
import { numeriMancanti } from "@/lib/fiscal/numerazione";
import { validaPiva, validaIban, validaCodiceDestinatario } from "@/lib/fiscal/validazioni";

describe("seed", () => {
  const adesso = new Date(2026, 11, 15, 17, 30);
  const d = generaSeed("2026-12-15", adesso);
  it("ha le quantità richieste", () => {
    expect(d.articoli).toHaveLength(80);
    expect(d.clienti).toHaveLength(25);
    expect(d.fatture).toHaveLength(40);
    expect(d.storico.length).toBeGreaterThan(60);
    console.log("scontrini dettaglio", d.scontrini.length, "storico giorni", d.storico.length, "KB", Math.round(JSON.stringify(d).length / 1024));
    console.log("stati", d.fatture.map((f) => f.stato + (f.incasso ? "+" : "")).join(" "));
  });
  it("dati fiscali validi e numerazione senza buchi", () => {
    for (const c of d.clienti) {
      expect(validaPiva(c.piva)).toBeNull();
      expect(validaCodiceDestinatario(c.codiceDestinatario, c.pec)).toBeNull();
    }
    expect(validaPiva(d.negozio.piva)).toBeNull();
    expect(validaIban(d.negozio.iban)).toBeNull();
    expect(numeriMancanti(d.fatture, 2026)).toEqual([]);
    const em = d.fatture.filter((f) => f.numero !== null).sort((a, b) => a.numero! - b.numero!);
    for (let i = 1; i < em.length; i++) if (em[i].anno === em[i - 1].anno) expect(em[i].data >= em[i - 1].data).toBe(true);
  });
  it("nessuno scontrino nel futuro", () => {
    expect(d.scontrini.every((s) => new Date(s.quando) <= adesso)).toBe(true);
  });
});
