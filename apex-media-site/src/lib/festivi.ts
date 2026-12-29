/* Giorni festivi nazionali italiani (mese-giorno). Il 4 ottobre è festivo dal 2026. */
const FISSI = new Set([
  "1-1",
  "1-6",
  "4-25",
  "5-1",
  "6-2",
  "8-15",
  "10-4",
  "11-1",
  "12-8",
  "12-25",
  "12-26",
]);

/** Domenica di Pasqua, calendario gregoriano. */
function pasqua(anno: number): Date {
  const a = anno % 19;
  const b = Math.floor(anno / 100);
  const c = anno % 100;
  const d = Math.floor(b / 4);
  const g = Math.floor((8 * b + 13) / 25);
  const h = (19 * a + b - d - g + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(anno, Math.floor(n / 31) - 1, (n % 31) + 1);
}

/** Vero nei festivi nazionali, Pasquetta compresa. Le domeniche si controllano a parte. */
export function festivo(d: Date): boolean {
  if (FISSI.has(`${d.getMonth() + 1}-${d.getDate()}`)) return true;
  const p = pasqua(d.getFullYear());
  p.setDate(p.getDate() + 1);
  return d.getMonth() === p.getMonth() && d.getDate() === p.getDate();
}
