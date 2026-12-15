import { describe, expect, it } from "vitest";
import { chiamati, etichetta, intervallo, prendiNumero, statoTicket, tabellone, PASSO_MAX, PASSO_MIN } from "../coda";

const SEME = "2026-12-16";

describe("logica della coda", () => {
  it("chiama il prossimo ogni 20–40 secondi", () => {
    for (let k = 0; k < 200; k++) {
      const i = intervallo("cassa", SEME, k);
      expect(i).toBeGreaterThanOrEqual(PASSO_MIN);
      expect(i).toBeLessThanOrEqual(PASSO_MAX);
    }
  });

  it("il numero chiamato non torna mai indietro", () => {
    let prima = -1;
    for (let ms = 0; ms < 3_600_000; ms += 7_000) {
      const n = chiamati("rapida", SEME, ms).n;
      expect(n).toBeGreaterThanOrEqual(prima);
      prima = n;
    }
  });

  it("chi prende il numero ha davanti le persone in attesa e poi viene chiamato", () => {
    const t0 = 45 * 60_000;
    const numero = prendiNumero("cassa", SEME, t0);
    const inizio = statoTicket("cassa", numero, SEME, t0);
    expect(inizio.davanti).toBe(tabellone("cassa", SEME, t0).inAttesa);
    expect(inizio.fase === "attesa" || inizio.fase === "quasi").toBe(true);

    let visto2 = false;
    let ms = t0;
    let s = inizio;
    while (s.fase !== "chiamato" && ms < t0 + 3_600_000) {
      ms += 1_000;
      s = statoTicket("cassa", numero, SEME, ms);
      if (s.davanti === 2) {
        visto2 = true;
        expect(s.fase).toBe("quasi");
      }
    }
    expect(s.fase).toBe("chiamato");
    expect(visto2 || inizio.davanti < 2).toBe(true);
    // dopo altri 3 numeri il ticket è passato
    const dopo = statoTicket("cassa", numero, SEME, ms + 4 * PASSO_MAX);
    expect(dopo.fase).toBe("passato");
  });

  it("il tempo stimato scende man mano che la coda avanza", () => {
    const t0 = 20 * 60_000;
    const numero = prendiNumero("assegni", SEME, t0);
    const a = statoTicket("assegni", numero, SEME, t0).minuti;
    const b = statoTicket("assegni", numero, SEME, t0 + 2 * PASSO_MAX).minuti;
    expect(b).toBeLessThan(a);
  });

  it("etichetta a tre cifre", () => {
    expect(etichetta("cassa", 42)).toBe("C-042");
    expect(etichetta("rapida", 1042)).toBe("R-042");
  });
});
