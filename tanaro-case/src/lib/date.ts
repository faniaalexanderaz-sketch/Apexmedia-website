// Date in ora locale, come stringhe: "yyyy-mm-dd" per i giorni, "yyyy-mm-ddThh:mm" per gli orari.
// Niente fusi orari da gestire: l'agenzia lavora solo ad Alessandria.

const due = (n: number) => String(n).padStart(2, "0");

export const isoGiorno = (d: Date) => `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;
export const isoOra = (d: Date) => `${isoGiorno(d)}T${due(d.getHours())}:${due(d.getMinutes())}`;
export const oggi = () => isoGiorno(new Date());
export const adessoIso = () => isoOra(new Date());

export function daIso(s: string): Date {
  const [g, o] = s.split("T");
  const [a, m, d] = g.split("-").map(Number);
  const [h, mi] = (o ?? "00:00").split(":").map(Number);
  return new Date(a, m - 1, d, h, mi);
}

export function piuGiorni(giorno: string, n: number): string {
  const d = daIso(giorno);
  d.setDate(d.getDate() + n);
  return isoGiorno(d);
}

export function piuMinuti(iso: string, n: number): string {
  const d = daIso(iso);
  d.setMinutes(d.getMinutes() + n);
  return isoOra(d);
}

export const giorniTra = (da: string, a: string) =>
  Math.round((daIso(a.slice(0, 10)).getTime() - daIso(da.slice(0, 10)).getTime()) / 86400000);

/** Lunedì della settimana del giorno dato. */
export function lunedi(giorno: string): string {
  const d = daIso(giorno);
  const g = (d.getDay() + 6) % 7;
  return piuGiorni(giorno, -g);
}

export const minutiDelGiorno = (iso: string) => {
  const [h, m] = iso.slice(11, 16).split(":").map(Number);
  return h * 60 + m;
};

export const oraDaMinuti = (min: number) => `${due(Math.floor(min / 60))}:${due(min % 60)}`;

const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
const GIORNI_BREVI = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];
const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const MESI_BREVI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];

export const nomeMese = (m: number) => MESI[m];
export const meseBreve = (m: number) => MESI_BREVI[m];

/** "martedì 15 dicembre" */
export function giornoLungo(giorno: string) {
  const d = daIso(giorno);
  return `${GIORNI[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]}`;
}
/** "mar 15" */
export function giornoBreve(giorno: string) {
  const d = daIso(giorno);
  return `${GIORNI_BREVI[d.getDay()]} ${d.getDate()}`;
}
/** "15 dic 2026" */
export function dataBreve(giorno: string, anno = true) {
  const d = daIso(giorno);
  return `${d.getDate()} ${MESI_BREVI[d.getMonth()]}${anno ? ` ${d.getFullYear()}` : ""}`;
}
export const ora = (iso: string) => iso.slice(11, 16);

/** "oggi", "ieri", "domani", "tra 3 giorni", "5 giorni fa", poi la data. */
export function relativo(giorno: string, rif = oggi()) {
  const n = giorniTra(rif, giorno);
  if (n === 0) return "oggi";
  if (n === -1) return "ieri";
  if (n === 1) return "domani";
  if (n > 1 && n <= 14) return `tra ${n} giorni`;
  if (n < -1 && n >= -14) return `${-n} giorni fa`;
  return dataBreve(giorno, daIso(giorno).getFullYear() !== daIso(rif).getFullYear());
}

export const maiuscola = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
