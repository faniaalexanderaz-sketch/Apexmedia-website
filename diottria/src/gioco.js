/* "Quanto vedi?": righe di lettere di Sloan sempre più piccole. È un gioco, non un esame. */
import { gsap } from 'gsap';
import { GIOCO } from './data.js';

const $ = (s, r = document) => r.querySelector(s);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initGioco({ onPrenota }) {
  const L = GIOCO.lettere.split(''), M = GIOCO.misure;
  let riga = 0, target = '';
  const el = $('#gLettere'), box = $('#tavolaG'), input = $('#gInput'), esito = $('#gEsito');

  const misura = () => {
    const scala = Math.min(1, (box.clientWidth - 32) / 640, (box.clientHeight - 60) / 190);
    return Math.max(11, Math.round(M[riga] * (riga < 6 ? scala : Math.max(scala, 0.7))));
  };
  function mostra(nuova) {
    if (nuova) { let s = ''; while (s.length < 5) { const c = L[Math.floor(Math.random() * L.length)]; if (!s.includes(c)) s += c; } target = s; }
    el.style.fontSize = misura() + 'px';
    el.textContent = target;
    el.setAttribute('aria-label', `Riga ${riga + 1}: lettere da leggere`);
    $('#gRiga').innerHTML = `<b>Riga ${riga + 1} di 10</b> <span>${riga + 1}/10</span>`;
  }
  $('#gForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = input.value.toUpperCase().replace(/\s/g, '');
    if (!v) { esito.innerHTML = '<p>Scrivi le lettere che vedi, anche se non sei sicuro.</p>'; input.focus(); return; }
    let ok = 0; for (let i = 0; i < 5; i++) if (v[i] === target[i]) ok++;
    if (ok >= 4 && riga < 9) {
      riga++;
      esito.innerHTML = `<p>Giusto, ${ok} su 5. Scendiamo di una riga.</p>`;
      if (RM) mostra(true);
      else gsap.timeline().to(el, { filter: 'blur(10px)', opacity: 0, duration: 0.2 }).add(() => mostra(true)).fromTo(el, { filter: 'blur(14px)', opacity: 0 }, { filter: 'blur(0px)', opacity: 1, duration: 0.45, ease: 'power2.out' });
      input.value = ''; input.focus();
      return;
    }
    const arrivato = ok >= 4 ? 10 : riga;
    esito.innerHTML = `<p>${ok >= 4 ? 'Tutte e dieci le righe. Niente male.' : `Qui ti sei fermato: le lettere erano <b>${target}</b>.`} Con questo schermo e a questa distanza leggi bene fino alla riga <b>${arrivato}/10</b>.</p>
      <p>Per sapere come vedi davvero servono la tavola vera, la luce giusta e 30 minuti.</p>
      <div class="g-azioni"><button class="btn btn-ink" type="button" id="gPrenota">Prenota l'esame vero</button><button class="btn btn-line" type="button" id="gDaCapo">Rigioca</button></div>`;
    $('#gPrenota').onclick = onPrenota;
    $('#gDaCapo').onclick = () => { riga = 0; esito.innerHTML = ''; input.value = ''; mostra(true); input.focus(); };
  });
  mostra(true);
  addEventListener('resize', () => mostra(false));
}
