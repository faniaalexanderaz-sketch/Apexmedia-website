/* Segnali stradali e logo in SVG per la home. Forme e colori del Codice della strada,
   disegni originali (nessun marchio). */
const B = '#0B4EA2', R = '#C8102E', W = '#FFFFFF', K = '#16171A', Y = '#F6C400';
const FONT = 'Overpass, Arial, sans-serif';
const svg = (vb, body, cls = '') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true" focusable="false">${body}</svg>`;

export const S = {
  stop: c => svg('0 0 100 100', `<path d="M30 3h40l27 27v40L70 97H30L3 70V30Z" fill="${W}"/><path d="M31.5 7h37L93 31.5v37L68.5 93h-37L7 68.5v-37Z" fill="${R}"/><text x="50" y="61.5" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="28" fill="${W}">STOP</text>`, c),
  precedenza: c => svg('0 0 100 92', `<path d="M4 6h92L50 88Z" fill="${W}" stroke="${R}" stroke-width="10" stroke-linejoin="round"/>`, c),
  limite: (n = 50, c = '') => svg('0 0 100 100', `<circle cx="50" cy="50" r="48" fill="${W}"/><circle cx="50" cy="50" r="40" fill="${W}" stroke="${R}" stroke-width="11"/><text x="50" y="62" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="34" fill="${K}">${n}</text>`, c),
  vietato: c => svg('0 0 100 100', `<circle cx="50" cy="50" r="48" fill="${W}"/><circle cx="50" cy="50" r="44" fill="${R}"/><rect x="20" y="41" width="60" height="18" fill="${W}"/>`, c),
  pericolo: c => svg('0 0 100 92', `<path d="M50 6 95 86H5Z" fill="${W}" stroke="${R}" stroke-width="9" stroke-linejoin="round"/><rect x="46" y="34" width="8" height="30" rx="2" fill="${K}"/><circle cx="50" cy="73" r="5" fill="${K}"/>`, c),
  curva: c => svg('0 0 100 92', `<path d="M50 6 95 86H5Z" fill="${W}" stroke="${R}" stroke-width="9" stroke-linejoin="round"/><path d="M44 76V58q0-8 8-12l6-3" fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M54 34l12 6-9 10" fill="${K}"/>`, c),
  rotatoria: c => svg('0 0 100 100', `<circle cx="50" cy="50" r="48" fill="${W}"/><circle cx="50" cy="50" r="44" fill="${B}"/><g fill="none" stroke="${W}" stroke-width="7" stroke-linecap="round"><path d="M33 34a22 22 0 0 1 26-9"/><path d="M71 46a22 22 0 0 1-9 25"/><path d="M42 72a22 22 0 0 1-15-21"/></g><g fill="${W}"><path d="M57 17l10 9-12 4z"/><path d="M73 69l-12 5 2-12z"/><path d="M21 42l7-11 5 12z"/></g>`, c),
  dritto: c => svg('0 0 100 100', `<circle cx="50" cy="50" r="48" fill="${W}"/><circle cx="50" cy="50" r="44" fill="${B}"/><path d="M50 80V32" stroke="${W}" stroke-width="10" stroke-linecap="round"/><path d="M30 42 50 20l20 22Z" fill="${W}"/>`, c),
  parcheggio: c => svg('0 0 100 100', `<rect x="2" y="2" width="96" height="96" rx="12" fill="${W}"/><rect x="7" y="7" width="86" height="86" rx="8" fill="${B}"/><text x="50" y="76" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="66" fill="${W}">P</text>`, c),
  pedoni: c => svg('0 0 100 100', `<rect x="2" y="2" width="96" height="96" rx="12" fill="${W}"/><rect x="7" y="7" width="86" height="86" rx="8" fill="${B}"/><path d="M50 16 86 82H14Z" fill="${W}"/><g fill="${K}"><circle cx="53" cy="40" r="5"/><path d="M50 47h7l5 14-4 2-4-9-3 9 6 10-4 3-7-12-6 12-4-2 7-15 1-8-5 4-2-3z"/></g><g fill="${K}"><rect x="28" y="74" width="7" height="4"/><rect x="40" y="74" width="7" height="4"/><rect x="52" y="74" width="7" height="4"/><rect x="64" y="74" width="7" height="4"/></g>`, c),
  /* il cartello sul tetto dell'auto della scuola guida */
  scuolaGuida: c => svg('0 0 220 70', `<rect x="1" y="1" width="218" height="68" rx="10" fill="${W}"/><rect x="5" y="5" width="210" height="60" rx="7" fill="${B}"/><text x="110" y="46" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="28" textLength="184" lengthAdjust="spacingAndGlyphs" fill="${W}">SCUOLA GUIDA</text>`, c),
  /* cartello di direzione a freccia */
  freccia: (t1, t2, c = '') => svg('0 0 420 150', `<path d="M8 4h330l78 71-78 71H8a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6z" fill="${W}"/><path d="M14 12h320l68 63-68 63H14z" fill="${B}"/><text x="40" y="78" font-family="${FONT}" font-weight="900" font-size="${Math.min(54, Math.round(470 / t1.length))}" fill="${W}">${t1}</text><text x="42" y="116" font-family="${FONT}" font-weight="800" font-size="22" letter-spacing="1" fill="${Y}">${t2}</text>`, c),
  cippo: (n, c = '') => svg('0 0 60 84', `<path d="M4 30a26 26 0 0 1 52 0v52H4Z" fill="${W}" stroke="#C9C3B5" stroke-width="2"/><path d="M4 30a26 26 0 0 1 52 0v6H4Z" fill="${R}"/><text x="30" y="68" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="26" fill="${K}">${n}</text>`, c)
};

/* Pittogrammi delle patenti (bianchi, su fondo blu) */
export const P = {
  auto: svg('0 0 100 60', `<path d="M10 40l6-16q3-7 11-7h40q7 0 11 6l9 14q6 1 6 7v5q0 3-3 3h-8a10 10 0 0 0-20 0H38a10 10 0 0 0-20 0h-8q-3 0-3-3v-6q0-3 3-3z" fill="${W}"/><path d="M27 22h18v14H21zM50 22h16l8 14H50z" fill="${B}"/><circle cx="28" cy="52" r="7" fill="${W}"/><circle cx="72" cy="52" r="7" fill="${W}"/>`),
  moto: svg('0 0 100 60', `<circle cx="20" cy="42" r="14" fill="none" stroke="${W}" stroke-width="6"/><circle cx="80" cy="42" r="14" fill="none" stroke="${W}" stroke-width="6"/><path d="M20 42l18-16h22l8 8 12 8M60 26l-6-10h-8M38 26l10 16h20" fill="none" stroke="${W}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 22q10-6 20 0l-4 6H44z" fill="${W}"/>`),
  scooter: svg('0 0 100 60', `<circle cx="22" cy="46" r="10" fill="none" stroke="${W}" stroke-width="6"/><circle cx="78" cy="46" r="10" fill="none" stroke="${W}" stroke-width="6"/><path d="M78 46 70 12h-8M70 12h8" fill="none" stroke="${W}" stroke-width="6" stroke-linecap="round"/><path d="M14 38q2-10 14-10h22l6 10h12l4 8H32q-8-8-18 0z" fill="${W}"/><rect x="24" y="20" width="22" height="7" rx="3" fill="${W}"/>`),
  punti: svg('0 0 100 60', `<rect x="18" y="6" width="64" height="44" rx="6" fill="none" stroke="${W}" stroke-width="5"/><rect x="26" y="14" width="18" height="22" rx="3" fill="${W}"/><path d="M52 18h22M52 27h22M52 36h14" stroke="${W}" stroke-width="5" stroke-linecap="round"/>`)
};

/* Logo originale: cartello blu con la M fatta di strada e la riga gialla di mezzeria. */
export const LOGO = svg('0 0 64 64', `<rect x="1" y="1" width="62" height="62" rx="12" fill="${W}"/><rect x="4" y="4" width="56" height="56" rx="9" fill="${B}"/>
  <path d="M14 48V18l18 16 18-16v30" fill="none" stroke="${W}" stroke-width="8.5" stroke-linejoin="round" stroke-linecap="square"/>
  <path d="M32 40v3M32 47v3" stroke="${Y}" stroke-width="4" stroke-linecap="round"/>`, 'logo-sign');
