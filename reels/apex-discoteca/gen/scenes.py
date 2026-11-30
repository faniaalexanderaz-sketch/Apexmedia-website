# apex-discoteca v3: "Questa discoteca vende una Grey Goose a 150 euro. In negozio costa circa 40. Eppure è la cosa che vende di più in tutta la serata."
# Hook, the club's costs and the margin, then THREE MOVES (high price / the ritual / contagion), a SÌ/NO question, the lesson, keyword BOTTIGLIA, loop.
# Apex style (black, huge type, 3D camera rigs, a transition on every cut) over real-looking club footage, the client's Grey Goose and
# Dom Pérignon photos, plus a full-length kinetic caption layer (captions.py) with keyword fonts.
# Facts: Veblen, "The Theory of the Leisure Class" (1899). Prices: club 150 € (client), shop ~40 € for 70 cl, Dom from 300 € in clubs (client).
import sys
sys.path.insert(0, '.'); sys.path.insert(0, '../../apex-kit')
from kit import *
from ui import *
from times import T
from club import spark_at, sparkler_js, PINK, CYAN, GOLD, VIOLET
BED = 0.06; ROOT = '#000'
W = '#ffffff'; GREY = '#8e8e93'; RED = '#ff3b30'; GRN = '#30d158'
FONTS = '''
    @font-face { font-family: "Anton"; src: url("assets/fonts/anton-latin-400-normal.woff2") format("woff2"); }
    @font-face { font-family: "Bebas"; src: url("assets/fonts/bebas-neue-latin-400-normal.woff2") format("woff2"); }
    @font-face { font-family: "Monoton"; src: url("assets/fonts/monoton-latin-400-normal.woff2") format("woff2"); }
    @font-face { font-family: "Playfair"; font-style: italic; font-weight: 400; src: url("assets/fonts/playfair-display-latin-400-italic.woff2") format("woff2"); }
    @font-face { font-family: "Playfair"; font-style: italic; font-weight: 700; src: url("assets/fonts/playfair-display-latin-700-italic.woff2") format("woff2"); }
'''
THEME = FONTS + f'''
    .dark .bgfx i:nth-child(1) {{ background: radial-gradient(closest-side, rgba(255,42,109,0.30), rgba(255,42,109,0)); }}
    .dark .bgfx i:nth-child(2) {{ background: radial-gradient(closest-side, rgba(5,217,232,0.24), rgba(5,217,232,0)); }}
    .neon {{ text-shadow: 0 0 24px currentColor, 0 0 70px currentColor; }}
    .hero {{ position: absolute; left: 0; right: 0; text-align: center; font: 800 300px/0.9 "SF Pro Display"; letter-spacing: -0.06em; color: #fff; }}
    .anton {{ font-family: "Anton"; font-weight: 400; letter-spacing: 0; }}
    .bebas {{ font-family: "Bebas"; font-weight: 400; letter-spacing: 0.02em; }}
    .play {{ font-family: "Playfair"; font-style: italic; font-weight: 700; letter-spacing: -0.01em; }}
    .ob {{ position: absolute; }}
    .ob img {{ display: block; width: 100%; filter: drop-shadow(0 60px 60px rgba(0,0,0,0.7)); }}
    .bt {{ position: absolute; border-radius: 60px; font: 400 200px/260px "Anton"; text-align: center; }}
    .rc {{ position: absolute; left: 190px; top: 380px; width: 700px; padding: 50px 60px 60px; background: #f4efe4; border-radius: 10px; box-shadow: 0 40px 80px rgba(0,0,0,0.6); font: 700 52px/1 "SF Pro Display"; color: #1d1d1f; transform-origin: 50% 0; }}
    .rc .ln {{ display: flex; justify-content: space-between; padding: 18px 0; border-bottom: 4px dashed #cfc6b3; }}
    .rc .ln i {{ font-style: normal; color: {RED}; }}
    .flash {{ position: absolute; inset: 0; background: #fff; opacity: 0; mix-blend-mode: screen; }}
'''
R = Reel(T, THEME)
add = R.add
def hero(i, html, top, size=300, color=W, extra='', cls=''):
    return f'<div class="hero {cls}" id="{i}" data-layout-allow-overlap style="top:{top}px;font-size:{size}px;color:{color};{extra}">{html}</div>'
def bottle(i, left, top, w, src='greygoose'):
    return f'<div class="ob" id="{i}" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px"><img src="assets/img/{src}.png"></div>'
def flash(i):
    return f'<div class="flash" id="{i}" data-layout-allow-overlap></div>'
def flash_js(i, t):
    return f'    tl.fromTo("#{i}", {{ opacity: 0.85 }}, {{ opacity: 0, duration: 0.25, ease: "power2.out", immediateRender: false }}, {t});\n'
def chapter(p, n, title, color):
    """MOSSA n: a giant 3D number slamming in, the chapter title under it"""
    return (hero(f'{p}-k', 'MOSSA', 300, 120, GREY, '', 'bebas')
            + hero(f'{p}-n', str(n), 380, 620, color, 'line-height:0.85', 'anton neon')
            + hero(f'{p}-t', title, 940, 150, W, '', 'play'))
def chapter_js(p, t0):
    return (f'    tl.fromTo("#{p}-n", {{ scale: 3, rotationX: 80, opacity: 0, transformPerspective: 1200 }}, {{ scale: 1, rotationX: 0, opacity: 1, duration: 0.32, ease: "back.out(1.6)" }}, {t0});\n'
            f'    tl.fromTo("#{p}-k", {{ opacity: 0, y: -40 }}, {{ opacity: 1, y: 0, duration: 0.2 }}, {t0});\n')
D22 = round(T['END'] - T['epensa'], 2)   # the loop scene plays the parade clip from 0 to D22; the opening picks it up from D22

# ================================================================ HOOK
# 1. "Questa discoteca vende una Grey Goose a 150 euro." (real parade footage, a huge neon price)
add('s01', 'start', 'negozio', f'''      {clip('a-v', 'parade.mp4', T['negozio'], D22, 0.18)}
      {hero('a-n', '150€', 300, 330, PINK, '', 'anton neon')}
      {flash('a-f')}''', '''    tl.fromTo("#a-v-w", { scale: 1.25 }, { scale: 1.05, duration: DUR, ease: "power2.out" }, 0);
    tl.fromTo("#a-n", { scale: 1.12 }, { scale: 1, duration: 0.12, yoyo: true, repeat: 3, ease: "power2.out" }, 0);
    punch(tl, "#a-n", «cento50», 1.2);
''' + flash_js('a-f', '«cento50» - 0.02'), ground='dark', cam=False,
    fx=[('drop', 'start', 0.0, 0.3), ('spark', 'start', 0.05, 0.14), ('light', 'start', 0.0, 0.16), ('cheer', 'start', 0.3, 0.08),
        ('register', 'cento50', 0.0, 0.14), ('hit', 'cento50', 0.0, 0.12)])

# 2. "In negozio costa circa 40." (hard cut to white, the real bottle turns in 3D)
add('s02', 'negozio', 'eppure', f'''      <div data-layout-allow-overlap style="position:absolute;inset:0;background:radial-gradient(80% 60% at 50% 55%, #ffffff, #e5e5ea)"></div>
      {bottle('b-bt', 420, 640, 240)}
      {small('b-a', 'in negozio', 280, 80, '#1d1d1f')}
      {hero('b-n', '40€', 370, 280, '#1d1d1f', '', 'anton')}''', '''    tl.fromTo("#b-bt", { rotationY: -70, y: 220, scale: 0.85, transformPerspective: 1400 }, { rotationY: 15, y: 0, scale: 1, duration: DUR, ease: "power3.out" }, 0);
    tl.fromTo("#b-n", { scale: 2.2, opacity: 0, filter: "blur(20px)" }, { scale: 1, opacity: 1, filter: "blur(0px)", duration: 0.22, ease: "expo.out" }, «quaranta» - 0.25);
    tl.fromTo("#b-a", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.2 }, 0.05);''', ground='white', tin='Z',
    fx=[('glitch', 'negozio', 0.0, 0.18), ('whoosh-short', 'negozio', 0.05, 0.2), ('thud', 'quaranta', -0.1, 0.3), ('ding', 'quaranta', 0.05, 0.2)])

# 3. "Eppure è la cosa che vende di più in tutta la serata." (number one of the night)
ITEMS = [('birra', 0.34), ('cocktail', 0.52), ('shot', 0.44), ('bottiglia', 1.0)]
add('s03', 'eppure', 'attenzione', f'''      {small('c-e', 'eppure', 290, 80, GREY)}
      {hero('c-t', 'N°1', 360, 280, GOLD, '', 'anton neon')}
      {''.join(f'<div data-layout-allow-overlap style="position:absolute;left:90px;top:{720 + k * 170}px;font:400 64px/1 Bebas;letter-spacing:0.04em;color:{W if k == 3 else GREY}">{n.upper()}</div><div id="c-b{k}" data-layout-allow-overlap style="position:absolute;left:90px;top:{790 + k * 170}px;width:{900 * w:.0f}px;height:70px;border-radius:35px;background:{PINK if k == 3 else "#2c2c2e"};{"box-shadow:0 0 40px " + PINK if k == 3 else ""};transform-origin:0 50%"></div>' for k, (n, w) in enumerate(ITEMS))}''', '''    tl.fromTo("#c-b0, #c-b1, #c-b2", { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: "power3.out", stagger: 0.1 }, 0.05);
    tl.fromTo("#c-b3", { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "back.out(1.4)" }, «piu» - 0.7);
    tl.fromTo("#c-t", { scale: 2.4, opacity: 0, rotationX: 70, transformPerspective: 1200 }, { scale: 1, opacity: 1, rotationX: 0, duration: 0.3, ease: "back.out(1.6)" }, «piu» - 0.2);''', ground='dark', mq='N°1',
    fx=[('swoosh', 'eppure', 0.0, 0.22), ('pop', 'eppure', 0.05, 0.13), ('pop', 'eppure', 0.15, 0.13), ('pop', 'eppure', 0.25, 0.13), ('riser', 'piu', -0.8, 0.12), ('hit', 'piu', -0.2, 0.16)])

# ================================================================ COSTS AND MARGIN
# 4. "E attenzione: una discoteca ha un sacco di costi. L'affitto, il DJ, la sicurezza, i camerieri, le luci, la SIAE." (a receipt printing)
COSTS = [('affitto', 'Affitto'), ('dj', 'DJ'), ('sicurezza', 'Sicurezza'), ('camerieri', 'Camerieri'), ('luci', 'Luci'), ('siae', 'SIAE')]
add('s04', 'attenzione', 'ma', f'''      {hero('d-a', 'COSTI', 180, 170, RED, '', 'anton')}
      <div class="rc" id="d-r" data-layout-allow-overlap>
        <div style="font:400 44px/1 Bebas;letter-spacing:0.2em;color:#8e8e93;text-align:center;margin-bottom:20px">DISCOTECA · USCITE</div>
        {''.join(f'<div class="ln" id="d-l{k}"><span>{n}</span><i>−</i></div>' for k, (key, n) in enumerate(COSTS))}
      </div>''', '''    tl.fromTo("#d-a", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.24, ease: "back.out(2)" }, «costi» - 0.4);
    tl.fromTo("#d-r", { scaleY: 0, rotationX: -30, transformPerspective: 1600 }, { scaleY: 1, rotationX: 0, duration: 0.5, ease: "power2.out" }, «costi» - 0.2);
''' + ''.join(f'    tl.fromTo("#d-l{k}", {{ opacity: 0, x: -120 }}, {{ opacity: 1, x: 0, duration: 0.18, ease: "back.out(2)" }}, «{key}» - 0.12);\n' for k, (key, n) in enumerate(COSTS)), ground='dark',
    fx=[('glitch', 'attenzione', 0.0, 0.16), ('typing', 'costi', -0.2, 0.18)] + [('register', key, -0.1, 0.12) for key, n in COSTS])

# 5. "Ma su ogni bottiglia così ci guadagna circa 100 euro." (150 - 40, a green counter, the bottle)
add('s05', 'ma', 'come', f'''      {bottle('e-bt', 830, 560, 150)}
      <div data-layout-allow-overlap style="position:absolute;left:140px;top:600px;font:400 140px/1.1 Anton;color:#fff">150€<br><span style="color:{RED}">−40€</span></div>
      <div data-layout-allow-overlap style="position:absolute;left:140px;top:930px;width:600px;height:10px;border-radius:5px;background:#fff"></div>
      {hero('e-n', '+<span id="e-v">0</span>€', 1010, 220, GRN, 'right:180px', 'anton neon')}
      {small('e-a', 'a bottiglia', 1300, 70, W)}''', '''    tl.fromTo("#e-bt", { y: 900, rotationY: -50, transformPerspective: 1400 }, { y: 0, rotationY: 10, duration: 0.45, ease: "back.out(1.4)" }, 0.0);
    tl.fromTo("#e-n", { opacity: 0 }, { opacity: 1, duration: 0.1 }, «guadagna» - 0.2);
    count(tl, "#e-v", 0, 100, «guadagna» - 0.2, «cento» - «guadagna» + 0.3, function (v) { return String(Math.round(v)); }, "power2.out");
    punch(tl, "#e-n", «cento» + 0.1, 1.15);
    tl.fromTo("#e-a", { opacity: 0 }, { opacity: 1, duration: 0.2 }, «cento» + 0.2);''', ground='dark',
    fx=[('swoosh', 'ma', 0.0, 0.2), ('counter', 'guadagna', -0.2, 0.22), ('cash', 'cento', 0.0, 0.26), ('hit', 'cento', 0.05, 0.12)])

# 6. "Come fa a venderne così tante? Con tre mosse." (a giant 3)
add('s06', 'come', 'resta', f'''      {hero('f-q', 'come fa?', 330, 160, W, '', 'play')}
      {hero('f-n', '3', 560, 700, PINK, 'line-height:0.85', 'anton neon')}
      {hero('f-m', 'MOSSE', 1150, 200, W, '', 'bebas')}
      {flash('f-f')}''', '''    tl.fromTo("#f-q", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.22 }, 0.0);
    tl.fromTo("#f-n", { scale: 4, opacity: 0, rotation: -20 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.26, ease: "power4.in" }, «tre» - 0.2);
    tl.fromTo("#f-m", { opacity: 0, letterSpacing: "0.5em" }, { opacity: 1, letterSpacing: "0.02em", duration: 0.35, ease: "expo.out" }, «tre» + 0.1);
''' + flash_js('f-f', '«tre» + 0.05'), ground='dark',
    fx=[('whoosh-short', 'come', 0.0, 0.18), ('drop', 'tre', -0.05, 0.22), ('hit', 'tre', 0.0, 0.14)])

# 7. "E resta fino alla fine, perché questo trucco funziona anche nella tua attività."
add('s07', 'resta', 'mossa1', f'''      {small('g-a', 'resta fino', 420, 90, GREY)}
      {hero('g-b', 'alla <span style="color:{CYAN}">fine.</span>', 520, 200)}
      {progress('g', 860, PINK, dark=True)}
      {hero('g-c', 'funziona anche per te', 1040, 92, GOLD, '', 'play')}''', '''    blurIn(tl, "#g-b", 0.05, 0.24);
''' + progress_js('g', 0.15, 2.6) + '''    tl.fromTo("#g-c", { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.26, ease: "back.out(2)" }, «attivita» - 0.6);''', ground='dark',
    fx=[('swoosh', 'resta', 0.15, 0.22), ('ding', 'attivita', -0.6, 0.2)])

# ================================================================ MOVE 1: THE HIGH PRICE
# 8. "Mossa uno: il prezzo alto. Non spaventa, anzi: fa parte dello spettacolo."
add('s08', 'mossa1', 'nel', f'''      {chapter('h', 1, 'il prezzo alto', CYAN)}
      {hero('h-s', 'fa parte dello <span style="color:{GOLD}">spettacolo</span>', 1230, 84, W)}''', chapter_js('h', 0.05) + '''    tl.fromTo("#h-t", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.26, ease: "back.out(2)" }, «prezzo» - 0.2);
    tl.fromTo("#h-s", { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.24, ease: "back.out(2)" }, «spettacolo» - 0.5);''', ground='dark', mq='MOSSA 1',
    fx=[('drop', 'mossa1', 0.05, 0.2), ('pop', 'prezzo', -0.2, 0.18), ('spark', 'spettacolo', -0.3, 0.14)])

# 9. "Nel 1899 l'economista Thorstein Veblen lo chiamava consumo vistoso"
add('s09', 'nel', 'certe', f'''      {hero('i-y', '1899', 300, 300, GOLD, '', 'anton')}
      <div class="card" id="i-c" style="left:110px;top:720px;width:860px;height:280px;border-radius:50px;background:#1c1c1e" data-layout-allow-overlap>
        <div style="position:absolute;left:50px;top:50px;width:180px;height:180px;border-radius:50%;background:#2c2c2e;font:400 80px/180px Bebas;color:#fff;text-align:center">TV</div>
        <div style="position:absolute;left:270px;top:60px;font:800 72px/1.05 {SF};color:#fff">Thorstein Veblen</div>
        <div style="position:absolute;left:272px;top:160px;font:600 44px/1 {SF};color:{GREY}">economista · Stati Uniti</div>
      </div>
      {hero('i-s', 'consumo<br>vistoso', 1080, 150, PINK, 'transform:rotate(-4deg)', 'play neon')}''', '''    tl.fromTo("#i-y", { scale: 2.2, opacity: 0, rotationX: 80, transformPerspective: 1200 }, { scale: 1, opacity: 1, rotationX: 0, duration: 0.32, ease: "back.out(1.6)" }, 0.0);
    tl.fromTo("#i-c", { y: 1200, rotationY: 30, transformPerspective: 1400 }, { y: 0, rotationY: 0, duration: 0.42, ease: "back.out(1.2)" }, «economista» - 0.3);
    tl.fromTo("#i-s", { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.26, ease: "power4.in" }, «consumo» - 0.2);''', ground='dark', mq='1899',
    fx=[('hit', 'nel', 0.1, 0.12), ('swipe', 'economista', -0.3, 0.22), ('stamp', 'consumo', 0.05, 0.4)])

# 10. "Certe cose le compriamo proprio perché costano tanto, e gli altri lo sanno." (the crowd filming)
add('s10', 'certe', 'mossa2', f'''      {clip('j-v', 'crowd.mp4', T['mossa2'] - T['certe'], 1.0, 0.45)}
      {hero('j-a', 'COSTA TANTO', 330, 170, GOLD, '', 'anton')}
      {hero('j-b', 'e gli altri <span style="color:{CYAN}">lo sanno</span>', 1180, 110, W, '', 'play')}''', '''    tl.fromTo("#j-v-w", { scale: 1.2 }, { scale: 1.0, duration: DUR, ease: "sine.out" }, 0);
    tl.fromTo("#j-a", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.24, ease: "back.out(2)" }, «costano» - 0.45);
    tl.fromTo("#j-b", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(1.6)" }, «altri» - 0.25);''', ground='dark',
    fx=[('register', 'costano', -0.3, 0.18), ('whoosh-short', 'altri', -0.25, 0.2), ('cheer', 'altri', 0.2, 0.08)])

# ================================================================ MOVE 2: THE RITUAL
# 11. "Mossa due: il rito. Le luci si abbassano," (chapter, then the lights go out)
add('s11', 'mossa2', 'accendono', f'''      {chapter('k', 2, 'il rito', GOLD)}
      <div id="k-dim" data-layout-allow-overlap style="position:absolute;inset:0;background:#000;opacity:0"></div>
      {hero('k-l', 'luci giù', 760, 220, W, '', 'bebas')}''', chapter_js('k', 0.05) + '''    tl.fromTo("#k-t", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.26, ease: "back.out(2)" }, «rito» - 0.2);
    tl.to("#k-dim", { opacity: 0.96, duration: 0.1 }, «luci2» - 0.05);
    tl.fromTo("#k-l", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.2, ease: "expo.out" }, «luci2» + 0.05);''', ground='dark', mq='MOSSA 2',
    fx=[('drop', 'mossa2', 0.05, 0.2), ('pop', 'rito', -0.2, 0.18), ('light', 'luci2', -0.05, 0.22)])

# 12. "si accendono le fontanelle, e la bottiglia arriva in parata davanti a tutti." (real footage)
add('s12', 'accendono', 'tutta', f'''      {clip('l-v', 'parade.mp4', T['tutta'] - T['accendono'], 1.2, 0.12)}
      {hero('l-s', 'fontanelle', 280, 150, GOLD, 'text-shadow:0 8px 40px rgba(0,0,0,0.8)', 'play')}
      {hero('l-t', 'IN PARATA', 1180, 190, W, 'text-shadow:0 10px 50px rgba(0,0,0,0.8)', 'anton')}
      {flash('l-f')}''', '''    tl.fromTo("#l-v-w", { scale: 1.3 }, { scale: 1.0, duration: DUR, ease: "power2.out" }, 0);
''' + flash_js('l-f', '0.0') + '''    tl.fromTo("#l-s", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.22 }, 0.15);
    tl.fromTo("#l-t", { opacity: 0, scale: 1.8, filter: "blur(16px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.26, ease: "expo.out" }, «arriva» - 0.3);''', ground='dark',
    fx=[('spark', 'accendono', 0.0, 0.24), ('cork', 'accendono', 0.6, 0.16), ('cheer', 'arriva', 0.0, 0.12)])

# 13. "Tutta la sala si gira." (the crowd turns, phones up)
add('s13', 'tutta', 'non', f'''      {clip('m-v', 'crowd.mp4', T['non'] - T['tutta'], 0.6, 0.15)}
      {hero('m-t', 'TUTTI<br>GUARDANO', 300, 190, W, 'text-shadow:0 10px 50px rgba(0,0,0,0.8)', 'anton')}''', '''    tl.fromTo("#m-v-w", { scale: 1.0, rotation: -2 }, { scale: 1.18, rotation: 1, duration: DUR, ease: "sine.inOut" }, 0);
    tl.fromTo("#m-t", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(1.6)" }, «sala» - 0.4);''', ground='dark',
    fx=[('cheer', 'tutta', 0.1, 0.14), ('whoosh-short', 'sala', -0.4, 0.2)])

# 14. "Non stai pagando la vodka: stai pagando quei dieci secondi in cui tutti guardano te."
add('s14', 'non', 'mossa3', f'''      {bottle('n-bt', 460, 380, 160)}
      <svg viewBox="0 0 400 400" width="560" height="560" style="position:absolute;left:260px;top:420px" data-layout-allow-overlap><path id="n-x" d="M40 40 L360 360 M360 40 L40 360" fill="none" stroke="{RED}" stroke-width="34" stroke-linecap="round"/></svg>
      {hero('n-a', 'non la vodka', 1050, 120, GREY, '', 'play')}
      {hero('n-n', '<span id="n-v">0</span>s', 380, 420, GOLD, 'opacity:0', 'anton')}
      {hero('n-t', 'TE', 880, 300, PINK, 'opacity:0;font-family:Monoton;font-weight:400', 'neon')}''', '''    tl.fromTo("#n-bt", { rotationY: 40, scale: 0.6, transformPerspective: 1400 }, { rotationY: -10, scale: 1, duration: 0.45, ease: "back.out(1.4)" }, 0.0);
    draw(tl, "#n-x", «vodka» - 0.3, 0.22);
    tl.fromTo("#n-a", { opacity: 0 }, { opacity: 1, duration: 0.2 }, «vodka» - 0.3);
    tl.to("#n-bt, #n-x, #n-a", { opacity: 0, scale: 0.7, duration: 0.22, ease: "power2.in" }, «dieci» - 0.55);
    tl.fromTo("#n-n", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.24, ease: "back.out(2)" }, «dieci» - 0.35);
    count(tl, "#n-v", 0, 10, «dieci» - 0.35, 1.1, function (v) { return String(Math.round(v)); }, "none");
    tl.fromTo("#n-t", { opacity: 0, scale: 3 }, { opacity: 1, scale: 1, duration: 0.22, ease: "power4.in" }, «guardano» + 0.1);''', ground='dark',
    fx=[('glitch', 'vodka', -0.3, 0.2), ('tick', 'dieci', -0.35, 0.14), ('tick', 'dieci', -0.05, 0.14), ('tick', 'dieci', 0.25, 0.14), ('tick', 'dieci', 0.55, 0.14), ('hit', 'guardano', 0.3, 0.14)])

# ================================================================ MOVE 3: CONTAGION
# 15. "Mossa tre: il contagio. Spesso, appena parte la prima parata, il tavolo accanto vuole fare di più." (chapter, then table one fires)
add('s15', 'mossa3', 'ordina', f'''      {chapter('o', 3, 'il contagio', PINK)}
      <div id="o-tb" data-layout-allow-overlap style="position:absolute;inset:0;opacity:0">
        {hero('o-q', 'il tavolo accanto…', 300, 100, W, '', 'play')}
        {bottle('o-b1', 450, 640, 180)}{spark_at('o-s1', 450, 640, 0.9, 1.3)}
      </div>''', chapter_js('o', 0.05) + '''    tl.fromTo("#o-t", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.26, ease: "back.out(2)" }, «contagio» - 0.2);
    tl.to("#o-k, #o-n, #o-t", { opacity: 0, y: -200, duration: 0.25, ease: "power2.in" }, «tavolo» - 0.9);
    tl.to("#o-tb", { opacity: 1, duration: 0.2 }, «tavolo» - 0.7);
    tl.fromTo("#o-b1", { y: 900 }, { y: 0, duration: 0.4, ease: "back.out(1.4)" }, «tavolo» - 0.7);
''' + sparkler_js('o-s1', T['tavolo'] - T['mossa3'] - 0.3, T['ordina'] - T['mossa3']), ground='dark', mq='MOSSA 3',
    fx=[('drop', 'mossa3', 0.05, 0.2), ('pop', 'contagio', -0.2, 0.18), ('spark', 'tavolo', -0.3, 0.22)])

# 16. "E ordina un Dom Pérignon, da 300 euro in su." (the real Dom, sparklers, a counter)
add('s16', 'ordina', 'tu', f'''      <div id="p-gl" data-layout-allow-overlap style="position:absolute;left:140px;top:420px;width:800px;height:1000px;background:radial-gradient(closest-side, rgba(249,200,14,0.35), rgba(249,200,14,0))"></div>
      {bottle('p-bt', 420, 560, 240, 'dom')}{spark_at('p-s1', 420, 560, 1.2, 1.4, -40)}{spark_at('p-s2', 420, 560, 1.2, 1.4, 40)}
      {hero('p-t', 'Dom Pérignon', 250, 130, GOLD, '', 'play neon')}
      {hero('p-n', 'da <span id="p-v">0</span>€ in su', 1420, 120, W, '', 'anton')}
      {flash('p-f')}''', sparkler_js('p-s1', 0.2, T['tu'] - T['ordina']) + sparkler_js('p-s2', 0.25, T['tu'] - T['ordina']) + flash_js('p-f', '«dom» - 0.05') + '''    tl.fromTo("#p-bt", { y: 900, rotationY: -60, transformPerspective: 1400 }, { y: 0, rotationY: 0, duration: 0.5, ease: "back.out(1.3)" }, 0.0);
    tl.fromTo("#p-t", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.24, ease: "back.out(2)" }, «dom» - 0.1);
    tl.fromTo("#p-n", { opacity: 0 }, { opacity: 1, duration: 0.1 }, «trecento» - 0.4);
    count(tl, "#p-v", 0, 300, «trecento» - 0.4, 0.6, function (v) { return String(Math.round(v)); }, "power2.out");
    punch(tl, "#p-n", «trecento» + 0.25, 1.12);''', ground='dark',
    fx=[('cork', 'ordina', 0.0, 0.2), ('spark', 'ordina', 0.2, 0.26), ('hit', 'dom', -0.05, 0.12), ('counter', 'trecento', -0.4, 0.2), ('register', 'trecento', 0.25, 0.14)])

# ================================================================ QUESTION + LESSON
# 17. "Tu l'hai mai presa una bottiglia in discoteca? Scrivi SÌ, o NO."
add('s17', 'tu', 'lezione', f'''      {hero('q-a', 'l’hai mai presa?', 300, 110, W, '', 'play')}
      <div class="bt" id="q-y" style="left:110px;top:560px;width:860px;height:260px;background:{GRN};color:#fff" data-layout-allow-overlap>SÌ</div>
      <div class="bt" id="q-n" style="left:110px;top:880px;width:860px;height:260px;background:{RED};color:#fff" data-layout-allow-overlap>NO</div>''', '''    tl.fromTo("#q-y", { x: -1100, rotationY: -40, transformPerspective: 1400 }, { x: 0, rotationY: 0, duration: 0.3, ease: "back.out(1.5)" }, «si» - 0.3);
    tl.fromTo("#q-n", { x: 1100, rotationY: 40, transformPerspective: 1400 }, { x: 0, rotationY: 0, duration: 0.3, ease: "back.out(1.5)" }, «no» - 0.22);''', ground='dark',
    fx=[('whoosh-short', 'si', -0.3, 0.22), ('pop', 'si', 0.0, 0.22), ('whoosh-short', 'no', -0.22, 0.22), ('pop', 'no', 0.05, 0.22)])

# 18. "La lezione: non vendere solo il prodotto."
add('s18', 'lezione', 'vendi', f'''      <div class="eyebrow" id="r-e" style="top:330px;opacity:1;color:{PINK};font-size:48px;letter-spacing:0.2em;font-weight:800">LA LEZIONE</div>
      {hero('r-a', 'NON VENDERE', 430, 170, W, '', 'anton')}
      {hero('r-b', 'solo il prodotto', 640, 110, GREY, '', 'play')}
      {bottle('r-bt', 330, 820, 170)}{bottle('r-bd', 560, 800, 190, 'dom')}''', '''    tl.fromTo("#r-a", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.22, ease: "back.out(2)" }, 0.3);
    tl.fromTo("#r-b", { opacity: 0 }, { opacity: 1, duration: 0.2 }, «prodotto» - 0.5);
    tl.fromTo("#r-bt, #r-bd", { y: 900, rotationY: 50, transformPerspective: 1400 }, { y: 0, rotationY: -10, duration: 0.5, ease: "back.out(1.3)", stagger: 0.08 }, 0.4);
    tl.to("#r-bt, #r-bd", { opacity: 0.2, filter: "grayscale(1)", duration: 0.3 }, «prodotto» + 0.05);''', ground='dark',
    fx=[('key-press', 'lezione', 0.0, 0.16), ('swoosh', 'lezione', 0.4, 0.2), ('glitch', 'prodotto', 0.05, 0.16)])

# 19. "Vendi il momento in cui il cliente si sente importante." (the parade at its peak)
add('s19', 'vendi', 'cta', f'''      {clip('s-v', 'parade.mp4', T['cta'] - T['vendi'], 2.1, 0.3)}
      {hero('s-a', 'VENDI', 300, 230, W, 'text-shadow:0 10px 50px rgba(0,0,0,0.8)', 'anton')}
      {hero('s-b', 'il momento', 520, 160, GOLD, 'text-shadow:0 10px 50px rgba(0,0,0,0.8)', 'play')}
      {flash('s-f')}''', flash_js('s-f', '0.0') + '''    tl.fromTo("#s-v-w", { scale: 1.35 }, { scale: 1.05, duration: DUR, ease: "power2.out" }, 0);
    tl.fromTo("#s-a", { opacity: 0, scale: 2 }, { opacity: 1, scale: 1, duration: 0.18, ease: "power4.in" }, 0.0);
    tl.fromTo("#s-b", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.24, ease: "back.out(2)" }, 0.35);''', ground='dark',
    fx=[('thud', 'vendi', 0.0, 0.3), ('spark', 'vendi', 0.15, 0.2), ('cheer', 'importante', -0.3, 0.12)])

# ================================================================ KEYWORD + LOOP
# 20. "Scrivi BOTTIGLIA nei commenti" (comment bar + dark keyboard)
add('s20', 'cta', 'mando', f'''      {small('t-a', 'scrivi nei commenti', 330, 66, GREY)}
      {hero('t-w', 'BOTTIGLIA', 420, 190, PINK, '', 'anton neon')}
      {commentbar('t', 'BOTTIGLIA', 780, dark=True)}
      {keyboard('t', 1230, dark=True)}''', '''    tl.fromTo("#t-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);
    tl.fromTo("#t-bar", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.26, ease: "expo.out" }, 0.0);
    tl.fromTo("#t-w", { scale: 1.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.26, ease: "back.out(2)" }, «bottigliaK» - 0.2);
''' + commentbar_js('t', '«bottigliaK» - 0.2', 0.06) + keys_js('t', 'BOTTIGLIA', '«bottigliaK» - 0.2', 0.06) + '''    tl.fromTo("#t-pub", { scale: 1 }, { scale: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, «bottigliaK» + 0.45);''', KBCSS, ground='dark',
    fx=[('swipe', 'cta', -0.15, 0.24), ('typing', 'bottigliaK', -0.2, 0.22), ('click', 'bottigliaK', 0.45, 0.4)])

# 21. "...e ti mando come creare il tuo momento fontanella nella tua attività." (the DM, the Dom with a sparkler)
add('s21', 'mando', 'epensa', f'''      {small('u-a', 'ti arriva in DM', 330, 66, GREY)}
      {dmcard('u', 470, 'Il tuo momento fontanella', 'come crearlo nella tua attività', dark=True, icon=PINK)}
      {bottle('u-bt', 460, 1000, 160, 'dom')}{spark_at('u-s', 460, 1000, 0.65, 1.0, 10)}''', sparkler_js('u-s', T['fontanella'] - T['mando'] - 0.2, T['epensa'] - T['mando']) + '''    tl.fromTo("#u-dm", { y: -900, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: "back.out(1.4)" }, 0.0);
    tl.fromTo("#u-doc", { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.4)" }, 0.45);
    tl.fromTo("#u-bt", { y: 900, rotationY: -40, transformPerspective: 1400 }, { y: 0, rotationY: 0, duration: 0.45, ease: "back.out(1.4)" }, 0.6);''', ground='dark',
    fx=[('notif', 'mando', 0.0, 0.26), ('pop', 'mando', 0.45, 0.2), ('spark', 'fontanella', -0.2, 0.22)])

# 22. loop: "E pensa che questa discoteca..." -> the opening picks the parade clip up exactly where this scene leaves it
add('s22', 'epensa', 'END', f'''      {clip('z-v', 'parade.mp4', D22, 0.0, 0.18)}
      {hero('z-n', '150€', 300, 330, PINK, '', 'anton neon')}''', '''    tl.fromTo("#z-v-w", { scale: 1.45 }, { scale: 1.25, duration: DUR, ease: "none" }, 0);
    tl.fromTo("#z-n", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1.12, duration: DUR - 0.05, ease: "power2.in" }, 0);''', ground='dark', cam=False,
    fx=[('riser', 'epensa', -0.3, 0.2), ('spark', 'epensa', 0.2, 0.14)])
