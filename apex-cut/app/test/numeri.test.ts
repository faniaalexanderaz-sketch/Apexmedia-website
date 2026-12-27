// Numeri che salgono e grafici: solo conti, senza scheda grafica.
import { describe, expect, it } from "vitest";
import { CRESCITA, PARTE_PER_SALIRE, SALITA, SCALINO, crescitaColonna, durataCrescita, fretta, numeroNellaParola, parolaCheConta, proporzioneBarre, scriviNumero, testoContatore, testoPiuLargo, valoreContatore } from "../src/scena/numeri";

describe("numeri scritti all'italiana", () => {
  it("punto per le migliaia, virgola per i decimali", () => {
    expect(scriviNumero(0, 0)).toBe("0");
    expect(scriviNumero(38, 0)).toBe("38");
    expect(scriviNumero(1200, 0)).toBe("1.200");
    expect(scriviNumero(1234567.5, 1)).toBe("1.234.567,5");
    expect(scriviNumero(4.5, 2)).toBe("4,50");
    expect(scriviNumero(-12.4, 1)).toBe("-12,4");
    expect(scriviNumero(-0.001, 0)).toBe("0"); // niente "-0"
  });
});

describe("numero che sale", () => {
  const n = { da: 0, a: 38, decimali: 0, prefisso: "+", suffisso: "%" };
  it("parte dal valore di partenza e si ferma esattamente su quello vero", () => {
    expect(valoreContatore(n, 0, 30)).toBe(0);
    expect(valoreContatore(n, SALITA * 30, 30)).toBe(38);
    expect(valoreContatore(n, 9999, 30)).toBe(38);
    expect(valoreContatore(n, -5, 30)).toBe(0); // prima di entrare
    expect(testoContatore(n, SALITA * 30, 30)).toBe("+38%");
    expect(testoContatore(n, 0, 30)).toBe("+0%");
  });
  it("non torna mai indietro e non supera mai il numero vero", () => {
    for (const caso of [n, { da: 0, a: 1234.5, decimali: 1, prefisso: "", suffisso: " €" }, { da: 100, a: 12, decimali: 0, prefisso: "", suffisso: "" }]) {
      let prima = caso.da;
      const sale = caso.a >= caso.da;
      for (let f = 0; f <= SALITA * 60 + 5; f++) {
        const v = valoreContatore(caso, f, 60);
        if (sale) { expect(v).toBeGreaterThanOrEqual(prima); expect(v).toBeLessThanOrEqual(caso.a); }
        else { expect(v).toBeLessThanOrEqual(prima); expect(v).toBeGreaterThanOrEqual(caso.a); }
        prima = v;
      }
      expect(prima).toBe(caso.a);
    }
  });
  it("il cartellino prende la misura del testo piu' largo", () => {
    expect(testoPiuLargo(n)).toBe("+38%");
    expect(testoPiuLargo({ da: 1000, a: 7, decimali: 0, prefisso: "", suffisso: "" })).toBe("1.000");
  });
});

describe("numero dentro la parola gigante", () => {
  it("trova il numero, o dice che non c'e'", () => {
    expect(numeroNellaParola("+38%")).toMatchObject({ inizio: 1, fine: 3, valore: 38, decimali: 0 });
    expect(numeroNellaParola("3 GIORNI")).toMatchObject({ inizio: 0, fine: 1, valore: 3 });
    expect(numeroNellaParola("1.200")).toMatchObject({ valore: 1200, migliaia: true });
    expect(numeroNellaParola("4,5")).toMatchObject({ valore: 4.5, decimali: 1 });
    expect(numeroNellaParola("FATTURE")).toBeNull();
  });
  it("mentre sale la parola resta lunga uguale e le lettere restano al loro posto", () => {
    for (const parola of ["+38%", "3 GIORNI", "1.200", "4,5", "DA 300 €", "FATTURE"]) {
      for (let k = 0; k <= 40; k++) {
        const adesso = parolaCheConta(parola, k / 40);
        expect([...adesso].length, `${parola} a ${k}`).toBe([...parola].length);
        const n = numeroNellaParola(parola);
        [...parola].forEach((ch, i) => { if (!n || i < n.inizio || i >= n.fine) expect(adesso[i]).toBe(ch); });
      }
      expect(parolaCheConta(parola, 1)).toBe(parola);
      expect(parolaCheConta(parola, 7)).toBe(parola);
    }
    expect(parolaCheConta("+38%", 0)).toBe("+ 0%");
    expect(parolaCheConta("1.200", 0)).toBe("    0");
  });
});

describe("grafico a colonne", () => {
  it("le colonne partono una dopo l'altra e arrivano tutte alla loro altezza", () => {
    expect(crescitaColonna(0, 0)).toBe(0);
    expect(crescitaColonna(2, SCALINO * 2)).toBe(0);
    expect(crescitaColonna(2, SCALINO)).toBe(0);
    expect(crescitaColonna(0, CRESCITA)).toBe(1);
    expect(crescitaColonna(5, 5 * SCALINO + CRESCITA)).toBe(1);
    for (let i = 0; i < 6; i++) for (let s = 0; s < 3; s += 0.02) { const k = crescitaColonna(i, s); expect(k).toBeGreaterThanOrEqual(0); expect(k).toBeLessThanOrEqual(1.08); }
    // a meta' strada la seconda e' piu' indietro della prima
    expect(crescitaColonna(1, 0.3)).toBeLessThan(crescitaColonna(0, 0.3));
  });
  it("piu' voci, grafico piu' largo", () => {
    for (let n = 2; n < 6; n++) expect(proporzioneBarre(n + 1)).toBeGreaterThan(proporzioneBarre(n));
  });
});

describe("numeri che arrivano in tempo", () => {
  it("in una scena lunga nessuna fretta; in una corta la salita si stringe e finisce prima della fine", () => {
    expect(fretta(SALITA, 6)).toBe(1);
    // scena di 2 secondi, elemento che entra dopo 0,4 s: restano 1,6 s, la salita ne prende al massimo il 55%
    const k = fretta(SALITA, 1.6);
    expect(k).toBeGreaterThan(1);
    expect(SALITA / k).toBeLessThanOrEqual(1.6 * PARTE_PER_SALIRE + 1e-9);
    const n = { da: 0, a: 1200, decimali: 0 };
    const fps = 30, fineSalita = Math.ceil((SALITA / k) * fps);
    expect(valoreContatore(n, fineSalita * k, fps)).toBe(1200);
    expect(valoreContatore(n, (fineSalita - 6) * k, fps)).toBeLessThan(1200);
    // anche con pochissimo tempo non si divide per zero e il numero arriva
    expect(Number.isFinite(fretta(SALITA, 0))).toBe(true);
    expect(fretta(SALITA, -1)).toBe(fretta(SALITA, 0));
  });
  it("un grafico di sei colonne dura piu' di uno di due, e tutte le colonne sono arrivate alla fine", () => {
    expect(durataCrescita(6)).toBeGreaterThan(durataCrescita(2));
    expect(durataCrescita(1)).toBe(CRESCITA);
    for (let i = 0; i < 6; i++) expect(crescitaColonna(i, durataCrescita(6))).toBe(1);
    const k = fretta(durataCrescita(6), 1.5);
    for (let i = 0; i < 6; i++) expect(crescitaColonna(i, 1.5 * PARTE_PER_SALIRE * k)).toBe(1);
  });
});
