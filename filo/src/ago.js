// Il cursore è un ago col filo: dietro lascia una breve cucitura tratteggiata che svanisce.
import { $, FINE, RIDOTTO } from './util.js';

export function avviaAgo() {
  if (!FINE) return;
  document.documentElement.classList.add('con-ago');
  const ago = $('#ago');
  const cv = $('#filoCv');
  const g = cv.getContext('2d');
  let dpr = 1;
  const dim = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  };
  dim();
  addEventListener('resize', dim);

  const punti = []; // {x, y, t}
  let mx = -100, my = -100, ax = -100, ay = -100, ang = -45, sopra = false, visto = false;
  const VITA = 650;

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY;
    if (!visto) { ax = mx; ay = my; visto = true; ago.classList.add('on'); }
    const ultimo = punti[punti.length - 1];
    if (!ultimo || Math.hypot(mx - ultimo.x, my - ultimo.y) > 3) punti.push({ x: mx, y: my, t: performance.now() });
    const t = e.target;
    const su = !!t.closest?.('a, button, summary, label, [role="button"], .campione');
    if (su !== sopra) { sopra = su; ago.classList.toggle('punta', su); }
    ago.classList.toggle('testo', !!t.closest?.('input, textarea'));
  }, { passive: true });
  document.addEventListener('pointerleave', () => { ago.classList.remove('on'); visto = false; });
  addEventListener('pointerdown', () => ago.classList.add('buca'));
  addEventListener('pointerup', () => ago.classList.remove('buca'));

  function giro(now) {
    ax += (mx - ax) * 0.45; ay += (my - ay) * 0.45;
    // L'ago si inclina un po' verso dove va.
    const vx = mx - ax, vy = my - ay;
    if (Math.hypot(vx, vy) > 1.5) {
      const target = (Math.atan2(vy, vx) * 180) / Math.PI;
      let d = target - 135 - ang;
      d = ((d + 540) % 360) - 180;
      ang += Math.max(-8, Math.min(8, d * 0.12));
      ang = Math.max(-80, Math.min(-10, ang));
    } else ang += (-45 - ang) * 0.05;
    ago.style.transform = `translate3d(${ax}px, ${ay}px, 0) rotate(${ang + 45}deg)`;

    while (punti.length && now - punti[0].t > VITA) punti.shift();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, innerWidth, innerHeight);
    if (punti.length > 1 && !RIDOTTO) {
      g.lineWidth = 1.6;
      g.lineCap = 'round';
      g.setLineDash([6, 5]);
      // Il filo segue i punti; più è vecchio, più è trasparente.
      let off = 0;
      for (let i = 1; i < punti.length; i++) {
        const a = punti[i - 1], b = punti[i];
        const vita = 1 - (now - b.t) / VITA;
        g.strokeStyle = `rgba(179,38,30,${(vita * 0.9).toFixed(3)})`;
        g.lineDashOffset = -off;
        g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
        off += Math.hypot(b.x - a.x, b.y - a.y);
      }
      // Ultimo tratto: dal punto più recente alla cruna dell'ago.
      const l = punti[punti.length - 1];
      g.strokeStyle = 'rgba(179,38,30,.9)';
      g.lineDashOffset = -off;
      g.beginPath(); g.moveTo(l.x, l.y); g.lineTo(ax, ay); g.stroke();
    }
    requestAnimationFrame(giro);
  }
  requestAnimationFrame(giro);
}
