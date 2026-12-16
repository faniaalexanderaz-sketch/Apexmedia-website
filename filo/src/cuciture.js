// Cuciture tratteggiate tra i cartamodelli: si calcolano dalla posizione dei fogli
// e si disegnano punto dopo punto quando la tappa entra nello schermo.
import gsap from 'gsap';
import { $$, RIDOTTO } from './util.js';

let n = 0;
export function cuciture() {
  $$('.cuciture').forEach((svg) => {
    const tappa = svg.closest('.tappa');
    const R = tappa.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
    const disegnata = svg.dataset.fatto === '1';
    let html = '';
    svg.dataset.cuci.split(';').forEach((cop) => {
      const [a, b] = cop.split('>').map((id) => document.getElementById(id));
      if (!a || !b) return;
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      const ca = { x: ra.left + ra.width / 2 - R.left, y: ra.top + ra.height / 2 - R.top };
      const cb = { x: rb.left + rb.width / 2 - R.left, y: rb.top + rb.height / 2 - R.top };
      let p1, p2, c1, c2;
      if (Math.abs(cb.x - ca.x) > Math.abs(cb.y - ca.y) * 0.9) {
        const dir = cb.x > ca.x ? 1 : -1;
        p1 = { x: ca.x + (dir * ra.width) / 2 + dir * 6, y: ca.y + ra.height * 0.18 };
        p2 = { x: cb.x - (dir * rb.width) / 2 - dir * 6, y: cb.y - rb.height * 0.18 };
        const k = Math.abs(p2.x - p1.x) * 0.5;
        c1 = { x: p1.x + dir * k, y: p1.y + 40 }; c2 = { x: p2.x - dir * k, y: p2.y - 40 };
      } else {
        const dir = cb.y > ca.y ? 1 : -1;
        p1 = { x: ca.x + ra.width * 0.2, y: ca.y + (dir * ra.height) / 2 + dir * 6 };
        p2 = { x: cb.x - rb.width * 0.2, y: cb.y - (dir * rb.height) / 2 - dir * 6 };
        const k = Math.abs(p2.y - p1.y) * 0.6;
        c1 = { x: p1.x + 30, y: p1.y + dir * k }; c2 = { x: p2.x - 30, y: p2.y - dir * k };
      }
      const d = `M${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
      const id = 'cm' + n++;
      html += `<mask id="${id}" maskUnits="userSpaceOnUse"><path d="${d}" class="cuc-m" pathLength="1" style="stroke-dashoffset:${disegnata ? 0 : 1}"/></mask>
        <path d="${d}" class="cuc" mask="url(#${id})"/>
        <circle class="cuc-nodo" cx="${p1.x.toFixed(1)}" cy="${p1.y.toFixed(1)}" r="3"/><circle class="cuc-nodo" cx="${p2.x.toFixed(1)}" cy="${p2.y.toFixed(1)}" r="3"/>`;
    });
    svg.innerHTML = html;
  });
}

export function disegnaCuciture(svg) {
  svg.dataset.fatto = '1';
  const m = svg.querySelectorAll('.cuc-m');
  if (RIDOTTO) { m.forEach((p) => (p.style.strokeDashoffset = 0)); return; }
  gsap.to(m, { strokeDashoffset: 0, duration: 1.4, ease: 'power1.inOut', stagger: 0.35, delay: 0.3 });
}
