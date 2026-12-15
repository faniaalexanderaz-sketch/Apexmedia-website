/* Contenuti in HTML: usati sia dai pannelli dei cartelli sia dal libretto. */
import { SCUOLA, PATENTI, PATENTI_NOTA, TAPPE, TEORIA, ISTRUTTORI, GENITORI, APEX, PORTARE, statoSegreteria, argomentoOggi, esc } from './data.js';

const img = (n, alt, sizes = '(max-width: 760px) 92vw, 420px') =>
  `<figure class="ph"><img src="assets/img/${n}-s.webp" srcset="assets/img/${n}-s.webp 800w, assets/img/${n}-l.webp 1024w" sizes="${sizes}" width="800" height="538" loading="lazy" decoding="async" alt="${alt}"></figure>`;

export const MAPPA = `<svg class="mappa" viewBox="0 0 320 210" role="img" aria-label="Mappa: la sede è sullo Spalto Marengo, tra la Cittadella e il centro di Alessandria">
  <rect width="320" height="210" rx="10" fill="#EFE9DC"/>
  <path d="M-10 40 C 50 30, 70 90, 120 100 S 160 190, 200 220" fill="none" stroke="#9DB7CF" stroke-width="16" stroke-linecap="round"/>
  <text x="38" y="72" font-family="Overpass Mono, monospace" font-size="10" fill="#4A6A88" transform="rotate(28 38 72)">Tanaro</text>
  <path d="M40 150 l18 -10 l18 10 l0 20 l-18 10 l-18 -10z" fill="#C9C1AE" stroke="#8D846F" stroke-width="2"/>
  <text x="24" y="198" font-family="Overpass Mono, monospace" font-size="10" fill="#5B5443">Cittadella</text>
  <path d="M170 20 C 150 70, 150 140, 190 200" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
  <path d="M170 20 C 150 70, 150 140, 190 200" fill="none" stroke="#F2A46B" stroke-width="5" stroke-linecap="round"/>
  <text x="178" y="62" font-family="Overpass, sans-serif" font-weight="800" font-size="11" fill="#16171A" transform="rotate(-78 178 62)">Spalto Marengo</text>
  <path d="M215 40h80v120h-80z" fill="#E2D9C6"/><path d="M225 50h25v25h-25zM258 50h27v18h-27zM225 84h18v30h-18zM250 78h35v40h-35zM225 124h60v26h-60z" fill="#D3C7AF"/>
  <text x="236" y="178" font-family="Overpass Mono, monospace" font-size="10" fill="#5B5443">Centro</text>
  <g transform="translate(158 118)"><path d="M0 0c-10-12-16-20-16-28a16 16 0 0 1 32 0c0 8-6 16-16 28z" fill="#C8102E"/><circle cy="-28" r="6" fill="#fff"/></g>
  <rect x="180" y="96" width="70" height="22" rx="4" fill="#16171A"/><text x="215" y="111" text-anchor="middle" font-family="Overpass, sans-serif" font-weight="800" font-size="11" fill="#fff">Siamo qui</text>
</svg>`;

export const C = {
  patenti: () => `
    <p class="lead">${PATENTI_NOTA}</p>
    <ul class="pat">${PATENTI.map(p => `
      <li class="pat-i">
        <div class="pat-h"><span class="pat-sig">${p.sigla}</span><div><h3>${p.nome}</h3><p>${p.cosa}</p></div></div>
        <p class="pat-p">${p.prezzo}</p>
        ${p.righe.length ? `<dl class="pat-dl">${p.righe.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>` : ''}
        ${p.nota ? `<p class="fine">${p.nota}</p>` : ''}
        <button type="button" class="btn btn-s btn-ghost" data-iscrivi="${p.id === 'A' ? '' : p.id}">${p.cta}</button>
      </li>`).join('')}</ul>`,
  strada: () => `
    <p class="lead">Sette tappe, dall'iscrizione alla patente in tasca. Ogni cippo bianco e rosso lungo la strada è una tappa.</p>
    <ol class="tappe">${TAPPE.map((t, i) => `
      <li data-i="${i}"><span class="tp-n">${i + 1}</span><div><h3>${t.t}</h3><p>${t.d}</p><p class="tp-q">${t.q}</p></div></li>`).join('')}</ol>`,
  orari: () => { const a = argomentoOggi(); return `
    <p class="lead">${TEORIA.intro}</p>
    <p class="oggi"><span class="oggi-k">${a.oggi ? 'Stasera' : 'Lunedì'} in aula, ${TEORIA.ora}</span>${a.a}</p>
    <table class="orari"><caption class="sr">Argomenti della settimana</caption><thead><tr><th scope="col">Giorno</th><th scope="col">Argomento</th></tr></thead><tbody>
      ${TEORIA.giorni.map((g, i) => `<tr class="${a.oggi && a.i === i ? 'is-oggi' : ''}"><th scope="row">${g.g}</th><td>${g.a}</td></tr>`).join('')}
    </tbody></table>
    ${img('aula', 'Aula di teoria alle sei di sera: ragazzi di spalle che prendono appunti')}`; },
  istruttori: () => `
    <ul class="istr">${ISTRUTTORI.map(p => `
      <li><span class="istr-s" aria-hidden="true">${p.s}</span><div><h3>${p.n}</h3><p class="istr-r">${p.r}</p><p>${p.d}</p></div></li>`).join('')}</ul>
    ${img('lezione-auto', 'Lezione di guida vista dal sedile posteriore: l\'allieva al volante, l\'istruttore indica la strada')}`,
  genitori: () => `
    <ul class="gen">${GENITORI.map((g, i) => `<li><span class="gen-n">${i + 1}</span><div><h3>${g.t}</h3><p>${g.d}</p></div></li>`).join('')}</ul>
    ${img('mani-volante', 'Mani giovani sul volante alle dieci e dieci, quelle dell\'istruttore vicino al freno a mano')}`,
  dove: () => { const st = statoSegreteria(); return `
    <address class="addr"><b>${SCUOLA.via}</b><br>${SCUOLA.cap}<br><a href="tel:+390131000000">${SCUOLA.tel}</a> <span class="fine">(${SCUOLA.telNota})</span></address>
    <p class="stato ${st.aperta ? 'on' : 'off'}"><i aria-hidden="true"></i>${st.t}</p>
    <dl class="seg">${SCUOLA.segreteria.map(s => `<div><dt>${s.g}</dt><dd>${s.h}</dd></div>`).join('')}</dl>
    ${MAPPA}
    <p class="fine">${SCUOLA.arrivare}</p>
    <a class="btn btn-s btn-ghost" href="https://www.openstreetmap.org/search?query=Spalto%20Marengo%2C%20Alessandria" target="_blank" rel="noopener">Apri la mappa</a>`; },
  arrivo: () => `
    <p class="lead">Sei arrivato. Da qui alla patente mancano solo i documenti: lascia i tuoi dati e scegli quando passare in segreteria.</p>
    <button type="button" class="btn btn-blu btn-big" data-iscrivi="">Iscriviti adesso <small>5 passi, 2 minuti</small></button>
    <div class="portare"><h4>Cosa portare</h4><ul>${PORTARE.map(p => `<li>${p}</li>`).join('')}</ul></div>
    <p class="addr-s">${SCUOLA.via}, Alessandria · <a href="tel:+390131000000">${SCUOLA.tel}</a> (${SCUOLA.telNota})</p>
    <p class="disclaimer">${SCUOLA.disclaimer}</p>
    <a class="apex-badge" href="${APEX.url}" target="_blank" rel="noopener">${APEX.t}</a>`,
  apex: () => `
    <p class="lead">${APEX.d}</p>
    <p class="disclaimer">${SCUOLA.disclaimer}</p>
    <a class="btn btn-blu" href="${APEX.url}" target="_blank" rel="noopener">Scopri Apex Media</a>`
};
export const esc2 = esc;
