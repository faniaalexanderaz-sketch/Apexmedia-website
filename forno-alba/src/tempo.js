// L'ora vera di Alessandria e i calcoli sul calendario del forno.
import { ORARI, FORNO, ADESSO } from './data.js';

const fmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23',
});
const WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/** Ora di Roma: { y, m, d, wd, h (decimale), hh, mm } */
export function adessoRoma(date = new Date()) {
  const p = Object.fromEntries(fmt.formatToParts(date).map((x) => [x.type, x.value]));
  const hh = +p.hour, mm = +p.minute;
  return { y: +p.year, m: +p.month, d: +p.day, wd: WD[p.weekday], hh, mm, h: hh + mm / 60 };
}

export const due = (n) => String(n).padStart(2, '0');
export const oraTesto = (h) => {
  const hh = Math.floor(h + 1e-6), mm = Math.round((h - hh) * 60);
  return `${hh}:${due(mm)}`;
};
export const euro = (c) => (c / 100).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';

export function cosaInForno(h) {
  return (ADESSO.find((x) => h >= x.da && h < x.a) || ADESSO[0]).testo;
}

/** Che cosa succede davvero adesso, tenendo conto dei giorni di chiusura. */
export function cosaAdesso(n = adessoRoma()) {
  const o = ORARI[n.wd];
  if (!o) return 'Oggi il forno riposa: si riaccende stanotte alle 3.';
  if (n.h >= o[1] && n.h >= 12) return n.wd === 0 ? 'La bottega è chiusa: ci rivediamo martedì alle 7.' : 'Il lievito madre riposa: il forno si riaccende alle 3.';
  const t = cosaInForno(n.h);
  return `In forno: ${t}.`;
}

/** Stato della bottega adesso: { aperto, testo } */
export function statoBottega(now = adessoRoma()) {
  const o = ORARI[now.wd];
  if (o && now.h >= o[0] && now.h < o[1]) return { aperto: true, testo: `Aperto adesso · chiude alle ${oraTesto(o[1])}` };
  // prossima apertura
  for (let i = 0; i < 8; i++) {
    const wd = (now.wd + i) % 7, oo = ORARI[wd];
    if (!oo) continue;
    if (i === 0 && now.h >= oo[0]) continue;
    const quando = i === 0 ? 'oggi' : i === 1 ? 'domani' : GIORNI_MIN[wd];
    return { aperto: false, testo: `Chiuso adesso · riapre ${quando} alle ${oraTesto(oo[0])}` };
  }
  return { aperto: false, testo: 'Chiuso adesso' };
}
const GIORNI_MIN = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];

// Date "di calendario" come oggetti Date a mezzogiorno UTC (niente sorprese col fuso).
export const giorno = (y, m, d) => new Date(Date.UTC(y, m - 1, d, 12));
export const aggiungi = (dt, n) => new Date(dt.getTime() + n * 864e5);
export const chiave = (dt) => dt.toISOString().slice(0, 10);

/** Pasqua (algoritmo gregoriano anonimo). */
export function pasqua(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mese = Math.floor((h + l - 7 * m + 114) / 31), gg = ((h + l - 7 * m + 114) % 31) + 1;
  return giorno(y, mese, gg);
}

/** Il prodotto di stagione si può ritirare in quel giorno? */
export function inStagione(stagione, dt) {
  const y = dt.getUTCFullYear(), m = dt.getUTCMonth() + 1, d = dt.getUTCDate();
  if (stagione === 'natale') return (m === 11 && d >= 15) || m === 12 || (m === 1 && d <= 6);
  if (stagione === 'pasqua') {
    const p = pasqua(y);
    return dt >= aggiungi(p, -28) && dt < p;
  }
  return true;
}

/** Testo sulla stagione: "si prenota fino al 3 gennaio" / "torna dal 15 novembre". */
export function testoStagione(stagione, now = adessoRoma()) {
  const oggi = giorno(now.y, now.m, now.d);
  const fmtD = (dt) => dt.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  // cerca il primo e l'ultimo sabato ordinabile nei prossimi 400 giorni
  let primo = null, ultimo = null;
  for (let i = 1; i < 400; i++) {
    const dt = aggiungi(oggi, i);
    if (dt.getUTCDay() !== 6) continue;
    if (inStagione(stagione, dt)) { if (!primo) primo = dt; ultimo = dt; }
    else if (primo) break;
  }
  if (!primo) return 'Fuori stagione';
  if (i0(primo, oggi) <= 7) return `Si prenota adesso · ultimo sabato utile ${fmtD(ultimo)}`;
  return `Torna dal sabato ${fmtD(primo)}`;
}
const i0 = (a, b) => Math.round((a - b) / 864e5);

/** Il primo giorno ordinabile: domani, o dopodomani se sono già passate le 20. */
export function primoGiornoOrdinabile(now = adessoRoma()) {
  const oggi = giorno(now.y, now.m, now.d);
  return aggiungi(oggi, now.h >= FORNO.scadenza ? 2 : 1);
}

/** I prossimi giorni di ritiro (salta i giorni di chiusura). */
export function giorniRitiro(now = adessoRoma(), quanti = 7) {
  const out = [];
  let dt = primoGiornoOrdinabile(now);
  while (out.length < quanti) {
    if (ORARI[dt.getUTCDay()]) out.push(dt);
    dt = aggiungi(dt, 1);
  }
  return out;
}

/** Fasce di ritiro di un giorno, ogni mezz'ora fino a mezz'ora prima della chiusura. */
export function fasce(dt) {
  const o = ORARI[dt.getUTCDay()];
  if (!o) return [];
  const out = [];
  for (let h = o[0]; h <= o[1] - 0.5; h += 0.5) out.push(h);
  return out;
}

/** Minuti che mancano alla chiusura degli ordini per domani (oggi alle 20). */
export function minutiAllaScadenza(now = adessoRoma()) {
  return Math.round((FORNO.scadenza - now.h) * 60);
}
