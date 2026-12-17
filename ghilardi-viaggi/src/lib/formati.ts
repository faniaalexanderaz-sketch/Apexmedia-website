/* Formati italiani per importi e date. Le date viaggiano come stringhe ISO locali "AAAA-MM-GG". */

const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const MESI_BREVI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
const GIORNI_BREVI = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];

export function euro(n: number): string {
  const s = Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${s} €`;
}

export function daISO(iso: string): Date {
  const [a, m, g] = iso.split("-").map(Number);
  return new Date(a, m - 1, g, 12, 0, 0);
}

export function aISO(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function dataLunga(iso: string): string {
  const d = daISO(iso);
  return `${GIORNI[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}`;
}

export function dataMedia(iso: string): string {
  const d = daISO(iso);
  return `${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}`;
}

export function dataBreve(iso: string): string {
  const d = daISO(iso);
  return `${String(d.getDate()).padStart(2, "0")} ${MESI_BREVI[d.getMonth()]}`;
}

/* "06–14 mar" se il mese è lo stesso, altrimenti "28 mag – 05 giu" */
export function intervallo(da: string, a: string): string {
  const x = daISO(da);
  const y = daISO(a);
  if (x.getMonth() === y.getMonth()) return `${String(x.getDate()).padStart(2, "0")}–${dataBreve(a)}`;
  return `${dataBreve(da)} – ${dataBreve(a)}`;
}

export const giornoBreve = (iso: string) => GIORNI_BREVI[daISO(iso).getDay()];
export const meseNome = (m: number) => MESI[m];
export const duePosti = (n: number) => String(n).padStart(2, "0");
