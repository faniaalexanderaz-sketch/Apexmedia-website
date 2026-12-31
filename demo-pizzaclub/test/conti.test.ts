import { describe, expect, it } from "vitest";
import { APERTI, apertoIl, orariPrenotabili, turni } from "@/data/locali";
import { giornoTranquillo, indice, periodo, prevedi, prevediTutti, totale, type Incasso } from "@/lib/conti";
import { orariLiberi } from "@/lib/orari";
import { genera } from "@/lib/seme";
import { istante, piuGiorni } from "@/lib/tempo";

const r = (locale_id: string, giorno: string, sala: number): Incasso => ({ locale_id, giorno, sala, asporto: 0, consegne: 0 });

describe("previsioni e confronti, contati a mano", () => {
  it("media degli ultimi 4 stessi giorni aperti", () => {
    const ix = indice([r("somma", "2027-01-08", 1000), r("somma", "2027-01-15", 2000), r("somma", "2027-01-22", 3000), r("somma", "2027-01-29", 6000), r("somma", "2027-01-01", 9999)]);
    expect(prevedi(ix, "somma", "2027-02-05", "2027-02-01")).toBe(3000); // (1000+2000+3000+6000)/4
  });
  it("salta i giorni chiusi e non usa oggi", () => {
    const ix = indice([r("somma", "2027-01-15", 1000), r("somma", "2027-01-29", 3000), r("somma", "2027-02-05", 90000)]);
    expect(prevedi(ix, "somma", "2027-02-05", "2027-02-05")).toBe(2000);
  });
  it("un locale chiuso non ha previsione, la rete somma gli aperti", () => {
    const ix = indice([r("somma", "2027-02-01", 500), r("magenta", "2027-02-01", 700)]);
    expect(prevedi(ix, "magenta", "2027-02-08", "2027-02-03")).toBeNull(); // lunedì
    expect(prevediTutti(ix, ["somma", "magenta"], "2027-02-08", "2027-02-03")).toBe(500);
  });
  it("il confronto è a parità di aperture", () => {
    const ix = indice([r("somma", "2027-02-08", 1200), r("somma", "2027-02-07", 1200), r("somma", "2027-02-01", 1000)]);
    const p = periodo(ix, ["somma"], "2027-02-08", 7);
    expect([p.totale, p.aperture]).toEqual([2400, 2]);
    expect(p.prima).toBeCloseTo(0.2);
  });
  it("giorno più tranquillo", () => {
    const ix = indice([r("somma", "2027-02-02", 100), r("somma", "2027-02-03", 900), r("somma", "2027-02-05", 3000)]);
    expect(giornoTranquillo(ix, "somma", "2027-02-08")).toEqual({ giorno: 2, media: 100 });
  });
});

describe("orari veri dei locali", () => {
  it("lunedì: chiusi e aperti", () => {
    const chiusi = APERTI.filter((l) => !apertoIl(l.id, "2027-01-11")).map((l) => l.id);
    expect(chiusi.sort()).toEqual(["capriate", "curno", "cusago", "forli", "magenta", "rivoli", "sanvittore", "varedo", "vimercate"]);
  });
  it("chiude prima solo dove e quando deve", () => {
    expect(turni("somma", "2027-01-07")).toEqual([{ nome: "cena", da: "19:00", a: "23:00" }]);
    expect(turni("somma", "2027-01-08")[0].a).toBe("24:00");
    expect(turni("novara", "2027-01-07")[0].a).toBe("24:00");
  });
  it("pranzo solo a Imbonati, dal lunedì al venerdì", () => {
    expect(turni("imbonati", "2027-01-07").length).toBe(2);
    expect(turni("imbonati", "2027-01-09").length).toBe(1);
    expect(APERTI.filter((l) => turni(l.id, "2027-01-07").length > 1).length).toBe(1);
  });
  it("il locale in apertura non si prenota", () => expect(orariPrenotabili("prossima", "2027-01-08")).toEqual([]));
  it("per stasera toglie gli orari passati", () => {
    expect(orariLiberi("somma", "2027-01-07", new Date(istante("2027-01-07", "20:10")))).toEqual(["21:00", "21:30"]);
    expect(orariLiberi("somma", "2027-01-06", new Date(istante("2027-01-07", "20:10")))).toEqual([]);
    expect(orariLiberi("somma", "2027-01-08", new Date(istante("2027-01-07", "23:50"))).length).toBeGreaterThan(5);
  });
});

describe.each(["2026-12-31", "2027-01-05", "2027-01-07", "2027-01-11", "2027-03-28"])("dati inventati del %s", (g) => {
  const s = genera(g);
  it("quantità e consenso", () => {
    expect(s.clienti.filter((c) => c.provenienza !== "attesa").length).toBe(1800);
    expect(s.clienti.filter((c) => c.provenienza === "attesa").length).toBe(120);
    const q = s.clienti.filter((c) => c.consenso).length / s.clienti.length;
    expect(q).toBeGreaterThan(0.72);
    expect(q).toBeLessThan(0.79);
  });
  it("numeri palesemente di prova e tutti diversi", () => {
    expect(s.clienti.every((c) => c.telefono.startsWith("000000"))).toBe(true);
    expect(new Set(s.clienti.map((c) => c.telefono)).size).toBe(1920);
  });
  it("niente visite, prenotazioni o incassi quando il locale è chiuso, né nel futuro", () => {
    expect(s.visite.filter((v) => !apertoIl(v.locale_id, v.giorno) || v.giorno > g)).toEqual([]);
    expect(s.prenotazioni.filter((p) => !apertoIl(p.locale_id, p.giorno) || !orariPrenotabili(p.locale_id, p.giorno).includes(p.ora))).toEqual([]);
    expect(s.incassi.filter((i) => !apertoIl(i.locale_id, i.giorno) || i.giorno >= g || totale(i) <= 0)).toEqual([]);
  });
  it("120 giorni di incassi per ogni apertura", () => {
    let n = 0;
    for (let i = 1; i <= 120; i++) n += APERTI.filter((l) => apertoIl(l.id, piuGiorni(g, -i))).length;
    expect(s.incassi.length).toBe(n);
  });
  it("chi è arrivato con una prenotazione ha una visita sola", () => {
    const con = s.visite.filter((v) => v.prenotazione_id).map((v) => v.prenotazione_id);
    expect(new Set(con).size).toBe(con.length);
    expect(con.length).toBe(s.prenotazioni.filter((p) => p.stato === "arrivati").length);
  });
  it("è sempre uguale a parità di giorno", () => expect(genera(g).clienti[77]).toEqual(s.clienti[77]));
});
