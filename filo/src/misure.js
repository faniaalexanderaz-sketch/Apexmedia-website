// Guida per prendere da soli le 6 misure: un disegno animato per ognuna.
import gsap from 'gsap';
import { MISURE } from './data.js';
import { conf, cambia, misureComplete } from './stato.js';
import { RIDOTTO } from './util.js';

const CORPO = 'M72 47 L72 52 Q70 56 60 58 L47 62 Q39 65 38 76 L33 132 Q32 139 37 139 L41 139 L45 86 L48 86 L50 152 L110 152 L112 86 L115 86 L119 139 L123 139 Q128 139 127 132 L122 76 Q121 65 113 62 L100 58 Q90 56 88 52 L88 47';
const SEGNI = {
  collo: '<ellipse cx="80" cy="52" rx="10" ry="3.2"/>',
  torace: '<ellipse cx="80" cy="78" rx="34" ry="5"/>',
  vita: '<ellipse cx="80" cy="112" rx="31" ry="5"/>',
  spalle: '<path d="M46 61 Q80 50 114 61"/>',
  manica: '<path d="M115 62 Q122 70 122 78 L125 137"/>',
  lunghezza: '<path d="M80 49 L80 152"/>',
};

export function figura(id) {
  return `<svg class="figura" viewBox="0 0 160 170" aria-hidden="true">
    <path class="fig-linea" d="${CORPO}"/>
    <circle class="fig-linea" cx="80" cy="33" r="14"/>
    <path class="fig-cuc" d="M80 58 L80 150"/>
    <g class="fig-nastro">${SEGNI[id]}</g>
    <g class="fig-punti">${SEGNI[id]}</g>
  </svg>`;
}

let i = 0;
export function guidaMisure(host) {
  i = Math.max(0, MISURE.findIndex((m) => typeof conf.misure.valori[m.id] !== 'number'));
  if (misureComplete() && conf.misure.modo === 'sole') i = MISURE.length;
  disegna(host);
}

function disegna(host) {
  if (i >= MISURE.length) return riepilogo(host);
  const m = MISURE[i];
  const v = conf.misure.valori[m.id];
  host.innerHTML = `
    <div class="guida">
      <p class="mono piccolo guida-n">Misura ${i + 1} di ${MISURE.length}</p>
      <div class="guida-barra" aria-hidden="true">${MISURE.map((x, k) => `<i class="${k < i ? 'fatta' : k === i ? 'adesso' : ''}"></i>`).join('')}</div>
      <div class="guida-corpo">
        ${figura(m.id)}
        <div>
          <h4 class="titolo-s">${m.nome}</h4>
          <p class="corpo">${m.come}</p>
          <div class="misura-in">
            <button type="button" class="tondino" data-piu="-0.5" aria-label="Meno mezzo centimetro">−</button>
            <label><span class="sr">${m.nome} in centimetri</span>
              <input id="inMisura" type="number" inputmode="decimal" step="0.5" min="${m.min}" max="${m.max}" placeholder="${m.tipico}" value="${v ?? ''}">
            </label><span class="mono">cm</span>
            <button type="button" class="tondino" data-piu="0.5" aria-label="Più mezzo centimetro">+</button>
          </div>
          <p class="mono piccolo grigio" id="misuraNota">Di solito tra ${m.min} e ${m.max} cm.</p>
        </div>
      </div>
      <div class="guida-az">
        ${i > 0 ? '<button type="button" class="btn btn-linea" data-guida="-1">Misura prima</button>' : ''}
        <button type="button" class="btn btn-pieno" data-guida="1">${i === MISURE.length - 1 ? 'Ho finito' : 'Prossima misura'}</button>
      </div>
    </div>`;
  const svg = host.querySelector('.figura');
  if (!RIDOTTO) {
    const n = svg.querySelectorAll('.fig-nastro > *');
    n.forEach((p) => { p.setAttribute('pathLength', 1); });
    gsap.fromTo(n, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', delay: 0.15 });
    gsap.fromTo(svg.querySelectorAll('.fig-punti > *'), { opacity: 0 }, { opacity: 1, duration: 0.4, delay: 1.1 });
  }
  const input = host.querySelector('#inMisura');
  host.onclick = (e) => {
    const p = e.target.closest('[data-piu]');
    if (p) {
      const base = parseFloat(input.value) || m.tipico;
      input.value = Math.min(m.max, Math.max(m.min, base + +p.dataset.piu));
      salva(m, input, host);
      return;
    }
    const g = e.target.closest('[data-guida]');
    if (g) {
      if (+g.dataset.guida > 0 && !salva(m, input, host, true)) return;
      i += +g.dataset.guida;
      disegna(host);
      host.scrollIntoView({ behavior: RIDOTTO ? 'auto' : 'smooth', block: 'nearest' });
      return;
    }
    const r = e.target.closest('[data-rifai]');
    if (r) { i = +r.dataset.rifai; disegna(host); return; }
    const f = e.target.closest('[data-vest]');
    if (f) { cambia({ vestibilita: f.dataset.vest }); riepilogo(host); }
  };
  input.addEventListener('change', () => salva(m, input, host));
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') host.querySelector('[data-guida="1"]').click(); });
}

function salva(m, input, host, obbligo = false) {
  const v = parseFloat(String(input.value).replace(',', '.'));
  const nota = host.querySelector('#misuraNota');
  if (Number.isNaN(v)) {
    if (obbligo) { nota.textContent = `Scrivi la misura in centimetri (tra ${m.min} e ${m.max}).`; nota.classList.add('errore'); input.focus(); }
    return false;
  }
  if (v < m.min || v > m.max) {
    nota.textContent = `${v} cm ci sembra strano per ${m.nome.toLowerCase()}: rimisura, di solito è tra ${m.min} e ${m.max}.`;
    nota.classList.add('errore');
    input.focus();
    return false;
  }
  nota.textContent = 'Segnata.';
  nota.classList.remove('errore');
  cambia({ misure: { ...conf.misure, modo: 'sole', valori: { ...conf.misure.valori, [m.id]: Math.round(v * 2) / 2 } } });
  return true;
}

function riepilogo(host) {
  const VEST = [['aderente', 'Aderente'], ['regolare', 'Regolare'], ['comoda', 'Comoda']];
  host.innerHTML = `
    <div class="guida">
      <p class="mono piccolo guida-n">Fatto: le tue sei misure</p>
      <ul class="misure-lista">${MISURE.map((m, k) => `<li><button type="button" data-rifai="${k}"><span>${m.nome}</span><b class="mono">${String(conf.misure.valori[m.id]).replace('.', ',')} cm</b><span class="mono piccolo">cambia</span></button></li>`).join('')}</ul>
      <div class="riga-scelta">
        <p>Come la vuoi portare?</p>
        <div class="segmenti" role="group" aria-label="Vestibilità">${VEST.map(([id, n]) => `<button type="button" class="chip ${conf.vestibilita === id ? 'scelto' : ''}" data-vest="${id}" aria-pressed="${conf.vestibilita === id}">${n}</button>`).join('')}</div>
      </div>
      <p class="corpo">Prima di tagliare controlliamo che i numeri tornino. Se qualcosa non ci convince ti chiamiamo.</p>
    </div>`;
  host.onclick = (e) => {
    const r = e.target.closest('[data-rifai]');
    if (r) { i = +r.dataset.rifai; disegna(host); return; }
    const f = e.target.closest('[data-vest]');
    if (f) { cambia({ vestibilita: f.dataset.vest }); riepilogo(host); }
  };
}

// Piccoli disegni per i colli e i polsi (scelte del passo 2).
const COLLI_SVG = {
  italiano: '<path d="M30 14 L40 30 L50 14"/><path d="M30 14 L18 40 L36 34 L40 30"/><path d="M50 14 L62 40 L44 34 L40 30"/><path d="M30 14 Q40 9 50 14"/>',
  francese: '<path d="M30 14 L40 30 L50 14"/><path d="M30 14 L10 32 L34 33 L40 30"/><path d="M50 14 L70 32 L46 33 L40 30"/><path d="M30 14 Q40 9 50 14"/>',
  buttondown: '<path d="M30 14 L40 30 L50 14"/><path d="M30 14 L20 42 L36 34 L40 30"/><path d="M50 14 L60 42 L44 34 L40 30"/><path d="M30 14 Q40 9 50 14"/><circle cx="23" cy="38" r="1.6"/><circle cx="57" cy="38" r="1.6"/>',
  coreano: '<path d="M28 18 Q40 12 52 18 L52 26 Q40 21 28 26 Z"/><path d="M40 24 L40 46"/>',
};
export const disegnoCollo = (id) => `<svg class="ico-opz" viewBox="0 0 80 50" aria-hidden="true">${COLLI_SVG[id]}<path class="sottile" d="M40 30 L40 48"/></svg>`;
export const disegnoPolso = (id) => `<svg class="ico-opz" viewBox="0 0 80 50" aria-hidden="true">${id === 'gemelli'
  ? '<path d="M14 10 L14 40 L66 40 L66 10"/><path d="M14 22 L66 22"/><path d="M14 10 L66 10"/><circle cx="58" cy="31" r="3.4"/><path d="M58 31 L58 22"/>'
  : '<path d="M14 12 Q14 10 16 10 L64 10 Q66 10 66 12 L66 40 L14 40 Z"/><circle cx="57" cy="25" r="3"/><path class="sottile" d="M48 25 L52 25"/>'}</svg>`;
