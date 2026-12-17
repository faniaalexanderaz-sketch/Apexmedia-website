import type { Specie } from "@data/tappe";

export type Scadenza = { data: Date; nome: string; dettaglio: string; passata: boolean };

const piuGiorni = (d: Date, g: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + g);
const piuMesi = (d: Date, m: number) => new Date(d.getFullYear(), d.getMonth() + m, d.getDate());

/**
 * Calendario vaccinale indicativo, calcolato dalla data di nascita.
 * Restituisce il ciclo del primo anno e i richiami fino a tre anni da oggi.
 */
export function calendarioVaccinale(specie: Specie, nascita: Date, oggi: Date): Scadenza[] {
  const voci: Omit<Scadenza, "passata">[] = [];
  const cane = specie === "cane";

  voci.push({
    data: piuGiorni(nascita, 56),
    nome: cane ? "Trivalente, prima dose" : "Trivalente, prima dose",
    dettaglio: cane ? "Cimurro, epatite, parvovirosi. A 8 settimane." : "Rinotracheite, calicivirosi, panleucopenia. A 8 settimane.",
  });
  voci.push({
    data: piuGiorni(nascita, 84),
    nome: cane ? "Trivalente, seconda dose. Leptospirosi, prima dose" : "Trivalente, seconda dose",
    dettaglio: cane ? "A 12 settimane." : "A 12 settimane. FeLV, prima dose, se il gatto esce di casa.",
  });
  voci.push({
    data: piuGiorni(nascita, 112),
    nome: cane ? "Trivalente, terza dose. Leptospirosi, seconda dose" : "Trivalente, terza dose",
    dettaglio: cane ? "A 16 settimane." : "A 16 settimane. FeLV, seconda dose, se il gatto esce di casa.",
  });
  voci.push({
    data: piuMesi(nascita, 12),
    nome: cane ? "Richiamo trivalente e leptospirosi" : "Richiamo trivalente",
    dettaglio: cane ? "A 12 mesi. Chiude il ciclo del cucciolo." : "A 12 mesi. Chiude il ciclo del gattino.",
  });

  const orizzonte = piuMesi(oggi, 36);
  for (let anni = 2; anni <= 25; anni++) {
    const data = piuMesi(nascita, anni * 12);
    if (data > orizzonte) break;
    // Il trivalente si richiama ogni 3 anni dopo il richiamo dei 12 mesi: a 4, 7, 10 anni.
    const triennale = (anni - 1) % 3 === 0;
    if (cane) {
      voci.push({
        data,
        nome: triennale ? "Leptospirosi e trivalente" : "Leptospirosi",
        dettaglio: triennale ? `A ${anni} anni. Il trivalente si richiama ogni 3 anni.` : `A ${anni} anni. Richiamo annuale.`,
      });
    } else {
      voci.push({
        data,
        nome: triennale ? "Trivalente" : "Trivalente, se esce di casa",
        dettaglio: triennale
          ? `A ${anni} anni. Richiamo triennale per tutti i gatti.`
          : `A ${anni} anni. Annuale per i gatti che escono, con FeLV.`,
      });
    }
  }

  const giorno = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate());
  return voci.map((v) => ({ ...v, passata: v.data < giorno }));
}

/** Le scadenze da mostrare: le ultime due passate e le prossime quattro. */
export function scadenzeVicine(tutte: Scadenza[]): Scadenza[] {
  const passate = tutte.filter((s) => s.passata).slice(-2);
  const future = tutte.filter((s) => !s.passata).slice(0, 4);
  return [...passate, ...future];
}
