/* Il libretto: tutti i contenuti leggibili in una colonna. È "Salta l'esperienza" e anche
   la versione statica (senza WebGL o con movimento ridotto). */
import { STOPS, SCUOLA, APEX } from './data.js';
import { C } from './content.js';
import { signURL } from './signs.js';
import { createQuiz } from './quiz.js';

const ORDER = ['patenti', 'strada', 'orari', 'istruttori', 'genitori', 'dove', 'quiz', 'arrivo'];
const TITLES = { patenti: 'Patenti e prezzi', strada: 'La strada per la patente', orari: 'Orari della teoria', istruttori: 'Chi ti siede accanto', genitori: 'Per i genitori', dove: 'Dove siamo', quiz: 'Quiz: quanto ne sai già?', arrivo: 'Iscriviti' };

export function buildLibretto(el, { road, goTo, onIscriviti }) {
  el.innerHTML = `<div class="lb-in">
    <header class="lb-cover">
      <img class="lb-sky" src="assets/img/cielo-s.webp" srcset="assets/img/cielo-s.webp 800w, assets/img/cielo-l.webp 1344w" sizes="(max-width: 860px) 100vw, 860px" alt="" width="800" height="343">
      <div class="lb-cover-t">
        <p class="lb-kick">Libretto · tutto in una pagina</p>
        <h1 id="lbT">Autoscuola Marengo</h1>
        <p class="lb-sub">${SCUOLA.via}, Alessandria. Dal ${SCUOLA.dal}. Patenti B, moto, AM e recupero punti.</p>
        <div class="lb-cta"><button type="button" class="btn btn-blu" data-iscrivi="">Iscriviti</button><a class="btn btn-ghost" href="tel:+390131000000">Chiama ${SCUOLA.tel}</a>
        ${road ? '<button type="button" class="btn btn-ghost lb-close">Torna alla strada</button>' : ''}</div>
      </div>
    </header>
    <nav class="lb-idx" aria-label="Indice del libretto"><ol>${ORDER.map((id, i) => `<li><a href="#lb-${id}"><span>${String(i + 1).padStart(2, '0')}</span>${TITLES[id]}</a></li>`).join('')}</ol></nav>
    ${ORDER.map((id, i) => `
      <section class="lb-sec" id="lb-${id}" aria-labelledby="lbh-${id}">
        <div class="lb-sec-h"><img class="lb-sign" src="${signURL(STOPS.find(s => s.id === id).sign)}" alt="" width="64" height="64"><p class="lb-pg">Pagina ${i + 1}</p><h2 id="lbh-${id}">${TITLES[id]}</h2>
        ${road && id !== 'quiz' ? `<button type="button" class="btn btn-s btn-ghost lb-go" data-go="${id}">Vai al cartello</button>` : ''}</div>
        <div class="lb-body lb-${id}">${id === 'quiz' ? `<p class="lead">Dieci domande vero o falso, come all'esame. Hai 4 minuti e puoi sbagliarne al massimo una.${road ? ' Qui si risponde a bottoni; sulla strada ogni domanda è un bivio.' : ''}</p>${road ? '<button type="button" class="btn btn-ghost btn-s lb-go" data-go="quiz">Fallo guidando, sulla strada</button>' : ''}<div class="lb-quiz"></div>` : C[id]()}</div>
      </section>`).join('')}
    <footer class="lb-foot">
      <p>${SCUOLA.disclaimer}</p>
      <a class="apex-badge" href="${APEX.url}" target="_blank" rel="noopener">${APEX.t}</a>
    </footer>
  </div>`;
  const quiz = createQuiz(el.querySelector('.lb-quiz'), { road: false, onIscriviti });
  el.querySelectorAll('.lb-go').forEach(b => b.addEventListener('click', () => goTo?.(b.dataset.go)));
  el.querySelectorAll('.lb-idx a').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); const t = el.querySelector(a.getAttribute('href'));
    t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    t.querySelector('h2').setAttribute('tabindex', '-1'); t.querySelector('h2').focus({ preventScroll: true });
  }));
  return { quiz };
}
