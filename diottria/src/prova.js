/* Prova montature sul ritratto vero: le montature sono ritagli frontali trasparenti, posati sugli occhi.
   Calibrazione sul file ritratto-prova (880×1168): pupille a (333, 470) e (550, 470), punto medio x 441.
   Le lenti delle montature hanno i centri a circa il 25% e il 74% della larghezza: con la montatura larga
   il 50% della foto a 138 mm i centri cadono proprio sulle pupille. */
import { gsap } from 'gsap';
import { MONTATURE, VISI, LARGHEZZA } from './data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const OCCHI = { x: 441 / 880 * 100, y: 471 / 1168 * 100 };
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? { ...d, ...JSON.parse(v) } : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* niente */ } }
};

export function initProva({ onPrenota, onClic }) {
  const T = store.get('diottria-prova', { m: 'tartaruga', viso: 'ovale', w: LARGHEZZA.base });
  if (!MONTATURE.find(m => m.id === T.m)) T.m = 'tartaruga';
  if (!VISI[T.viso]) T.viso = 'ovale';
  T.w = Math.min(LARGHEZZA.max, Math.max(LARGHEZZA.min, +T.w || LARGHEZZA.base));
  const off = { x: 0, y: 0 };
  const stage = $('#stage'), fr = $('#fr'), frImg = $('#frImg');
  gsap.set(fr, { xPercent: -50, yPercent: -50 });

  function posa(anima) {
    const m = MONTATURE.find(x => x.id === T.m);
    const w = 50 * T.w / LARGHEZZA.base;
    fr.style.width = w + '%';
    fr.style.left = (OCCHI.x + off.x) + '%';
    fr.style.top = (OCCHI.y + off.y) + '%';
    fr.style.setProperty('--cy', (m.cy || 0) + '%');
    if (frImg.dataset.m !== m.id) {
      frImg.dataset.m = m.id;
      frImg.src = `assets/img/m-${m.id}-l.webp`;
      fr.setAttribute('aria-label', `Montatura ${m.nome.toLowerCase()} ${m.colore}, larga ${T.w} millimetri, posata sugli occhi`);
      if (anima && !RM) gsap.fromTo(fr, { yPercent: -95, rotation: -4, opacity: 0 }, { yPercent: -50, rotation: 0, opacity: 1, duration: 0.7, ease: 'back.out(1.6)' });
    }
    $('#larghOut').textContent = T.w + ' mm';
    $$('#vassoio [data-m]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === T.m)));
    $$('#visi [data-viso]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.viso === T.viso)));
    consiglio(m);
    store.set('diottria-prova', T);
  }

  function consiglio(m) {
    const V = VISI[T.viso];
    const fit = V.buone.includes(m.forma) ? ['ok', 'Ti sta bene'] : V.meno.includes(m.forma) ? ['meh', 'Si può fare, ma non è la scelta più facile'] : ['ok', 'Buona scelta'];
    const diff = T.w - V.ideale;
    const misura = Math.abs(diff) <= 4 ? 'La larghezza è giusta per questo viso.' : diff > 0 ? `Un po' larga: prova a scendere verso ${V.ideale} mm.` : `Un po' stretta: prova a salire verso ${V.ideale} mm.`;
    $('#consiglio').innerHTML = `<p class="fit ${fit[0]}">${fit[1]}</p>
      <h3>${m.nome}, ${m.colore}</h3>
      <p>${V.perche} ${misura}</p>
      <p class="c-prezzo"><b>da ${m.prezzo} €</b> <span>linea ${m.linea}</span></p>
      <button class="btn btn-ink" type="button" id="provaPrenota">Prenota per provarla dal vivo</button>`;
    $('#provaPrenota').onclick = () => onPrenota(`Vorrei provare: ${m.nome.toLowerCase()} ${m.colore}, circa ${T.w} mm`);
  }

  $('#vassoio').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; T.m = b.dataset.m; off.x = off.y = 0; posa(true); onClic?.(); });
  $('#visi').addEventListener('click', e => { const b = e.target.closest('[data-viso]'); if (!b) return; T.viso = b.dataset.viso; posa(false); onClic?.(); });
  $('#largh').value = T.w;
  $('#largh').addEventListener('input', e => { T.w = +e.target.value; posa(false); });

  /* trascina per centrare */
  let start = null;
  fr.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation();
    fr.setPointerCapture(e.pointerId); fr.classList.add('drag'); stage.classList.add('toccato');
    const r = stage.getBoundingClientRect();
    start = { x: e.clientX, y: e.clientY, ox: off.x, oy: off.y, w: r.width, h: r.height };
  });
  fr.addEventListener('pointermove', e => {
    if (!start) return;
    off.x = Math.max(-12, Math.min(12, start.ox + (e.clientX - start.x) / start.w * 100));
    off.y = Math.max(-12, Math.min(12, start.oy + (e.clientY - start.y) / start.h * 100));
    fr.style.left = (OCCHI.x + off.x) + '%'; fr.style.top = (OCCHI.y + off.y) + '%';
  });
  const fine = () => { start = null; fr.classList.remove('drag'); };
  fr.addEventListener('pointerup', fine); fr.addEventListener('pointercancel', fine);
  const centra = () => { off.x = off.y = 0; if (RM) posa(false); else gsap.to(fr, { left: OCCHI.x + '%', top: OCCHI.y + '%', duration: 0.5, ease: 'power3.out' }); };
  fr.addEventListener('dblclick', centra);
  fr.addEventListener('keydown', e => {
    const k = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, -0.5], ArrowDown: [0, 0.5] }[e.key];
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); centra(); return; }
    if (!k) return;
    e.preventDefault(); e.stopPropagation();
    off.x = Math.max(-12, Math.min(12, off.x + k[0])); off.y = Math.max(-12, Math.min(12, off.y + k[1]));
    fr.style.left = (OCCHI.x + off.x) + '%'; fr.style.top = (OCCHI.y + off.y) + '%';
  });

  /* riflesso sulle lenti: si sposta con il puntatore come una finestra che passa sul vetro */
  if (!RM) {
    const setR = gsap.quickTo(fr, '--rx', { duration: 0.6, ease: 'power3.out' });
    stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); setR(((e.clientX - r.left) / r.width) * 100); });
  }

  posa(false);
}
