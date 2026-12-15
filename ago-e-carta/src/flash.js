/* Ago & Carta — foglio di flash. Disegni originali in SVG (viewBox 0 0 120 120).
   Colori: r rosso, t petrolio, o ocra, k inchiostro, p carta. */
export const FLASH = (() => {
  const R = '#C1272D', T = '#1E5C57', O = '#E0A526', K = '#141210', P = '#F1E7D3';
  const s = (w = 3) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const F = [
    { id: 'rondine', name: 'Rondine', style: 'old school', cx: 1.2, price: 90, svg: `
      <path d="M46 54 Q60 18 98 16 Q78 34 70 54 Z" fill="${T}" ${s()}/>
      <path d="M48 64 Q60 96 96 102 Q74 84 68 64 Z" fill="${T}" ${s()}/>
      <path d="M16 58 Q28 47 50 51 L72 53 Q86 49 98 58 L112 48 L106 63 L114 74 L97 67 Q84 72 70 66 Q46 70 30 66 Q18 64 16 58 Z" fill="${T}" ${s()}/>
      <path d="M30 64 Q46 70 66 65 Q50 62 34 58 Z" fill="${O}" ${s(2)}/>
      <path d="M17 58 Q22 52 30 52 Q30 60 24 64 Q19 63 17 58 Z" fill="${R}" ${s(2)}/>
      <circle cx="24" cy="56" r="1.8" fill="${K}"/>` },
    { id: 'pugnale', name: 'Pugnale e rosa', style: 'old school', cx: 1.6, price: 160, svg: `
      <path d="M60 6 L67 72 L53 72 Z" fill="${P}" ${s()}/>
      <path d="M60 12 L60 70" fill="none" ${s(1.5)}/>
      <rect x="38" y="70" width="44" height="8" rx="3" fill="${O}" ${s()}/>
      <rect x="54" y="78" width="12" height="26" rx="3" fill="${T}" ${s()}/>
      <circle cx="60" cy="108" r="6" fill="${O}" ${s()}/>
      <path d="M86 86 Q98 76 102 90 Q92 96 86 86 Z" fill="${T}" ${s(2)}/>
      <circle cx="76" cy="76" r="14" fill="${R}" ${s()}/>
      <path d="M76 70 Q83 72 81 79 Q77 84 71 80 Q68 74 74 73 Q78 75 76 78" fill="none" ${s(2)}/>` },
    { id: 'pantera', name: 'Pantera', style: 'blackwork', cx: 1.8, price: 180, svg: `
      <path d="M28 40 L38 16 L52 32 Q60 28 68 32 L82 16 L92 40 Q99 64 86 82 Q73 98 60 98 Q47 98 34 82 Q21 64 28 40 Z" fill="${K}" ${s()}/>
      <path d="M40 52 Q47 46 53 53 Q46 58 40 52 Z" fill="${O}" ${s(1.5)}/>
      <path d="M80 52 Q73 46 67 53 Q74 58 80 52 Z" fill="${O}" ${s(1.5)}/>
      <path d="M52 74 Q60 92 68 74 Q60 70 52 74 Z" fill="${R}" ${s(1.5)}/>
      <path d="M53 74 L55 82 L57 75 M67 74 L65 82 L63 75" fill="${P}" stroke="${P}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M56 64 L64 64 L60 69 Z" fill="${P}"/>` },
    { id: 'mamma', name: 'Cuore Mamma', style: 'old school', cx: 1.3, price: 120, svg: `
      <path d="M60 102 C20 74 12 42 34 30 C48 23 58 32 60 42 C62 32 72 23 86 30 C108 42 100 74 60 102 Z" fill="${R}" ${s()}/>
      <path d="M42 40 Q36 46 38 56" fill="none" stroke="${P}" stroke-width="3" stroke-linecap="round"/>
      <path d="M8 54 L20 58 L20 74 L8 70 L14 62 Z M112 54 L100 58 L100 74 L112 70 L106 62 Z" fill="${O}" ${s(2)}/>
      <path d="M18 56 L102 56 L102 74 L18 74 Z" fill="${P}" ${s()}/>
      <text x="60" y="70" text-anchor="middle" font-family="'Grenze Gotisch'" font-size="15" fill="${K}">Mamma</text>` },
    { id: 'ancora', name: 'Ancora', style: 'old school', cx: 1, price: 90, svg: `
      <circle cx="60" cy="20" r="7" fill="none" ${s()}/>
      <path d="M60 27 L60 98" fill="none" ${s(5)}/>
      <path d="M42 38 L78 38" fill="none" ${s(5)}/>
      <path d="M26 72 Q32 102 60 102 Q88 102 94 72" fill="none" ${s(5)}/>
      <path d="M20 80 L26 66 L36 78 Z M100 80 L94 66 L84 78 Z" fill="${O}" ${s(2)}/>
      <path d="M60 46 Q40 54 62 62 Q82 70 58 80 Q42 88 62 94" fill="none" stroke="${R}" stroke-width="3" stroke-linecap="round"/>` },
    { id: 'falena', name: 'Falena', style: 'fine line', cx: 1.4, price: 130, svg: `
      <path d="M58 46 Q30 14 10 28 Q14 52 56 58 Z" fill="none" ${s(1.4)}/>
      <path d="M62 46 Q90 14 110 28 Q106 52 64 58 Z" fill="none" ${s(1.4)}/>
      <path d="M56 62 Q28 70 24 96 Q46 96 58 70 Z" fill="none" ${s(1.4)}/>
      <path d="M64 62 Q92 70 96 96 Q74 96 62 70 Z" fill="none" ${s(1.4)}/>
      <circle cx="34" cy="38" r="6" fill="none" ${s(1.2)}/><circle cx="86" cy="38" r="6" fill="none" ${s(1.2)}/>
      <ellipse cx="60" cy="62" rx="5" ry="22" fill="${K}"/>
      <path d="M58 42 Q52 28 46 24 M62 42 Q68 28 74 24" fill="none" ${s(1.2)}/>` },
    { id: 'serpente', name: 'Serpente', style: 'old school', cx: 1.7, price: 170, svg: `
      <path d="M18 96 C38 112 72 98 62 76 C52 56 20 62 28 40 C36 20 72 22 86 34" fill="none" stroke="${K}" stroke-width="15" stroke-linecap="round"/>
      <path d="M18 96 C38 112 72 98 62 76 C52 56 20 62 28 40 C36 20 72 22 86 34" fill="none" stroke="${T}" stroke-width="9" stroke-linecap="round"/>
      <path d="M18 96 C38 112 72 98 62 76 C52 56 20 62 28 40 C36 20 72 22 86 34" fill="none" stroke="${O}" stroke-width="3" stroke-dasharray="3 7"/>
      <path d="M82 26 Q100 22 102 34 Q100 44 84 42 Z" fill="${T}" ${s()}/>
      <circle cx="94" cy="31" r="2" fill="${K}"/>
      <path d="M102 36 L112 36 L116 32 M112 36 L116 40" fill="none" stroke="${R}" stroke-width="2" stroke-linecap="round"/>` },
    { id: 'luna', name: 'Luna', style: 'fine line', cx: 1, price: 80, svg: `
      <path d="M72 14 A46 46 0 1 0 72 106 A36 36 0 1 1 72 14 Z" fill="none" ${s(1.5)}/>
      <path d="M40 50 Q44 46 48 50 M36 70 Q42 74 48 70" fill="none" ${s(1.3)}/>
      <path d="M38 58 L42 62" fill="none" ${s(1.3)}/>
      <path d="M96 30 L98 36 L104 38 L98 40 L96 46 L94 40 L88 38 L94 36 Z" fill="${K}"/>
      <path d="M102 74 L103 78 L107 79 L103 80 L102 84 L101 80 L97 79 L101 78 Z" fill="${K}"/>` },
    { id: 'mano', name: 'Mano con occhio', style: 'blackwork', cx: 1.6, price: 150, svg: `
      <rect x="34" y="28" width="11" height="40" rx="5.5" fill="${K}" ${s(2)}/>
      <rect x="47" y="16" width="12" height="50" rx="6" fill="${K}" ${s(2)}/>
      <rect x="61" y="16" width="12" height="50" rx="6" fill="${K}" ${s(2)}/>
      <rect x="75" y="28" width="11" height="40" rx="5.5" fill="${K}" ${s(2)}/>
      <path d="M30 60 Q30 106 60 106 Q90 106 90 60 Z" fill="${K}" ${s(2)}/>
      <path d="M40 80 Q60 64 80 80 Q60 96 40 80 Z" fill="${P}" ${s(2)}/>
      <circle cx="60" cy="80" r="7" fill="${T}"/><circle cx="60" cy="80" r="3" fill="${K}"/>` },
    { id: 'nave', name: 'Veliero', style: 'old school', cx: 2, price: 240, svg: `
      <path d="M56 16 L56 80 M80 26 L80 80" fill="none" ${s(3)}/>
      <path d="M58 20 L58 46 Q72 40 76 30 Z" fill="${P}" ${s(2)}/>
      <path d="M58 50 L58 76 Q74 70 78 56 Z" fill="${P}" ${s(2)}/>
      <path d="M54 24 Q38 40 40 72 L54 72 Z" fill="${P}" ${s(2)}/>
      <path d="M56 16 L70 12 L56 8 Z" fill="${R}" ${s(1.5)}/>
      <path d="M16 78 L104 78 L94 96 L28 96 Z" fill="${O}" ${s()}/>
      <path d="M24 86 L98 86" fill="none" ${s(1.5)}/>
      <path d="M8 104 Q16 98 24 104 T40 104 T56 104 T72 104 T88 104 T104 104 T116 104" fill="none" stroke="${T}" stroke-width="3" stroke-linecap="round"/>` },
    { id: 'teschio', name: 'Teschio fiorito', style: 'blackwork', cx: 1.9, price: 200, svg: `
      <path d="M60 22 C34 22 28 42 30 60 C31 70 38 74 40 78 L40 92 L80 92 L80 78 C82 74 89 70 90 60 C92 42 86 22 60 22 Z" fill="${P}" ${s()}/>
      <circle cx="47" cy="58" r="9" fill="${K}"/><circle cx="73" cy="58" r="9" fill="${K}"/>
      <path d="M60 66 L55 76 L65 76 Z" fill="${K}"/>
      <path d="M48 84 L48 92 M56 84 L56 92 M64 84 L64 92 M72 84 L72 92" fill="none" ${s(2)}/>
      <path d="M22 30 Q14 20 26 16 Q30 26 22 30 Z M98 30 Q106 20 94 16 Q90 26 98 30 Z" fill="${T}" ${s(2)}/>
      <circle cx="40" cy="22" r="9" fill="${R}" ${s(2)}/><circle cx="62" cy="16" r="10" fill="${R}" ${s(2)}/><circle cx="83" cy="22" r="8" fill="${O}" ${s(2)}/>` },
    { id: 'carpa', name: 'Carpa', style: 'old school', cx: 1.8, price: 190, svg: `
      <path d="M98 60 L114 42 L108 60 L114 78 Z" fill="${R}" ${s()}/>
      <path d="M14 60 Q34 32 72 42 Q92 50 100 60 Q92 70 72 78 Q34 88 14 60 Z" fill="${O}" ${s()}/>
      <path d="M40 46 Q52 52 46 64 Q36 60 40 46 Z M64 66 Q76 62 80 74 Q70 78 64 66 Z" fill="${R}"/>
      <path d="M50 54 Q56 60 50 66 M62 52 Q68 58 62 64 M74 54 Q80 60 74 66" fill="none" ${s(1.5)}/>
      <path d="M56 40 Q66 26 80 34" fill="${T}" ${s(2)}/>
      <circle cx="26" cy="56" r="2.5" fill="${K}"/>
      <path d="M16 62 Q8 70 12 78" fill="none" ${s(1.5)}/>` },
    { id: 'rosa', name: 'Rosa', style: 'fine line', cx: 1.1, price: 100, svg: `
      <path d="M60 64 L58 112" fill="none" ${s(1.4)}/>
      <path d="M59 88 Q40 80 34 90 Q46 98 59 92 M59 100 Q78 92 86 100 Q74 108 59 104" fill="none" ${s(1.2)}/>
      <path d="M60 18 Q84 18 86 42 Q86 64 60 66 Q34 64 34 42 Q36 18 60 18 Z" fill="none" ${s(1.4)}/>
      <path d="M60 30 Q74 32 72 44 Q68 54 56 50 Q48 44 54 36 Q62 34 62 42 Q60 46 56 44" fill="none" ${s(1.2)}/>
      <path d="M38 30 Q48 40 60 30 M82 30 Q72 40 60 30" fill="none" ${s(1.2)}/>` },
    { id: 'fulmine', name: 'Fulmine', style: 'old school', cx: 0.8, price: 80, svg: `
      <path d="M70 8 L32 64 L56 64 L44 112 L90 48 L64 48 L82 8 Z" fill="${O}" ${s(3.5)}/>
      <path d="M68 16 L42 58" fill="none" stroke="${P}" stroke-width="3" stroke-linecap="round"/>
      <path d="M24 30 L32 34 M96 80 L104 76 M20 90 L28 88" fill="none" stroke="${R}" stroke-width="3" stroke-linecap="round"/>` },
    { id: 'clessidra', name: 'Clessidra', style: 'blackwork', cx: 1.3, price: 130, svg: `
      <rect x="30" y="10" width="60" height="9" rx="2" fill="${K}"/>
      <rect x="30" y="101" width="60" height="9" rx="2" fill="${K}"/>
      <path d="M36 19 L36 22 Q36 46 58 60 Q36 74 36 98 L36 101 M84 19 L84 22 Q84 46 62 60 Q84 74 84 98 L84 101" fill="none" ${s(2.5)}/>
      <path d="M44 30 Q48 46 60 54 Q72 46 76 30 Z" fill="${K}"/>
      <path d="M60 62 L60 84" fill="none" ${s(1.5)}/>
      <path d="M42 100 Q60 80 78 100 Z" fill="${K}"/>
      <path d="M26 19 L26 101 M94 19 L94 101" fill="none" ${s(3)}/>` },
    { id: 'ciliegie', name: 'Ciliegie', style: 'fine line', cx: 0.9, price: 80, svg: `
      <path d="M44 84 Q52 50 70 22 Q74 54 82 80" fill="none" ${s(1.5)}/>
      <path d="M70 22 Q86 12 100 22 Q86 32 70 22 Z" fill="${T}" ${s(1.4)}/>
      <circle cx="42" cy="90" r="14" fill="${R}" ${s(1.5)}/>
      <circle cx="82" cy="88" r="14" fill="${R}" ${s(1.5)}/>
      <path d="M36 84 Q38 80 42 80 M76 82 Q78 78 82 78" fill="none" stroke="${P}" stroke-width="2.5" stroke-linecap="round"/>` }
  ];
  return F;
})();
