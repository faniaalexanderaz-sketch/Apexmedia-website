// La camicia che si sta creando, condivisa tra metro e tavolo da taglio.
import { TESSUTI, COLLI, POLSI, PREZZO_BASE, EXTRA_INIZIALI, EXTRA_TASCHINO, MISURE } from './data.js';
import { leggi, scrivi } from './util.js';

const PRIMA = {
  tessuto: 'oxford-azzurro',
  collo: 'italiano',
  polsi: 'semplice',
  taschino: false,
  iniziali: '',
  coloreRicamo: 'rosso',
  posRicamo: 'petto',
  vestibilita: 'regolare',
  misure: { modo: null, valori: {} },
  appuntamento: null,
};

export const conf = { ...PRIMA, ...leggi('filo:camicia', {}) };
conf.misure = { ...PRIMA.misure, ...(conf.misure || {}) };

const ascoltatori = new Set();
export function cambia(patch, origine) {
  Object.assign(conf, patch);
  scrivi('filo:camicia', conf);
  ascoltatori.forEach((f) => f(patch, origine));
}
export const ascolta = (f) => ascoltatori.add(f);

export function nuova() {
  // Dopo l'aggiunta al carrello: si tengono misure e scelte, si toglie solo il ricamo.
  cambia({ iniziali: '' });
}

export const tessuto = (id = conf.tessuto) => TESSUTI.find((t) => t.id === id);
export const collo = (id = conf.collo) => COLLI.find((t) => t.id === id);
export const polsi = (id = conf.polsi) => POLSI.find((t) => t.id === id);

export function prezzo(c = conf) {
  return PREZZO_BASE + tessuto(c.tessuto).extra + collo(c.collo).extra + polsi(c.polsi).extra
    + (c.taschino ? EXTRA_TASCHINO : 0) + (c.iniziali ? EXTRA_INIZIALI : 0);
}

export function misureComplete(c = conf) {
  if (c.misure.modo === 'sartoria') return true;
  if (c.misure.modo !== 'sole') return false;
  return MISURE.every((m) => {
    const v = c.misure.valori[m.id];
    return typeof v === 'number' && v >= m.min && v <= m.max;
  });
}
