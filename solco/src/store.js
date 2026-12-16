/* Stato del negozio in localStorage: carrello, lista dei desideri, avvisi, ordini.
   Niente viene inviato: è una demo. */
import { DISCHI, disco, SPEDIZIONE } from './data.js';

const KEY = 'solco-demo';
const base = { cart: [], wish: [], avvisi: [], ordini: [], venduti: [] };
let S = load();
const subs = new Set();

function load() {
  try { return { ...base, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { return { ...base }; }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* privato */ } subs.forEach(f => f(S)); }
export const onChange = f => { subs.add(f); return () => subs.delete(f); };
export const state = () => S;

export const venduto = d => d.stato === 'v' || S.venduti.includes(d.id);
export const inCart = id => S.cart.includes(id);
export const inWish = id => S.wish.includes(id);

export function addCart(id) { if (!inCart(id) && !venduto(disco(id))) { S.cart.push(id); save(); return true; } return false; }
export function removeCart(id) { S.cart = S.cart.filter(x => x !== id); save(); }
export function toggleWish(id) { S.wish = inWish(id) ? S.wish.filter(x => x !== id) : [...S.wish, id]; save(); return inWish(id); }
export function avvisami(id, email) {
  S.avvisi = S.avvisi.filter(a => a.id !== id); S.avvisi.push({ id, email, data: new Date().toISOString() }); save();
}
export const haAvviso = id => S.avvisi.find(a => a.id === id);

export function totals(modo = 'spedizione') {
  const items = S.cart.map(disco).filter(Boolean);
  const sub = items.reduce((s, d) => s + d.prezzo, 0);
  const sped = modo === 'ritiro' || !items.length ? 0 : sub >= SPEDIZIONE.sogliaGratis ? 0 : SPEDIZIONE.costo;
  return { items, sub, sped, tot: sub + sped, manca: Math.max(0, SPEDIZIONE.sogliaGratis - sub) };
}

export function ordina(dati) {
  const t = totals(dati.consegna);
  const code = 'SOL-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  const o = { code, data: new Date().toISOString(), ids: [...S.cart], ...t, items: undefined, dati };
  S.ordini.push(o); S.venduti.push(...S.cart); S.cart = []; save();
  return o;
}

export const contaDisponibili = () => DISCHI.filter(d => !venduto(d)).length;
