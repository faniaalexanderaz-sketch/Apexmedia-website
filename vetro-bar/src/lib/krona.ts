// Larghezze dei caratteri di Krona One (millesimi di em, lette dal file del font).
// Servono al titolo "a manifesto": ogni riga prende il corpo che la fa stare esatta nella colonna,
// così nessuna parola esce dallo schermo, a 390 px come a 1440.
const L: Record<string, number> = {
  A: 912, B: 917, C: 917, D: 915, E: 832, F: 832, G: 1000, H: 1001, I: 334, J: 334, K: 832, L: 749, M: 1082,
  N: 1000, O: 1000, P: 915, Q: 1000, R: 915, S: 1000, T: 832, U: 915, V: 835, W: 1247, X: 832, Y: 835, Z: 835,
  "À": 912, "È": 832, "É": 832, "Ì": 334, "Ò": 1000, "Ù": 915,
  "0": 917, "1": 584, "2": 835, "3": 835, "4": 915, "5": 835, "6": 915, "7": 750, "8": 915, "9": 915,
  " ": 332, ".": 419, ",": 419, ":": 419, "·": 419, "'": 419, "’": 419, "&": 1085, "-": 582, "–": 666, "€": 918, "/": 749,
};

/** Larghezza in em di una riga scritta in Krona One maiuscolo. */
export function larghezzaEm(testo: string) {
  let somma = 0;
  for (const c of testo.toUpperCase()) somma += L[c] ?? 1000;
  return somma / 1000;
}
