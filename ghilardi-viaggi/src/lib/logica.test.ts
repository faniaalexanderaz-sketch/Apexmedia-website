import { describe, expect, it } from "vitest";
import { DURATA, fine, giorniUtili, orari, orariPrevisti } from "./agenda";
import { codice, seme } from "./codice";
import { euro, dataLunga, aISO, daISO } from "./formati";
import { creaICS } from "./ics";
import { BOZZA_VUOTA, errori, rispostaEntro } from "./preventivo";
import { quoteDate, quoteLibere, totali } from "./lista";
import { LISTA_NOZZE, VIAGGI, PARTENZE } from "@data/viaggi";
import { PAGINE, SEZIONI } from "@data/pagine";

describe("formati", () => {
  it("scrive gli importi all'italiana", () => {
    expect(euro(4290)).toBe("4.290 €");
    expect(euro(80)).toBe("80 €");
  });
  it("le date ISO fanno il giro completo", () => {
    expect(aISO(daISO("2027-04-12"))).toBe("2027-04-12");
    expect(dataLunga("2027-04-12")).toBe("lunedì 12 aprile 2027");
  });
});

describe("codici", () => {
  it("hanno prefisso e sei caratteri senza lettere ambigue", () => {
    const c = codice("P", seme("prova"));
    expect(c).toMatch(/^GV-P-[A-HJ-NP-Z2-9]{6}$/);
  });
  it("lo stesso seme dà lo stesso risultato", () => {
    expect(codice("A", seme("x"))).toBe(codice("A", seme("x")));
  });
});

describe("agenda", () => {
  it("Laura non riceve il lunedì, Stefano sì", () => {
    expect(orariPrevisti("laura", "agenzia", "2027-01-11")).toHaveLength(0);
    expect(orariPrevisti("stefano", "agenzia", "2027-01-11").length).toBeGreaterThan(6);
  });
  it("nessuno riceve la domenica", () => {
    for (const c of ["laura", "stefano", "martina"] as const) {
      expect(orariPrevisti(c, "agenzia", "2027-01-10")).toHaveLength(0);
      expect(orariPrevisti(c, "video", "2027-01-10")).toHaveLength(0);
    }
  });
  it("gli orari stanno dentro le fasce e durano 45 minuti", () => {
    const o = orariPrevisti("martina", "video", "2027-01-11");
    expect(o).toEqual(["18:00", "18:45", "19:30"]);
    expect(fine("19:30")).toBe("20:15");
    expect(DURATA).toBe(45);
  });
  it("un orario prenotato qui non è più libero", () => {
    const adesso = new Date(2027, 0, 4, 8, 0);
    const prima = orari("stefano", "agenzia", "2027-01-12", [], adesso);
    const libero = prima.find((x) => x.libero)!;
    const dopo = orari("stefano", "agenzia", "2027-01-12", [libero.ora], adesso);
    expect(dopo.find((x) => x.ora === libero.ora)!.libero).toBe(false);
  });
  it("gli orari già passati non si possono scegliere", () => {
    const adesso = new Date(2027, 0, 12, 16, 0);
    const o = orari("stefano", "agenzia", "2027-01-12", [], adesso);
    expect(o.filter((x) => x.ora < "17:00").every((x) => !x.libero)).toBe(true);
  });
  it("propone solo giorni in cui il consulente riceve", () => {
    const g = giorniUtili("laura", "video", new Date(2027, 0, 4, 9, 0), 4);
    expect(g).toHaveLength(4);
    expect(g.every((iso) => daISO(iso).getDay() === 4)).toBe(true);
  });
});

describe("ics", () => {
  const testo = creaICS(
    { codice: "GV-A-ABC234", titolo: "Colloquio, Ghilardi Viaggi", descrizione: "Con Laura Ghilardi; portare i passaporti", luogo: "Piazza Garibaldi 31, Alessandria", data: "2027-01-14", inizio: "09:30", fine: "10:15" },
    new Date(Date.UTC(2026, 11, 17, 10, 0, 0)),
  );
  it("ha inizio e fine nell'ora di Roma", () => {
    expect(testo).toContain("DTSTART;TZID=Europe/Rome:20270114T093000");
    expect(testo).toContain("DTEND;TZID=Europe/Rome:20270114T101500");
  });
  it("protegge virgole e punti e virgola, righe entro 75 caratteri", () => {
    expect(testo).toContain("SUMMARY:Colloquio\\, Ghilardi Viaggi");
    expect(testo).toContain("Laura Ghilardi\\; portare");
    expect(testo.split("\r\n").every((r) => r.length <= 75)).toBe(true);
  });
});

describe("preventivo", () => {
  it("senza destinazione il primo passo non passa", () => {
    expect(errori(BOZZA_VUOTA, 0).destinazione).toBeTruthy();
    expect(errori({ ...BOZZA_VUOTA, destinazione: "consiglio" }, 0)).toEqual({});
  });
  it("ai contatti basta un recapito valido più il consenso", () => {
    const b = { ...BOZZA_VUOTA, nome: "Anna Verdi", telefono: "0131 000 111", consenso: true };
    expect(errori(b, 5)).toEqual({});
    expect(errori({ ...b, telefono: "", email: "anna@" }, 5).email).toBeTruthy();
  });
  it("48 ore lavorative da venerdì alle 10 arrivano a martedì alle 10", () => {
    const r = rispostaEntro(new Date(2027, 0, 8, 10, 0));
    expect(r.getDay()).toBe(2);
    expect(r.getHours()).toBe(10);
  });
});

describe("lista nozze", () => {
  const voci = [...LISTA_NOZZE.voci];
  it("le quote date non superano mai quelle della voce", () => {
    const c = [{ codice: "x", voce: "treno", quote: 5, nome: "a", messaggio: "", quando: "" }];
    expect(quoteDate(voci.find((v) => v.id === "treno")!, c)).toBe(2);
    expect(quoteLibere(voci.find((v) => v.id === "treno")!, c)).toBe(0);
  });
  it("il raccolto cresce con un contributo", () => {
    const prima = totali(voci, []);
    const dopo = totali(voci, [{ codice: "x", voce: "cena", quote: 2, nome: "a", messaggio: "", quando: "" }]);
    expect(dopo.raccolto - prima.raccolto).toBe(90);
    expect(prima.percento).toBeGreaterThan(0);
  });
});

describe("dati", () => {
  it("8 viaggi, ogni itinerario ha tanti giorni quanti ne dichiara", () => {
    expect(VIAGGI).toHaveLength(8);
    for (const v of VIAGGI) expect(v.itinerario).toHaveLength(v.giorni);
  });
  it("quattro viaggi per pagina di visti", () => {
    expect(VIAGGI.filter((v) => v.gruppo === "a")).toHaveLength(4);
    expect(VIAGGI.filter((v) => v.gruppo === "b")).toHaveLength(4);
  });
  it("le partenze rimandano a viaggi esistenti e i posti tornano", () => {
    for (const p of PARTENZE) {
      expect(VIAGGI.some((v) => v.slug === p.viaggio)).toBe(true);
      expect(p.liberi).toBeLessThanOrEqual(p.posti);
    }
  });
  it("18 pagine, pari, e ogni linguetta porta a una pagina di sinistra", () => {
    expect(PAGINE.length).toBe(18);
    for (const s of SEZIONI) expect(PAGINE.findIndex((p) => p.id === s.pagina) % 2).toBe(0);
  });
});
