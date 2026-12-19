const { chromium } = require('playwright');
const F = 'file:///home/user/Apexmedia-website/reels/apex-vocale/assets/fonts/';
const cards = {
  t1: ['<div class="k">un atto unico</div><div class="s">Dietro ogni maschera</div><div class="s">c\'è un respiro.</div>', 'top:250px'],
  t2: ['<div class="s">Corpi diversi.</div><div class="s g">Un solo ritmo.</div>', 'top:250px'],
  t3: ['<div class="s">Il teatro</div><div class="s g">è armonia.</div>', 'top:250px'],
  t4: ['<div class="k">questo natale</div><div class="s">regalati</div><div class="s g">il palco.</div>', 'top:250px'],
  t5: ['<div class="s big">Vieni a teatro.</div><div class="line"></div><div class="k">atto unico · buone feste</div>', 'top:700px'],
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [n, [html, pos]] of Object.entries(cards)) {
    await p.setContent(`<html><head><style>
      @font-face { font-family: IS; src: url(${F}instrument-serif-latin-400-italic.woff2); }
      @font-face { font-family: ID; src: url(${F}InterDisplay-SemiBold.otf); }
      body { margin:0; background: transparent; }
      .w { position:absolute; left:60px; right:60px; ${pos}; text-align:center; color:#fff; }
      .s { font: italic 400 118px/1.02 IS; text-shadow: 0 4px 30px rgba(0,0,0,.85), 0 0 2px rgba(0,0,0,.6); }
      .big { font-size: 140px; }
      .g { color: #f3d58a; }
      .k { font: 600 34px/1 ID; letter-spacing: .42em; text-transform: uppercase; color: #f3d58a; margin: 0 0 26px; text-shadow: 0 2px 14px rgba(0,0,0,.9); }
      .line { width: 120px; height: 2px; background: #f3d58a; margin: 34px auto 30px; }
    </style></head><body><div class="w">${html}</div></body></html>`);
    await p.waitForTimeout(300);
    await p.screenshot({ path: n + '.png', omitBackground: true });
  }
  await b.close();
})();
