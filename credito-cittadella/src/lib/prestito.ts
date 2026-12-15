import { COSTI_PRESTITO, DEPOSITO, type Finalita } from "@data/prodotti";

/** Rata costante su `mesi` mesi. tan in percentuale annua. */
export function rataMesi(importo: number, tan: number, mesi: number) {
  const r = tan / 100 / 12;
  if (r === 0) return importo / mesi;
  return (importo * r) / (1 - Math.pow(1 + r, -mesi));
}

/** L'inverso: con questa rata, quanto posso chiedere? */
export function importoDaRata(rata: number, tan: number, mesi: number) {
  const r = tan / 100 / 12;
  if (r === 0) return rata * mesi;
  return (rata * (1 - Math.pow(1 + r, -mesi))) / r;
}

/** TAEG: il tasso annuo effettivo che rende uguali soldi ricevuti e rate pagate (bisezione). */
export function taegPrestito(netto: number, pagamento: number, mesi: number) {
  if (pagamento * mesi <= netto) return 0;
  const valore = (i: number) => {
    const m = Math.pow(1 + i, 1 / 12) - 1;
    return (pagamento * (1 - Math.pow(1 + m, -mesi))) / m - netto;
  };
  let lo = 1e-9, hi = 2;
  for (let k = 0; k < 120; k++) {
    const mid = (lo + hi) / 2;
    if (valore(mid) > 0) lo = mid;
    else hi = mid;
  }
  return ((lo + hi) / 2) * 100;
}

export type RiepilogoPrestito = {
  rata: number;
  interessi: number;
  spese: number;
  totaleDovuto: number;
  taeg: number;
  incasso: number;
};

export function riepilogoPrestito(importo: number, mesi: number, f: Pick<Finalita, "tan" | "istruttoria">, cliente = true): RiepilogoPrestito {
  const q = rataMesi(importo, f.tan, mesi);
  const incasso = cliente ? COSTI_PRESTITO.incassoRataCliente : COSTI_PRESTITO.incassoRata;
  const spese = f.istruttoria + COSTI_PRESTITO.bollo + incasso * mesi;
  const netto = importo - f.istruttoria - COSTI_PRESTITO.bollo;
  return {
    rata: q,
    interessi: q * mesi - importo,
    spese,
    totaleDovuto: q * mesi + spese,
    taeg: taegPrestito(netto, q + incasso, mesi),
    incasso,
  };
}

/** Interessi di un deposito: lordo, ritenuta 26%, imposta di bollo 0,20% annuo in proporzione ai mesi. */
export function interessiDeposito(capitale: number, tasso: number, mesi: number) {
  const lordo = capitale * (tasso / 100) * (mesi / 12);
  const ritenuta = lordo * (DEPOSITO.ritenuta / 100);
  const bollo = capitale * (DEPOSITO.bolloAnnuo / 100) * (mesi / 12);
  const netto = lordo - ritenuta - bollo;
  return { lordo, ritenuta, bollo, netto, finale: capitale + netto, rendimentoNetto: capitale > 0 ? (netto / capitale) * (12 / mesi) * 100 : 0 };
}

/** Quanto risparmi in un anno con il Conto Under 35 rispetto a un conto tradizionale di esempio. */
export function risparmioUnder35(bonificiMese: number, prelieviMese: number, c: { canoneMese: number; bonificoIstantaneo: number; prelievoAltreBanche: number; cartaAnno: number }) {
  const voci = [
    { cosa: "Canone", euro: c.canoneMese * 12 },
    { cosa: "Bonifici istantanei", euro: bonificiMese * 12 * c.bonificoIstantaneo },
    { cosa: "Prelievi da altre banche", euro: prelieviMese * 12 * c.prelievoAltreBanche },
    { cosa: "Carta di debito", euro: c.cartaAnno },
  ];
  return { voci, totale: voci.reduce((s, v) => s + v.euro, 0) };
}

/** La Platinum conviene? Valore dei vantaggi usati meno il canone. */
export function convienePlatinum(spesaAnno: number, viaggiAnno: number, speseEstero: number, p: { canoneAnno: number; sogliaCanoneZero: number; commissioneValutaAltre: number; valoreAssicurazioneViaggio: number; valoreSala: number }) {
  const canone = spesaAnno >= p.sogliaCanoneZero ? 0 : p.canoneAnno;
  const valuta = speseEstero * (p.commissioneValutaAltre / 100);
  const assicurazione = viaggiAnno * p.valoreAssicurazioneViaggio;
  const sale = Math.min(6, viaggiAnno * 2) * p.valoreSala * 0.5; // metà degli ingressi possibili, prudenti
  const valore = valuta + assicurazione + sale;
  return { canone, valuta, assicurazione, sale, valore, saldo: valore - canone };
}
