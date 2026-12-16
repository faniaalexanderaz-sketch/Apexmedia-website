const GIORNI = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];
const GIORNI_LUNGHI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

/** I prossimi n giorni di apertura (la domenica la boutique è chiusa), a partire da domani. */
export function prossimiGiorni(n: number, da = new Date()) {
  const out: Date[] = [];
  const d = new Date(da);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  while (out.length < n) {
    if (d.getDay() !== 0) out.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

export const giornoBreve = (d: Date): [string, string] => [GIORNI[d.getDay()], String(d.getDate())];
export const giornoLungo = (d: Date) => `${GIORNI_LUNGHI[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]}`;
export const isoGiorno = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export function daIso(s: string) {
  const [y, m, g] = s.split("-").map(Number);
  if (!y || !m || !g) return null;
  return new Date(y, m - 1, g);
}
/** "18.30" + giorno → Date */
export function conOra(d: Date, ora: string) {
  const [h, m] = ora.split(".").map(Number);
  const x = new Date(d);
  x.setHours(h, m || 0, 0, 0);
  return x;
}
