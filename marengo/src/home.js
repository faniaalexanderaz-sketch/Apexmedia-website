/* Autoscuola Marengo · home "segnaletica": logo a cartello, segnali, patenti come cartelli blu. */
import { gsap } from 'gsap';
import { SCUOLA, PATENTI, TAPPE, TEORIA, ISTRUTTORI, GENITORI, PORTARE, statoSegreteria, argomentoOggi } from './data.js';
import { MAPPA } from './content.js';
import { createQuiz } from './quiz.js';
import { initIscrizione, openIscrizione } from './iscrizione.js';
import { S, P, LOGO } from './segnali.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- logo e segnali ---------- */
$$('.logo-i').forEach(e => { e.innerHTML = LOGO; });
$('.hv-roof').innerHTML = S.scuolaGuida();
$('.hv-stop').innerHTML = S.stop();
$('.hv-lim').innerHTML = S.limite(50);
$('.hv-prec').innerHTML = S.precedenza();
$('.hv-rot').innerHTML = S.rotatoria();
$('.hv-p').innerHTML = S.parcheggio();

/* stato segreteria nel kicker */
const st = statoSegreteria();
$('#stato').textContent = st.t;
$('.kick').classList.toggle('on', st.aperta);

/* ticker: testo e segnali alternati */
const TK = ['Patente B', S.stop('tk-s'), 'Moto A1 · A2 · A', S.limite(50, 'tk-s'), 'AM da 14 anni', S.rotatoria('tk-s'), 'Recupero punti', S.precedenza('tk-s'), 'Teoria lun–ven 18:00', S.parcheggio('tk-s'), 'Doppi comandi', S.pericolo('tk-s')];
const tkHTML = TK.map(x => x.startsWith('<svg') ? x : `<span>${x}</span>`).join('');
$('.tk-track').innerHTML = `<div class="tk-g">${tkHTML}</div><div class="tk-g">${tkHTML}</div>`;

/* ---------- patenti come cartelli blu ---------- */
const PIC = { B: P.auto, A: P.moto, AM: P.scooter, PUNTI: P.punti };
$('#pk').innerHTML = PATENTI.map(p => `
  <li class="pk-i${p.id === 'B' ? ' pk-top' : ''}">
    ${p.id === 'B' ? '<p class="pk-flag">La più scelta</p>' : ''}
    <div class="pk-sign"><span class="pk-pic">${PIC[p.id]}</span><span class="pk-sig">${p.sigla}</span></div>
    <h3>${p.nome}</h3>
    <p class="pk-cosa">${p.cosa}</p>
    <p class="pk-prezzo">${p.prezzo.replace(/(\d+ €)/, '<b>$1</b>')}</p>
    ${p.righe.length ? `<dl class="pat-dl">${p.righe.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>` : ''}
    ${p.nota ? `<p class="fine">${p.nota}</p>` : ''}
    <button type="button" class="btn ${p.id === 'B' ? 'btn-giallo' : 'btn-ghost'}" data-iscrivi="${p.id === 'A' ? 'A2' : p.id}">${p.cta}</button>
  </li>`).join('');

/* ---------- percorso: i cippi chilometrici ---------- */
$('#km').innerHTML = TAPPE.map((t, i) => `
  <li class="km-i"><span class="km-c">${S.cippo(i + 1)}</span><div><p class="km-q">${t.q}</p><h3>${t.t}</h3><p>${t.d}</p></div></li>`).join('');

/* ---------- teoria: pannello a messaggio variabile ---------- */
const a = argomentoOggi();
$('#pmv1').textContent = (a.oggi ? 'STASERA IN AULA · ' : 'LUNEDÌ IN AULA · ') + TEORIA.ora;
$('#pmv2').textContent = a.a.toUpperCase();
$('#pmv').setAttribute('aria-label', `${a.oggi ? 'Stasera' : 'Lunedì'} in aula, ${TEORIA.ora}: ${a.a}`);
$('#orari').innerHTML = `<caption class="sr">Argomenti della settimana</caption><thead><tr><th scope="col">Giorno</th><th scope="col">Argomento</th></tr></thead><tbody>
  ${TEORIA.giorni.map((g, i) => `<tr class="${a.oggi && a.i === i ? 'is-oggi' : ''}"><th scope="row">${g.g}</th><td>${g.a}</td></tr>`).join('')}</tbody>`;

/* ---------- persone ---------- */
$('#ist').innerHTML = ISTRUTTORI.map(p => `
  <li class="ist-i"><span class="ist-b"><span class="ist-s">${p.s}</span></span><div><p class="istr-r">${p.r}</p><h3>${p.n}</h3><p>${p.d}</p></div></li>`).join('');
const GICO = [() => S.pericolo(), () => S.limite('€'), () => S.dritto()];
$('#gen').innerHTML = GENITORI.map((g, i) => `<li><span class="gen-ico">${GICO[i]()}</span><div><h3>${g.t}</h3><p>${g.d}</p></div></li>`).join('');

/* ---------- dove ---------- */
$('#dove-c').innerHTML = `
  <address class="addr"><b>${SCUOLA.via}</b><br>${SCUOLA.cap}<br><a href="tel:+390131000000">${SCUOLA.tel}</a> <span class="fine">(${SCUOLA.telNota})</span></address>
  <p class="stato ${st.aperta ? 'on' : 'off'}"><i aria-hidden="true"></i>${st.t}</p>
  <dl class="seg">${SCUOLA.segreteria.map(s => `<div><dt>${s.g}</dt><dd>${s.h}</dd></div>`).join('')}</dl>
  <p class="fine">${SCUOLA.arrivare}</p>
  <a class="btn btn-s btn-ghost" href="https://www.openstreetmap.org/search?query=Spalto%20Marengo%2C%20Alessandria" target="_blank" rel="noopener">Apri la mappa</a>`;
$('#dove-m').innerHTML = MAPPA;
$('#portare').innerHTML = `<h4>Cosa portare in segreteria</h4><ul>${PORTARE.map(p => `<li>${p}</li>`).join('')}</ul>`;
$('.arr-f1').innerHTML = S.freccia('PATENTE', 'ISCRIZIONE · 2 MIN');
$('.arr-f2').innerHTML = S.freccia('FOGLIO ROSA', 'DOPO LA TEORIA');
$('.arr-st').innerHTML = S.scuolaGuida();
$('#disc').textContent = SCUOLA.disclaimer;

/* ---------- quiz e iscrizione ---------- */
initIscrizione({ reduced: RM });
createQuiz($('#quizBox'), { road: false, onIscriviti: () => openIscrizione() });

/* ---------- header e bottone fisso ---------- */
const top = $('#top'), sticky = $('.sticky-cta'), hero = $('.hero'), arr = $('#iscriviti');
let inArr = false;
const onScroll = () => {
  top.classList.toggle('is-scrolled', scrollY > 8);
  sticky.classList.toggle('on', scrollY > hero.offsetHeight * 0.8 && !inArr);
};
new IntersectionObserver(([e]) => { inArr = e.isIntersecting; onScroll(); }).observe(arr);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ---------- movimento ---------- */
if (!RM) {
  /* entrata: titolo e cartelli che arrivano e oscillano sul palo */
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.hero .kick, .hero h1 > span, .hero-sub, .hero-cta, .hero-facts', { y: 26, opacity: 0, duration: 0.7, stagger: 0.07 })
    .from('.hv-ph', { y: 40, opacity: 0, rotation: 3, duration: 0.8 }, 0.15)
    .from('.hv-roof', { y: -50, opacity: 0, duration: 0.6, ease: 'back.out(2)' }, 0.5)
    .from('.hv-s', { scale: 0, rotation: () => gsap.utils.random(-50, 50), duration: 0.75, stagger: 0.08, ease: 'back.out(2.2)' }, 0.55);

  /* i cartelli ondeggiano piano, come appesi */
  $$('.hv-s').forEach((s, i) => gsap.to(s, { rotation: `+=${i % 2 ? 4 : -4}`, duration: 2.4 + i * 0.3, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.4 }));

  /* parallasse col mouse */
  if (matchMedia('(pointer: fine)').matches) {
    const items = $$('.hv-s, .hv-roof').map((el, i) => ({ x: gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3' }), k: 10 + (i % 3) * 8 }));
    $('.hero').addEventListener('pointermove', e => {
      const r = e.currentTarget.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      items.forEach(it => { it.x(nx * it.k); it.y(ny * it.k); });
    });
  }

  /* comparsa delle sezioni */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    gsap.from(e.target.children, { y: 30, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' });
  }), { rootMargin: '0px 0px -12% 0px' });
  $$('.pk, .km, .ist, .gen2, .arr-v').forEach(el => io.observe(el));

  /* cartelli delle patenti: oscillano quando ci passi sopra */
  $$('.pk-sign').forEach(s => s.closest('.pk-i').addEventListener('pointerenter', () => gsap.fromTo(s, { rotation: -6 }, { rotation: 0, duration: 1.4, ease: 'elastic.out(1.2, 0.3)' })));
}
