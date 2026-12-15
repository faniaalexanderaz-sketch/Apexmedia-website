import { describe, expect, it } from "vitest";
import { generaSeed } from "@/data/seed";
import { fatturaXml } from "./fatturapa";
import { DOMParser } from "@xmldom/xmldom";

describe("FatturaPA", () => {
  const d = generaSeed("2026-12-15", new Date(2026, 11, 15, 17));
  it("produce XML ben formato con header, body e DEMO", () => {
    for (const f of d.fatture.filter((x) => x.numero !== null)) {
      const c = d.clienti.find((x) => x.id === f.clienteId)!;
      const xml = fatturaXml(f, d.negozio, c);
      const errori: string[] = [];
      const doc = new DOMParser({ onError: (_l: string, m: string) => errori.push(m) }).parseFromString(xml, "text/xml");
      expect(errori).toEqual([]);
      expect(doc.getElementsByTagName("FatturaElettronicaHeader").length).toBe(1);
      expect(doc.getElementsByTagName("FatturaElettronicaBody").length).toBe(1);
      expect(xml).toContain("DEMO – documento senza valore fiscale");
    }
  });
});
