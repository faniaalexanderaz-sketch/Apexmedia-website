// Importi in centesimi interi: qui le sole funzioni di arrotondamento, formattazione e lettura.

/** Arrotondamento commerciale al centesimo (metà per eccesso), anche per i negativi (simmetrico). */
export function arrotonda(x: number): number {
  const s = x < 0 ? -1 : 1;
  // Il +1e-9 corregge i casi tipo 2.5 rappresentati come 2.4999999 in virgola mobile.
  return s * Math.floor(Math.abs(x) + 0.5 + 1e-9);
}

/** a × b / c arrotondato al centesimo, senza passare da decimali intermedi. */
export function proporzione(a: number, b: number, c: number): number {
  if (c === 0) return 0;
  return arrotonda((a * b) / c);
}

export function assertIntero(n: number, nome = "importo"): void {
  if (!Number.isInteger(n)) throw new Error(`${nome} non è un intero di centesimi: ${n}`);
}

const fmt = new Intl.NumberFormat("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" });

/** 123456 -> "1.234,56" */
export function cifre(cent: number): string {
  return fmt.format(cent / 100);
}

/** 123456 -> "1.234,56 €" */
export function euro(cent: number): string {
  return `${cifre(cent)}\u00a0€`; // spazio unificatore: l’euro non va mai a capo da solo
}

/** 123456 -> "1234.56" (formato FatturaPA e CSV tecnici) */
export function puntoDecimale(cent: number): string {
  const s = cent < 0 ? "-" : "";
  const a = Math.abs(cent);
  return `${s}${Math.floor(a / 100)}.${String(a % 100).padStart(2, "0")}`;
}

/** Legge "12,5" / "12.50" / "1.234,56" e restituisce centesimi, o null se non è un importo. */
export function leggiEuro(testo: string): number | null {
  let t = testo.trim().replace(/\s|€/g, "");
  if (!t) return null;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  if (!/^-?\d+(\.\d{0,2})?$/.test(t)) return null;
  const [int, dec = ""] = t.replace("-", "").split(".");
  const v = Number(int) * 100 + Number(dec.padEnd(2, "0"));
  return t.startsWith("-") ? -v : v;
}

/** grammi -> "0,150 kg" */
export function kg(grammi: number): string {
  return `${new Intl.NumberFormat("it-IT", { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(grammi / 1000)} kg`;
}

/** millesimi -> "1" / "0,350" / "12,5" */
export function quantitaFattura(mill: number): string {
  if (mill % 1000 === 0) return String(mill / 1000);
  return new Intl.NumberFormat("it-IT", { maximumFractionDigits: 3 }).format(mill / 1000);
}
