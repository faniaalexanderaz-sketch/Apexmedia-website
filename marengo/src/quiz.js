/* Quiz vero/falso: 10 domande, 4 minuti, al massimo 1 errore (numeri in data.js).
   Classifica di oggi in localStorage. La "scheda d'esame" della home. */
import { DOMANDE, QUIZ, esc } from './data.js';
import { PICTO } from './picto.js';

const store = {
  get(k, d) { try { const v = localStorage.getItem('marengo:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('marengo:' + k, JSON.stringify(v)); } catch (e) {} }
};
export const fmt = s => { s = Math.max(0, s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const todayKey = () => { const d = new Date(); return `classifica-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

export function boardHTML(meId) {
  const list = store.get(todayKey(), []).sort((a, b) => a.e - b.e || a.t - b.t).slice(0, 8);
  if (!list.length) return '<p class="board-empty">Ancora nessuno oggi. Il primo posto è libero.</p>';
  return `<ol class="board">${list.map((r, i) => `<li class="${r.id === meId ? 'me' : ''}"><span class="b-pos">${i + 1}</span><span class="b-n">${esc(r.n)}</span><span class="b-s">${DOMANDE.length - r.e} su ${DOMANDE.length} in ${fmt(r.t)}</span></li>`).join('')}</ol>`;
}

const SI = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12.5l5.2 5.2L20 6.6" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const NO = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>';
const minuti = Math.round(QUIZ.limite / 60);

/* opts: { onIscriviti(), onState(s), onSaved() } */
export function createQuiz(root, opts = {}) {
  root.classList.add('qz');
  root.innerHTML = `
    <div class="qz-screen qz-start">
      <ul class="qz-rules"><li><b>${DOMANDE.length}</b> domande vero o falso</li><li><b>${minuti}</b> minuti</li><li><b>${QUIZ.maxErr}</b> errore ammesso</li></ul>
      <button class="btn btn-vai btn-xl qz-go" type="button">Inizia la simulazione</button>
      <p class="fine">Simulazione dimostrativa, non sostituisce i quiz ministeriali.</p>
      <h3 class="board-t">Classifica di oggi</h3><div class="qz-board0"></div>
    </div>
    <div class="qz-screen qz-run" hidden>
      <div class="qz-top">
        <p class="qz-n" aria-live="polite"></p>
        <p class="qz-timer" role="timer" aria-label="Tempo rimasto">${fmt(QUIZ.limite)}</p>
      </div>
      <ol class="qz-prog" aria-hidden="true"></ol>
      <div class="qz-q"><div class="qz-sign" aria-hidden="true"></div><p class="qz-text" tabindex="-1"></p></div>
      <div class="qz-ans">
        <button class="qz-a qz-v" type="button" data-v="true"><span class="qz-box" aria-hidden="true">V</span><span>Vero</span></button>
        <button class="qz-a qz-f" type="button" data-v="false"><span class="qz-box" aria-hidden="true">F</span><span>Falso</span></button>
      </div>
      <div class="qz-fb" hidden aria-live="assertive">
        <p class="qz-verdict"></p><p class="qz-why"></p>
        <button class="btn btn-vai qz-next" type="button">Avanti</button>
      </div>
    </div>
    <div class="qz-screen qz-end" hidden>
      <p class="qz-verdict-big" tabindex="-1"></p>
      <p class="qz-score"></p>
      <div class="qz-end-cta">
        <a class="btn btn-vai qz-isc" href="#iscriviti" data-iscrivi="">Iscriviti</a>
        <button class="btn btn-linea qz-again" type="button">Rifai il quiz</button>
      </div>
      <form class="qz-save" novalidate>
        <label for="nickB">Il tuo nome in classifica</label>
        <div class="qz-save-row"><input id="nickB" maxlength="16" autocomplete="nickname" placeholder="Es. Giulia"><button class="btn btn-linea" type="submit">Salva</button></div>
        <p class="err" hidden>Scrivi un nome, anche solo l'iniziale.</p>
        <p class="ok" hidden>Salvato. Ora sei in classifica.</p>
      </form>
      <h3 class="board-t">Classifica di oggi</h3><div class="qz-board"></div>
    </div>`;
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  let q = null, busy = false;

  const show = name => ['start', 'run', 'end'].forEach(n => { $('.qz-' + n).hidden = n !== name; });
  const renderBoard0 = () => { $('.qz-board0').innerHTML = boardHTML(); };
  renderBoard0();

  function prog() {
    $('.qz-prog').innerHTML = DOMANDE.map((_, i) => `<li class="${q.marks[i] === true ? 'ok' : q.marks[i] === false ? 'ko' : i === q.i ? 'cur' : ''}"></li>`).join('');
  }
  function renderQ() {
    const d = DOMANDE[q.i];
    q.answered = false;
    $('.qz-n').textContent = `Domanda ${q.i + 1} di ${DOMANDE.length}`;
    $('.qz-text').textContent = d.q;
    $('.qz-sign').innerHTML = PICTO[d.s] || '';
    $$('.qz-a').forEach(b => { b.disabled = false; b.classList.remove('picked', 'right', 'wrong'); });
    $('.qz-fb').hidden = true; root.classList.remove('is-fb');
    prog();
    opts.onState?.({ phase: 'ask', i: q.i });
  }
  function tick() {
    q.left--;
    const t = $('.qz-timer'); t.textContent = fmt(q.left); t.classList.toggle('low', q.left <= 30);
    if (q.left <= 0) finish(true);
  }
  function start() {
    clearInterval(q?.timer);
    q = { i: 0, ok: 0, ko: 0, left: QUIZ.limite, start: Date.now(), marks: [], savedId: null, done: false };
    $('.qz-timer').textContent = fmt(QUIZ.limite); $('.qz-timer').classList.remove('low');
    show('run'); renderQ();
    q.timer = setInterval(tick, 1000);
    $('.qz-text').focus({ preventScroll: true });
  }
  async function answer(val) {
    if (!q || q.answered || busy || q.done) return;
    q.answered = true; busy = true;
    const d = DOMANDE[q.i], right = val === d.a;
    q.marks[q.i] = right; right ? q.ok++ : q.ko++;
    $$('.qz-a').forEach(b => { b.disabled = true; if (String(val) === b.dataset.v) b.classList.add('picked', right ? 'right' : 'wrong'); });
    opts.onState?.({ phase: 'drive', i: q.i, val, right });
    if (opts.drive) await opts.drive(q.i, val);
    busy = false;
    if (q.done) return;
    const fb = $('.qz-fb');
    fb.classList.toggle('bad', !right);
    $('.qz-verdict').innerHTML = (right ? SI : NO) + `<span>${right ? 'Giusto.' : `Sbagliato. La risposta era «${d.a ? 'Vero' : 'Falso'}».`}</span>`;
    $('.qz-why').textContent = d.why;
    $('.qz-next').textContent = q.i === DOMANDE.length - 1 ? 'Vedi il risultato' : 'Avanti';
    fb.hidden = false; root.classList.add('is-fb'); prog();
    opts.onState?.({ phase: 'feedback', i: q.i, right });
    $('.qz-next').focus({ preventScroll: true });
  }
  async function next() {
    if (busy || !q || q.done) return;
    if (q.i < DOMANDE.length - 1) {
      q.i++;
      if (opts.toNext) { busy = true; root.classList.add('is-moving'); $('.qz-fb').hidden = true; await opts.toNext(q.i); root.classList.remove('is-moving'); busy = false; }
      if (q.done) return;
      renderQ(); $('.qz-text').focus({ preventScroll: true });
    } else finish(false);
  }
  function finish(timeout) {
    if (!q || q.done) return;
    q.done = true; clearInterval(q.timer);
    const errors = DOMANDE.length - q.ok;
    q.errors = errors; q.time = Math.min(QUIZ.limite, Math.round((Date.now() - q.start) / 1000));
    const pass = errors <= QUIZ.maxErr && !timeout;
    const v = $('.qz-verdict-big');
    v.textContent = timeout ? 'Tempo scaduto' : pass ? 'Promosso' : 'Respinto';
    v.className = 'qz-verdict-big ' + (pass ? 'ok' : 'ko');
    $('.qz-score').textContent = `${DOMANDE.length - errors} giuste su ${DOMANDE.length}, in ${fmt(q.time)}` + (pass ? '. Sei pronto per la teoria.' : `. Nella simulazione puoi sbagliarne al massimo ${QUIZ.maxErr}.`);
    $('.qz-save .ok').hidden = true; $('.qz-save .err').hidden = true; $('.qz-save button').disabled = false;
    $('.qz-board').innerHTML = boardHTML();
    root.classList.remove('is-fb', 'is-moving');
    show('end');
    opts.onState?.({ phase: 'end', pass, timeout });
    v.focus({ preventScroll: true });
  }

  $('.qz-go').addEventListener('click', start);
  $('.qz-again').addEventListener('click', () => { if (opts.onAgain) opts.onAgain(); else start(); });
  $$('.qz-a').forEach(b => {
    b.addEventListener('click', () => answer(b.dataset.v === 'true'));
  });
  $('.qz-next').addEventListener('click', next);
  root.addEventListener('keydown', e => {
    if (e.target.matches('input') || $('.qz-run').hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'v') answer(true); else if (k === 'f') answer(false);
  });
  $('.qz-isc').addEventListener('click', () => opts.onIscriviti?.());
  $('.qz-save').addEventListener('submit', e => {
    e.preventDefault();
    const inp = $('.qz-save input'), name = inp.value.trim().slice(0, 16);
    if (!name) { $('.qz-save .err').hidden = false; inp.focus(); return; }
    const list = store.get(todayKey(), []);
    q.savedId = Date.now();
    list.push({ id: q.savedId, n: name, e: q.errors, t: q.time });
    store.set(todayKey(), list);
    $('.qz-save .err').hidden = true; $('.qz-save .ok').hidden = false; $('.qz-save button').disabled = true;
    $('.qz-board').innerHTML = boardHTML(q.savedId); renderBoard0();
    opts.onSaved?.();
  });

  return {
    start, answer, next,
    get running() { return !!q && !q.done && !$('.qz-run').hidden; },
    get waiting() { return !!q && !q.done && !q.answered && !busy; },
    get feedback() { return !!q && !q.done && root.classList.contains('is-fb'); },
    get index() { return q ? q.i : 0; },
    stop() { if (q) { q.done = true; clearInterval(q.timer); } },
    reset() { this.stop(); show('start'); renderBoard0(); }
  };
}
