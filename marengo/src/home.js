/* Autoscuola Marengo · la home "foglio rosa".
   La pagina è già scritta in index.html (vedi render.js): qui si accendono lo stato della
   segreteria, l'argomento di oggi, il quiz, il foglio d'iscrizione e i movimenti leggeri. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { statoSegreteria, argomentoOggi } from './data.js';
import { createQuiz } from './quiz.js';
import { initIscrizione } from './iscrizione.js';

const $ = (s, r = document) => r.querySelector(s);
const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- segreteria aperta o chiusa, adesso ---------- */
function stato() {
  const s = statoSegreteria();
  const su = $('#stato');
  if (su) { su.dataset.s = s.aperta ? 'aperta' : 'chiusa'; $('.stato-t', su).textContent = s.t; }
  const giu = $('#statoDove');
  if (giu) { giu.textContent = s.t + '.'; giu.hidden = false; }
}
stato();
setInterval(stato, 60000);

/* ---------- argomento di teoria di oggi ---------- */
(function oggi() {
  const a = argomentoOggi(), box = $('#oggi');
  if (!box) return;
  $('.oggi-k', box).textContent = a.oggi ? 'Oggi in aula' : `${a.g} in aula`;
  $('.oggi-a', box).textContent = a.a;
  box.hidden = false;
  $(`#orari tr[data-g="${a.i}"]`)?.classList.add('ora');
})();

/* ---------- quiz e foglio d'iscrizione ---------- */
const quizBox = $('#quizBox');
if (quizBox) createQuiz(quizBox);
const iscBox = $('#iscBox');
if (iscBox) initIscrizione({ reduced: fermo, root: iscBox });

/* ---------- barra con "Iscriviti": solo nelle sezioni che non hanno già un loro tasto ----------
   (apertura, listino, quiz e foglio ce l'hanno: lì la barra sparisce, così l'azione arancione è una sola) */
(function barra() {
  const b = $('#barra');
  if (!b || !('IntersectionObserver' in window)) return;
  const con = new Set(['percorso', 'teoria', 'istruttori', 'genitori', 'dove']);
  b.hidden = false; b.inert = true;
  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const su = con.has(e.target.id) && scrollY > 200;
      b.classList.toggle('su', su);
      b.inert = !su;
    });
  }, { rootMargin: '-50% 0px -50% 0px' });
  document.querySelectorAll('main > section, .piede').forEach(x => io.observe(x));
})();

/* ---------- movimento: solo transform e opacity, e solo se l'utente non lo ha ridotto ---------- */
gsap.registerPlugin(ScrollTrigger);
const mm = gsap.matchMedia();
mm.add('(prefers-reduced-motion: no-preference)', () => {
  /* apertura: l'auto entra e si ferma, i coni cadono al loro posto */
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.ap-auto', { xPercent: 55, duration: 1.05 })
    .from('.ap-cono', { y: -40, opacity: 0, duration: 0.5, ease: 'bounce.out', stagger: { each: 0.09, from: 'end' } }, 0.55)
    .from('.ap-prezzo', { yPercent: 14, opacity: 0, duration: 0.6 }, 0.05);

  /* scorrendo, l'auto riparte piano verso sinistra */
  gsap.to('.ap-auto', { x: () => -innerWidth * 0.12, ease: 'none', scrollTrigger: { trigger: '.ap-scena', start: 'bottom bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true } });

  /* lo scooter e il casco: un piccolo assestamento quando arrivano in vista */
  gsap.from('.pat-scooter', { x: 46, rotation: 5, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: '.patenti', start: 'top 75%', once: true } });

  /* le tappe: la riga si disegna e i coni cadono uno dopo l'altro */
  ScrollTrigger.batch('.tappa-cono', {
    start: 'top 88%', once: true,
    onEnter: els => gsap.from(els, { y: -30, duration: 0.45, ease: 'bounce.out', stagger: 0.12 })
  });

  gsap.from('.quiz-stop', { rotation: 14, transformOrigin: '50% 100%', duration: 1.1, ease: 'elastic.out(1, 0.45)', scrollTrigger: { trigger: '.quiz', start: 'top 70%', once: true } });
  gsap.from('.ist-casco', { y: -26, rotation: -20, duration: 0.6, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.ist-testa', start: 'top 80%', once: true } });
  gsap.from('.isc-chiave', { y: -22, rotation: 32, duration: 0.55, ease: 'back.out(1.8)', scrollTrigger: { trigger: '.isc-col', start: 'top 78%', once: true } });

  return () => {};
});

/* i link interni scorrono piano (solo se il movimento non è ridotto) */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
  e.preventDefault();
  t.scrollIntoView({ behavior: fermo ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', a.getAttribute('href'));
});

/* Le misure cambiano quando arrivano i caratteri. Le immagini hanno già larghezza e altezza,
   quindi non spostano niente: rifare i conti a ogni foto fermerebbe lo scorrimento verso il foglio. */
document.fonts?.ready.then(() => ScrollTrigger.refresh());
