# full-length kinetic captions for apex-discoteca: words from the transcript, grouped in short lines, each word popping on its own
# timestamp; key words get their own font and colour. Written as one extra composition layered over every scene.
import json, re, sys
sys.path.insert(0, '../../apex-kit')
from common import scene
from times import T
FIX = {'cia.': 'SIAE.', 'eattenzione,': 'E attenzione,', 'eresta': 'E resta', 'eordina': 'E ordina', 'epensa': 'E pensa',
       'perignon,': 'Pérignon,', 'goose': 'Goose', 'dj,': 'DJ,'}
STYLE = [  # (test on the cleaned lowercase word, css class)
    (lambda w: w in ('150',), 'k-pink'),
    (lambda w: bool(re.search(r'\d', w)), 'k-num'),
    (lambda w: w in ('consumo', 'vistoso', 'dom', 'pérignon', 'momento', 'importante', 'spettacolo', 'rito', 'contagio'), 'k-play'),
    (lambda w: w in ('te',), 'k-mono'),
    (lambda w: w in ('mossa', 'siae', 'dj', 'costi', 'grey', 'goose', 'bottiglia'), 'k-bebas'),
    (lambda w: w in ('sì',), 'k-yes'), (lambda w: w in ('no',), 'k-no'),
]
CSS = '''
    @font-face { font-family: "Anton"; src: url("assets/fonts/anton-latin-400-normal.woff2") format("woff2"); }
    @font-face { font-family: "Bebas"; src: url("assets/fonts/bebas-neue-latin-400-normal.woff2") format("woff2"); }
    @font-face { font-family: "Monoton"; src: url("assets/fonts/monoton-latin-400-normal.woff2") format("woff2"); }
    @font-face { font-family: "Playfair"; font-style: italic; font-weight: 700; src: url("assets/fonts/playfair-display-latin-700-italic.woff2") format("woff2"); }
    #root { background: transparent !important; }
    .cl { position: absolute; left: 60px; right: 60px; top: 1540px; text-align: center; opacity: 0; }
    .cw { display: inline-block; margin: 0 12px; font: 800 74px/1.15 "SF Pro Display"; color: #fff; letter-spacing: -0.02em;
          -webkit-text-stroke: 10px #000; paint-order: stroke fill; text-shadow: 0 8px 30px rgba(0,0,0,0.7); transform-origin: 50% 80%; }
    .k-num { font-family: "Anton"; font-weight: 400; font-size: 96px; color: #f9c80e; letter-spacing: 0; }
    .k-pink { font-family: "Anton"; font-weight: 400; font-size: 104px; color: #ff2a6d; letter-spacing: 0; }
    .k-play { font-family: "Playfair"; font-style: italic; font-weight: 700; font-size: 86px; color: #f9c80e; letter-spacing: 0; }
    .k-mono { font-family: "Monoton"; font-weight: 400; font-size: 100px; color: #ff2a6d; letter-spacing: 0; }
    .k-bebas { font-family: "Bebas"; font-weight: 400; font-size: 100px; color: #05d9e8; letter-spacing: 0.03em; }
    .k-yes { font-family: "Anton"; font-weight: 400; font-size: 100px; color: #30d158; }
    .k-no { font-family: "Anton"; font-weight: 400; font-size: 100px; color: #ff3b30; }
'''

def make(P, hide=()):
    d = json.load(open(P + 'assets/audio/transcript.json'))
    words = d if isinstance(d, list) else d.get('words') or d.get('segments')
    ws = []
    for x in words:
        t = (x.get('text') or x.get('word')).strip()
        t = FIX.get(t.lower(), t)
        ws.append((t, x['start'], x['end']))
    # lines: break on punctuation, on a gap, or after 3 words
    lines, cur = [], []
    for k, (t, s, e) in enumerate(ws):
        cur.append((t, s, e))
        nxt = ws[k + 1][1] if k + 1 < len(ws) else None
        if t[-1] in '.,?!:' or len(cur) >= 3 or nxt is None or nxt - e > 0.3:
            lines.append(cur); cur = []
    END = T['END']
    body, js = [], []
    for n, ln in enumerate(lines):
        t0 = ln[0][1]; t1 = lines[n + 1][0][1] if n + 1 < len(lines) else END
        if any(a <= t0 < b for a, b in hide):
            continue
        spans = ''
        for k, (t, s, e) in enumerate(ln):
            key = re.sub(r'[^\wàèéìòùÀÈÉÌÒÙ]', '', t.lower())
            cls = next((c for f, c in STYLE if f(key)), '')
            spans += f'<span class="cw {cls}" id="c{n}w{k}">{t}</span>'
        body.append(f'<div class="cl" id="c{n}" data-layout-allow-overlap>{spans}</div>')
        js.append(f'    tl.set("#c{n}", {{ opacity: 1 }}, {max(0, t0 - 0.04):.2f}); tl.set("#c{n}", {{ opacity: 0 }}, {min(t1, END) - 0.02:.2f});')
        for k, (t, s, e) in enumerate(ln):
            js.append(f'    tl.fromTo("#c{n}w{k}", {{ opacity: 0.25, scale: 0.6, y: 30 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.16, ease: "back.out(3)" }}, {max(0, s - 0.04):.2f});')
    html = scene('cap', END, '\n'.join(body), '\n'.join(js), CSS)
    open(P + 'compositions/cap.html', 'w').write(html)
    idx = open(P + 'index.html').read()
    host = (f'<div id="cap" data-composition-id="cap" data-composition-src="compositions/cap.html" data-start="0" data-duration="{END}" '
            f'data-track-index="2" data-track-kind="graphics" data-width="1080" data-height="1920"></div>')
    idx = idx.replace('\n      <audio id="vo"', '\n      ' + host + '\n      <audio id="vo"', 1)
    open(P + 'index.html', 'w').write(idx)
    print('captions', len(lines))
