/**
 * Alcuni testi hanno un segnaposto tra graffe ({nome}, {prezzo}…): `riempi` lo sostituisce
 * con il valore vero. Un segnaposto che non conosciamo resta scritto com'è.
 */
export function riempi(testo: string, valori: Record<string, string | number>): string {
  return testo.replace(/\{(\w+)\}/g, (tutto, nome: string) => (nome in valori ? String(valori[nome]) : tutto));
}

/** 145 → "145", 129.5 → "129,50" */
export const euro = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(".", ","));

/** "Corso Lamarmora 46" → "corso Lamarmora 46" (dentro una frase) */
export const minuscolaIniziale = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
