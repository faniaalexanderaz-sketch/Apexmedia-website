/* Quiz vero/falso: 10 domande, 4 minuti, al massimo 1 errore. Classifica di oggi in localStorage.
   Stesso motore per la strada (ogni domanda è un bivio) e per il libretto (a bottoni). */
import { DOMANDE, QUIZ, esc } from './data.js';
import { PICTO } from './signs.js';

const store = {
  get(k, d) { try { const v = localStorage.getItem('marengo:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('marengo:' + k, JSON.stringify(v)); } catch (e) {} }
};
export const fmt = s => { s = Math.max(0, s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const todayKey = () => { const d = new Date(); return `classifica-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

export function boardHTML(meId) {
  const list = store.get(todayKey(), []).sort((a, b) => a.e - b.e || a.t - b.t).slice(0, 8);
  if (!list.length) return '<p class="board-empty">Ancora nessuno oggi. Il primo posto è libero.</p>';
  return `<ol class="board">${list.map((r, i) => `<li class="${r.id === meId ? 'me' : ''}"><span class="b-pos">${i + 1}</span><span class="b-n">${esc(r.n)}</span><span class="b-s">${10 - r.e}/10 · ${fmt(r.t)}</span></li>`).join('')}</ol>`;
}

/* opts: { road: bool, drive(i, val) -> Promise, toNext(i) -> Promise, onExit(), onIscriviti(), onState(s) } */
export function createQuiz(root, opts = {}) {
  const road = !!opts.road;
  root.classList.add('qz', road ? 'qz-road' : 'qz-book');
  root.innerHTML = `
    <div class="qz-screen qz-start" ${road ? 'hidden' : ''}>
      <ul class="qz-rules"><li><b>10</b> domande</li><li><b>4:00</b> minuti</li><li><b>1</b> errore ammesso</li></ul>
      <button class="btn btn-blu qz-go" type="button">Inizia la simulazione</button>
      <p class="fine">Simulazione dimostrativa, non sostituisce i quiz ministeriali.</p>
      <h4 class="board-t">Classifica di oggi</h4><div class="qz-board0"></div>
    </div>
    <div class="qz-screen qz-run" hidden>
      <div class="qz-card">
        <div class="qz-top">
          <p class="qz-n" aria-live="polite"></p>
          <ol class="qz-prog" aria-hidden="true"></ol>
          <p class="qz-timer" role="timer" aria-label="Tempo rimasto">4:00</p>
          ${road ? '<button class="btn btn-ghost btn-s qz-exit" type="button">Esci dal quiz</button>' : ''}
        </div>
        <div class="qz-q"><div class="qz-sign" aria-hidden="true"></div><p class="qz-text" tabindex="-1"></p></div>
        <div class="qz-fb" hidden aria-live="assertive"><p class="qz-verdict"></p><p class="qz-why"></p>
          <button class="btn btn-blu qz-next" type="button">Avanti</button></div>
        ${road ? '<p class="qz-hint">Scegli la strada: <b>Vero</b> a sinistra, <b>Falso</b> a destra. Tasti ← → oppure V e F.</p>' : ''}
      </div>
      <div class="qz-ans">
        <button class="qz-a qz-v" type="button" data-v="true"><span class="qz-arr" aria-hidden="true">←</span><span>Vero</span><kbd aria-hidden="true">V</kbd></button>
        <button class="qz-a qz-f" type="button" data-v="false"><span>Falso</span><kbd aria-hidden="true">F</kbd><span class="qz-arr" aria-hidden="true">→</span></button>
      </div>
    </div>
    <div class="qz-screen qz-end" hidden>
      <div class="qz-card">
        <p class="qz-verdict-big" tabindex="-1"></p>
        <p class="qz-score"></p>
        <form class="qz-save" novalidate>
          <label for="${road ? 'nickR' : 'nickB'}">Il tuo nome in classifica</label>
          <div class="qz-save-row"><input id="${road ? 'nickR' : 'nickB'}" maxlength="16" autocomplete="nickname" placeholder="Es. Giulia"><button class="btn btn-blu btn-s" type="submit">Salva</button></div>
          <p class="err" hidden>Scrivi un nome, anche solo l'iniziale.</p>
          <p class="ok" hidden>Salvato. Ora sei in classifica.</p>
        </form>
        <h4 class="board-t">Classifica di oggi</h4><div class="qz-board"></div>
        <div class="qz-end-cta">
          ${road ? '<button class="btn btn-blu qz-resume" type="button">Riprendi la strada</button>' : ''}
          <button class="btn btn-ghost qz-again" type="button">Rifai il quiz</button>
          <button class="btn btn-ghost qz-isc" type="button">Iscriviti</button>
        </div>
      </div>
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
    $('.qz-verdict').textContent = right ? 'Giusto.' : `Sbagliato. La risposta era «${d.a ? 'Vero' : 'Falso'}».`;
    $('.qz-why').textContent = d.why;
    $('.qz-next').textContent = q.i === DOMANDE.length - 1 ? 'Vedi il risultato' : 'Prossimo bivio';
    if (!road) $('.qz-next').textContent = q.i === DOMANDE.length - 1 ? 'Vedi il risultato' : 'Avanti';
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
    b.addEventListener('pointerenter', () => opts.onHover?.(b.dataset.v === 'true'));
    b.addEventListener('pointerleave', () => opts.onHover?.(null));
  });
  $('.qz-next').addEventListener('click', next);
  $('.qz-exit')?.addEventListener('click', () => { if (q) { q.done = true; clearInterval(q.timer); } opts.onExit?.(); });
  $('.qz-resume')?.addEventListener('click', () => opts.onExit?.());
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
    reset() { this.stop(); show(road ? 'run' : 'start'); renderBoard0(); }
  };
}
