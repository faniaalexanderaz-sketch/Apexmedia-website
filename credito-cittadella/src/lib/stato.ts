import { CONSULENZA, SPORTELLO, type Fascia } from "@data/filiale";
import { lavorativo, prossimiLavorativi } from "./festivi";
import { aggiungiGiorni, hhmm, nomeGiorno, type OraRoma } from "./tempo";

export type StatoFiliale = {
  sportelloAperto: boolean;
  consulenzaAperta: boolean;
  /** riga breve per l'header */
  breve: string;
  /** dettaglio per la home */
  dettaglio: string;
  /** minuti dall'apertura della fascia corrente (solo se aperto) */
  msDaApertura: number;
};

const dentro = (f: Fascia[], min: number) => f.find((x) => min >= x.apre && min < x.chiude);

export function statoFiliale(o: OraRoma): StatoFiliale {
  const oggiLav = lavorativo(o.iso);
  const sp = oggiLav ? dentro(SPORTELLO, o.minuti) : undefined;
  const co = oggiLav ? dentro(CONSULENZA, o.minuti) : undefined;
  const base = { sportelloAperto: !!sp, consulenzaAperta: !!co, msDaApertura: 0 };

  if (sp) {
    return {
      ...base,
      breve: `Sportello aperto · chiude alle ${hhmm(sp.chiude)}`,
      dettaglio: sp.chiude === SPORTELLO[0].chiude ? `Riapre alle ${hhmm(SPORTELLO[1].apre)} dopo la pausa.` : "Consulenza su appuntamento fino alle 18:00.",
      msDaApertura: ((o.minuti - SPORTELLO[0].apre) * 60 + o.secondi) * 1000,
    };
  }
  if (oggiLav && o.minuti < SPORTELLO[0].apre) {
    return { ...base, breve: `Sportello chiuso · apre alle ${hhmm(SPORTELLO[0].apre)}`, dettaglio: "Il bancomat sotto il portico funziona 24 ore su 24." };
  }
  if (oggiLav && o.minuti >= SPORTELLO[0].chiude && o.minuti < SPORTELLO[1].apre) {
    return { ...base, breve: `Sportello chiuso · riapre alle ${hhmm(SPORTELLO[1].apre)}`, dettaglio: "Pausa di metà giornata. La consulenza su appuntamento continua." };
  }
  if (oggiLav && o.minuti < CONSULENZA[1].chiude) {
    return { ...base, breve: "Sportello chiuso · consulenza su appuntamento fino alle 18:00", dettaglio: "Lo sportello riapre domani mattina alle 8:30." };
  }
  const prossimo = prossimiLavorativi(aggiungiGiorni(o.iso, 1), 1)[0];
  const quando = prossimo === aggiungiGiorni(o.iso, 1) ? "domani" : nomeGiorno(prossimo);
  return { ...base, breve: `Sportello chiuso · riapre ${quando} alle 8:30`, dettaglio: "Puoi prenotare adesso un appuntamento per i prossimi giorni." };
}
