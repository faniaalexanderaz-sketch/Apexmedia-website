# apex-discoteca: "Questa discoteca vende una bottiglia a 500 euro. Al supermercato costa 30. Eppure è la cosa che vende di più in tutta la serata."
# Apex style (black, huge type, 3D camera rigs, a transition on every cut) over real-looking footage: two generated club clips
# (the bottle parade, the crowd turning), a generated supermarket shelf and a photoreal bottle.
# Facts: Thorstein Veblen, "The Theory of the Leisure Class" (1899), conspicuous consumption. 500 / 30 euro is an example.
import sys
sys.path.insert(0, '.'); sys.path.insert(0, '../../apex-kit')
from kit import *
from ui import *
from times import T
from club import spark_at, sparkler_js, PINK, CYAN, GOLD, VIOLET
BED = 0.06; ROOT = '#000'
W = '#ffffff'; GREY = '#8e8e93'; RED = '#ff3b30'; GRN = '#30d158'
THEME = f'''
    .dark .bgfx i:nth-child(1) {{ background: radial-gradient(closest-side, rgba(255,42,109,0.30), rgba(255,42,109,0)); }}
    .dark .bgfx i:nth-child(2) {{ background: radial-gradient(closest-side, rgba(5,217,232,0.24), rgba(5,217,232,0)); }}
    .neon {{ text-shadow: 0 0 24px currentColor, 0 0 70px currentColor; }}
    .hero {{ position: absolute; left: 0; right: 0; text-align: center; font: 800 300px/0.9 "SF Pro Display"; letter-spacing: -0.06em; color: #fff; }}
    .ob {{ position: absolute; }}
    .ob img {{ display: block; width: 100%; filter: drop-shadow(0 60px 60px rgba(0,0,0,0.7)); }}
    .img {{ position: absolute; inset: 0; overflow: hidden; }}
    .img img {{ position: absolute; inset: 0; width: 1080px; height: 1920px; object-fit: cover; }}
    .bt {{ position: absolute; border-radius: 60px; font: 800 160px/260px "SF Pro Display"; text-align: center; }}
'''
R = Reel(T, THEME)
add = R.add
def hero(i, html, top, size=300, color=W, extra='', neon=False):
    return f'<div class="hero{" neon" if neon else ""}" id="{i}" data-layout-allow-overlap style="top:{top}px;font-size:{size}px;color:{color};{extra}">{html}</div>'
def bottle(i, left, top, w, src='greygoose'):
    return f'<div class="ob" id="{i}" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px"><img src="assets/img/{src}.png"></div>'
D16 = round(T['END'] - T['epensa'], 2)   # the loop scene plays the parade clip from 0 to D16; the opening picks it up from D16

# ================================================================ TRIPLE HOOK
# 1. CONTEXT: "Questa discoteca vende una Grey Goose a 150 euro." (real parade footage, a huge neon price slamming in)
add('d01', 'start', 'supermercato', f'''      {clip('a-v', 'parade.mp4', T['supermercato'], D16, 0.18)}
      {hero('a-n', '150€', 300, 330, PINK, '', True)}''', '''    tl.fromTo("#a-v-w", { scale: 1.25 }, { scale: 1.05, duration: DUR, ease: "power2.out" }, 0);
    tl.fromTo("#a-n", { scale: 1.12 }, { scale: 1, duration: 0.12, yoyo: true, repeat: 3, ease: "power2.out" }, 0);
    punch(tl, "#a-n", «cinquecento», 1.2);
    shake(tl, "#d01-cam", «cinquecento» + 0.05, 18);''', ground='dark',
    fx=[('drop', 'start', 0.0, 0.3), ('spark', 'start', 0.05, 0.14), ('light', 'start', 0.0, 0.16), ('cheer', 'start', 0.3, 0.08),
        ('register', 'cinquecento', 0.0, 0.14), ('hit', 'cinquecento', 0.0, 0.12)], cam=False)

# 2. CURIOSITY: "In negozio costa circa 40." (hard cut to a bright stage, the real bottle turns in 3D, a huge 40 €)
add('d02', 'supermercato', 'eppure', f'''      <div data-layout-allow-overlap style="position:absolute;inset:0;background:radial-gradient(80% 60% at 50% 55%, #ffffff, #e5e5ea)"></div>
      <div data-layout-allow-overlap style="position:absolute;left:290px;top:1700px;width:500px;height:60px;border-radius:50%;background:radial-gradient(closest-side, rgba(0,0,0,0.35), rgba(0,0,0,0))"></div>
      {bottle('b-bt', 420, 640, 240, 'greygoose')}
      {small('b-a', 'in negozio', 280, 80, '#1d1d1f')}
      {hero('b-n', '40€', 370, 280, '#1d1d1f')}''', '''    tl.fromTo("#b-bt", { rotationY: -60, y: 200, scale: 0.9, transformPerspective: 1400 }, { rotationY: 15, y: 0, scale: 1, duration: DUR, ease: "power3.out" }, 0);
    tl.fromTo("#b-n", { scale: 2, opacity: 0, filter: "blur(20px)" }, { scale: 1, opacity: 1, filter: "blur(0px)", duration: 0.24, ease: "expo.out" }, «trenta» - 0.25);
    tl.fromTo("#b-a", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.2 }, 0.05);''', ground='white', tin='Z',
    fx=[('glitch', 'supermercato', 0.0, 0.18), ('whoosh-short', 'supermercato', 0.05, 0.2), ('thud', 'trenta', -0.1, 0.3), ('ding', 'trenta', 0.05, 0.2)])

# 3. REVERSAL: "Eppure è la cosa che vende di più in tutta la serata." (the bottle rises in 3D, number one of the night)
ITEMS = [('birra', 0.34), ('cocktail', 0.52), ('shot', 0.44), ('bottiglia', 1.0)]
add('d03', 'eppure', 'resta', f'''      {small('c-e', 'eppure', 290, 80, GREY)}
      {hero('c-t', 'N°1', 370, 280, GOLD, '', True)}
      {''.join(f'<div data-layout-allow-overlap style="position:absolute;left:90px;top:{800 + k * 200}px;font:800 60px/1 {SF};color:{W if k == 3 else GREY}">{n}</div><div id="c-b{k}" data-layout-allow-overlap style="position:absolute;left:90px;top:{870 + k * 200}px;width:{900 * w:.0f}px;height:80px;border-radius:40px;background:{PINK if k == 3 else "#2c2c2e"};{"box-shadow:0 0 40px " + PINK if k == 3 else ""};transform-origin:0 50%"></div>' for k, (n, w) in enumerate(ITEMS))}
      {small('c-s', 'in tutta la serata', 1700, 64, W)}''', '''    tl.fromTo("#c-b0, #c-b1, #c-b2", { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power3.out", stagger: 0.12 }, 0.1);
    tl.fromTo("#c-b3", { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "back.out(1.4)" }, «piu» - 0.8);
    tl.fromTo("#c-t", { scale: 2.2, opacity: 0, rotationX: 70, transformPerspective: 1200 }, { scale: 1, opacity: 1, rotationX: 0, duration: 0.35, ease: "back.out(1.6)" }, «piu» - 0.25);
    tl.fromTo("#c-s", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.22 }, «serata» - 0.3);''', ground='dark', mq='N°1',
    fx=[('swoosh', 'eppure', 0.0, 0.22), ('pop', 'eppure', 0.1, 0.13), ('pop', 'eppure', 0.22, 0.13), ('pop', 'eppure', 0.34, 0.13), ('riser', 'piu', -0.9, 0.12), ('hit', 'piu', -0.2, 0.16), ('cheer', 'piu', 0.0, 0.08)])

# 4. "Resta fino alla fine, perché questo trucco funziona anche nella tua attività."
add('d04', 'resta', 'guarda', f'''      {small('d-a', 'resta fino', 420, 90, GREY)}
      {hero('d-b', 'alla <span style="color:{CYAN}">fine.</span>', 520, 200)}
      {progress('d', 860, PINK, dark=True)}
      {hero('d-c', 'anche per te', 1100, 120, GOLD)}''', '''    blurIn(tl, "#d-b", 0.05, 0.24);
''' + progress_js('d', 0.15, 2.6) + '''    tl.fromTo("#d-c", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.26, ease: "back.out(2)" }, «attivita» - 0.5);''', ground='dark',
    fx=[('swoosh', 'resta', 0.15, 0.22), ('ding', 'attivita', -0.5, 0.2)])

# ================================================================ THE RITUAL
# 5. "Guarda cosa succede quando la ordini. Le luci si abbassano." (the photoreal bottle turns in 3D, then the lights go out)
add('d05', 'guarda', 'accendono', f'''      {small('e-a', 'quando la ordini', 300, 80, GREY)}
      {bottle('e-bt', 420, 480, 240)}
      <div id="e-dim" data-layout-allow-overlap style="position:absolute;inset:0;background:#000;opacity:0"></div>
      {hero('e-l', 'luci giù', 760, 220, W)}''', '''    tl.fromTo("#e-bt", { rotationY: -70, y: 300, transformPerspective: 1400 }, { rotationY: 20, y: 0, duration: 1.4, ease: "power3.out" }, 0.0);
    tl.fromTo("#e-a", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.22 }, 0.05);
    tl.to("#e-dim", { opacity: 0.92, duration: 0.12 }, «luci» - 0.05);
    tl.fromTo("#e-l", { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.2, ease: "expo.out" }, «luci» + 0.05);''', ground='dark',
    fx=[('whoosh-cinematic', 'guarda', 0.0, 0.16), ('light', 'luci', -0.05, 0.22), ('thud', 'luci', 0.05, 0.2)])

# 6. "Si accendono le fontanelle. E la bottiglia arriva in parata." (real footage, sparklers)
add('d06', 'accendono', 'davanti', f'''      {clip('f-v', 'parade.mp4', T['davanti'] - T['accendono'], 1.2, 0.12)}
      {hero('f-t', 'in parata', 1500, 170, W, 'text-shadow:0 10px 50px rgba(0,0,0,0.8)')}
      {small('f-s', 'fontanelle accese', 300, 74, GOLD, 'text-shadow:0 6px 30px rgba(0,0,0,0.8)')}''', '''    tl.fromTo("#f-v-w", { scale: 1.3 }, { scale: 1.0, duration: DUR, ease: "power2.out" }, 0);
    tl.fromTo("#f-s", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.22 }, 0.15);
    tl.fromTo("#f-t", { opacity: 0, scale: 1.8, filter: "blur(16px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.26, ease: "expo.out" }, «arriva» - 0.3);''', ground='dark',
    fx=[('spark', 'accendono', 0.0, 0.26), ('cork', 'fontanelle', 0.2, 0.18), ('cheer', 'arriva', 0.0, 0.14)])

# 7. "...davanti a tutti. Tutta la sala si gira." (the crowd turns, phones up)
add('d07', 'davanti', 'non', f'''      {clip('g-v', 'crowd.mp4', T['non'] - T['davanti'], 0.6, 0.15)}
      {hero('g-t', 'tutti<br>guardano', 300, 200, W, 'text-shadow:0 10px 50px rgba(0,0,0,0.8)')}''', '''    tl.fromTo("#g-v-w", { scale: 1.0, rotation: -2 }, { scale: 1.18, rotation: 1, duration: DUR, ease: "sine.inOut" }, 0);
    tl.fromTo("#g-t", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(1.6)" }, «sala» - 0.5);''', ground='dark',
    fx=[('cheer', 'davanti', 0.1, 0.16), ('whoosh-short', 'sala', -0.5, 0.2)])

# 8. "Non stai pagando la vodka. Stai pagando quei 10 secondi in cui tutti guardano te."
add('d08', 'non', 'nel', f'''      {bottle('h-bt', 460, 380, 160)}
      <svg viewBox="0 0 400 400" width="560" height="560" style="position:absolute;left:260px;top:420px" data-layout-allow-overlap><path id="h-x" d="M40 40 L360 360 M360 40 L40 360" fill="none" stroke="{RED}" stroke-width="34" stroke-linecap="round"/></svg>
      {hero('h-a', 'non la vodka', 1100, 120, GREY)}
      {hero('h-n', '<span id="h-v">0</span>s', 420, 380, GOLD, 'opacity:0')}
      {hero('h-t', 'tutti guardano <span style="color:{PINK}">te</span>', 1000, 110, W, 'opacity:0')}''', '''    tl.fromTo("#h-bt", { rotationY: 40, scale: 0.6, transformPerspective: 1400 }, { rotationY: -10, scale: 1, duration: 0.5, ease: "back.out(1.4)" }, 0.0);
    draw(tl, "#h-x", «vodka» - 0.3, 0.22);
    tl.fromTo("#h-a", { opacity: 0 }, { opacity: 1, duration: 0.2 }, «vodka» - 0.3);
    tl.to("#h-bt, #h-x, #h-a", { opacity: 0, scale: 0.7, duration: 0.25, ease: "power2.in" }, «dieci» - 0.6);
    tl.fromTo("#h-n", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, «dieci» - 0.4);
    count(tl, "#h-v", 0, 10, «dieci» - 0.4, 1.2, function (v) { return String(Math.round(v)); }, "none");
    tl.fromTo("#h-t", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.26, ease: "back.out(2)" }, «guardano» - 0.3);''', ground='dark',
    fx=[('glitch', 'vodka', -0.3, 0.2), ('tick', 'dieci', -0.4, 0.14), ('tick', 'dieci', -0.1, 0.14), ('tick', 'dieci', 0.2, 0.14), ('tick', 'dieci', 0.5, 0.14), ('ding', 'guardano', -0.2, 0.2)])

# ================================================================ VEBLEN
# 9. "Nel 1899 un economista americano, Thorstein Veblen, lo chiamava consumo vistoso."
add('d09', 'nel', 'certe', f'''      {hero('i-y', '1899', 300, 300, GOLD)}
      <div class="card" id="i-c" style="left:110px;top:700px;width:860px;height:300px;border-radius:50px;background:#1c1c1e" data-layout-allow-overlap>
        <div style="position:absolute;left:50px;top:60px;width:180px;height:180px;border-radius:50%;background:#2c2c2e;font:800 70px/180px {SF};color:#fff;text-align:center">TV</div>
        <div style="position:absolute;left:270px;top:70px;font:800 72px/1.05 {SF};color:#fff">Thorstein Veblen</div>
        <div style="position:absolute;left:272px;top:170px;font:600 44px/1 {SF};color:{GREY}">economista · Stati Uniti</div>
      </div>
      <div id="i-s" data-layout-allow-overlap style="position:absolute;left:90px;top:1120px;width:900px;padding:40px 0;border:14px solid {PINK};border-radius:30px;text-align:center;font:800 110px/1 {SF};color:{PINK};transform:rotate(-6deg);opacity:0;box-shadow:0 0 60px rgba(255,42,109,0.5)">CONSUMO<br>VISTOSO</div>''', '''    tl.fromTo("#i-y", { scale: 2.2, opacity: 0, rotationX: 80, transformPerspective: 1200 }, { scale: 1, opacity: 1, rotationX: 0, duration: 0.35, ease: "back.out(1.6)" }, 0.0);
    tl.fromTo("#i-c", { y: 1200, rotationY: 30, transformPerspective: 1400 }, { y: 0, rotationY: 0, duration: 0.45, ease: "back.out(1.2)" }, «economista» - 0.3);
    stamp(tl, "#i-s", «consumo» - 0.1, -6);''', ground='dark', mq='1899',
    fx=[('hit', 'nel', 0.1, 0.12), ('swipe', 'economista', -0.3, 0.22), ('stamp', 'consumo', -0.1, 0.45)])

# 10. "Certe cose le compriamo proprio perché costano tanto, e gli altri lo vedono." (the crowd filming)
add('d10', 'certe', 'espesso', f'''      {clip('j-v', 'crowd.mp4', T['espesso'] - T['certe'], 1.0, 0.45)}
      {hero('j-a', 'costa tanto', 330, 170, GOLD)}
      {hero('j-b', 'e gli altri<br><span style="color:{CYAN}">lo vedono</span>', 1150, 150, W)}''', '''    tl.fromTo("#j-v-w", { scale: 1.2 }, { scale: 1.0, duration: DUR, ease: "sine.out" }, 0);
    tl.fromTo("#j-a", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.24, ease: "back.out(2)" }, «costano» - 0.45);
    tl.fromTo("#j-b", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(1.6)" }, «altri» - 0.25);''', ground='dark',
    fx=[('register', 'costano', -0.3, 0.2), ('whoosh-short', 'altri', -0.25, 0.2), ('cheer', 'altri', 0.2, 0.1)])

# 11. "E spesso, appena parte la prima parata, il tavolo accanto ne ordina un'altra." (two bottles, the second one lights up, +1)
add('d11', 'espesso', 'tu', f'''      {hero('k-t', 'il tavolo accanto', 300, 110)}
      {bottle('k-b1', 170, 640, 170)}{spark_at('k-s1', 170, 640, 0.85, 1.2)}
      {bottle('k-b2', 640, 700, 220, 'dom')}{spark_at('k-s2', 640, 700, 0.9, 1.2, 10)}
      {hero('k-p', '+1', 1450, 260, PINK, '', True)}''', sparkler_js('k-s1', 0.2, T['tu'] - T['espesso']) + '''    tl.fromTo("#k-b1", { y: 1000, rotationY: -40, transformPerspective: 1400 }, { y: 0, rotationY: 0, duration: 0.45, ease: "back.out(1.4)" }, 0.0);
    tl.fromTo("#k-t", { opacity: 0 }, { opacity: 1, duration: 0.2 }, «tavolo» - 0.4);
    tl.fromTo("#k-b2", { y: 1000, rotationY: 40, transformPerspective: 1400 }, { y: 0, rotationY: 0, duration: 0.45, ease: "back.out(1.4)" }, «ordina» - 0.55);
''' + sparkler_js('k-s2', T['ordina'] - T['espesso'], T['tu'] - T['espesso']) + '''    tl.fromTo("#k-p", { scale: 2.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.26, ease: "back.out(2.4)" }, «ordina» + 0.1);''', ground='dark',
    fx=[('spark', 'espesso', 0.2, 0.2), ('whoosh-short', 'ordina', -0.55, 0.2), ('spark', 'ordina', 0.0, 0.24), ('cork', 'ordina', 0.05, 0.2), ('thud', 'ordina', 0.15, 0.24)])

# ================================================================ QUESTION + LESSON
# 12. "Tu l'hai mai presa una bottiglia in discoteca? Scrivi SÌ, o NO."
add('d12', 'tu', 'lezione', f'''      {hero('l-a', 'l’hai mai presa?', 320, 120)}
      <div class="bt" id="l-y" style="left:110px;top:600px;width:860px;height:260px;background:{GRN};color:#fff" data-layout-allow-overlap>SÌ</div>
      <div class="bt" id="l-n" style="left:110px;top:920px;width:860px;height:260px;background:{RED};color:#fff" data-layout-allow-overlap>NO</div>
      {small('l-b', 'scrivilo nei commenti', 1260, 64, GREY)}''', '''    tl.fromTo("#l-y", { x: -1100, rotationY: -40, transformPerspective: 1400 }, { x: 0, rotationY: 0, duration: 0.32, ease: "back.out(1.5)" }, «si» - 0.3);
    tl.fromTo("#l-n", { x: 1100, rotationY: 40, transformPerspective: 1400 }, { x: 0, rotationY: 0, duration: 0.32, ease: "back.out(1.5)" }, «no» - 0.25);
    tl.fromTo("#l-b", { opacity: 0 }, { opacity: 1, duration: 0.2 }, «no» + 0.1);''', ground='dark',
    fx=[('whoosh-short', 'si', -0.3, 0.22), ('pop', 'si', 0.0, 0.22), ('whoosh-short', 'no', -0.25, 0.22), ('pop', 'no', 0.05, 0.22)])

# 13. "La lezione: non vendere solo il prodotto."
add('d13', 'lezione', 'vendi', f'''      <div class="eyebrow" id="m-e" style="top:330px;opacity:1;color:{PINK};font-size:44px;letter-spacing:0.2em;font-weight:800">LA LEZIONE</div>
      {hero('m-a', 'non vendere', 440, 160)}
      {hero('m-b', 'solo il prodotto', 620, 110, GREY)}
      {bottle('m-bt', 440, 840, 200, 'dom')}''', '''    tl.fromTo("#m-a", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.22, ease: "back.out(2)" }, 0.3);
    tl.fromTo("#m-b", { opacity: 0 }, { opacity: 1, duration: 0.2 }, «prodotto» - 0.5);
    tl.fromTo("#m-bt", { y: 900, rotationY: 50, transformPerspective: 1400 }, { y: 0, rotationY: -15, duration: 0.5, ease: "back.out(1.3)" }, 0.5);
    tl.to("#m-bt", { opacity: 0.25, filter: "grayscale(1)", duration: 0.3 }, «prodotto» + 0.05);''', ground='dark',
    fx=[('key-press', 'lezione', 0.0, 0.16), ('swoosh', 'lezione', 0.5, 0.2), ('glitch', 'prodotto', 0.05, 0.16)])

# 14. "Vendi il momento in cui il cliente si sente importante." (back to the footage, the peak of the parade)
add('d14', 'vendi', 'cta', f'''      {clip('n-v', 'parade.mp4', T['cta'] - T['vendi'], 2.1, 0.3)}
      {hero('n-a', 'vendi<br><span style="color:{GOLD}">il momento</span>', 330, 190, W, 'text-shadow:0 10px 50px rgba(0,0,0,0.8)')}
      {small('n-b', 'in cui si sente importante', 1650, 66, W, 'text-shadow:0 6px 30px rgba(0,0,0,0.8)')}''', '''    tl.fromTo("#n-v-w", { scale: 1.35 }, { scale: 1.05, duration: DUR, ease: "power2.out" }, 0);
    tl.fromTo("#n-a", { opacity: 0, scale: 2 }, { opacity: 1, scale: 1, duration: 0.2, ease: "power4.in" }, 0.0);
    tl.fromTo("#n-b", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.24 }, «importante» - 0.6);''', ground='dark',
    fx=[('thud', 'vendi', 0.0, 0.3), ('spark', 'vendi', 0.15, 0.2), ('cheer', 'importante', -0.3, 0.14)])

# ================================================================ KEYWORD + LOOP
# 15. "Scrivi BOTTIGLIA nei commenti" (comment bar + dark keyboard)
add('d15', 'cta', 'mando', f'''      {small('o-a', 'scrivi nei commenti', 330, 66, GREY)}
      {hero('o-w', 'BOTTIGLIA', 420, 170, PINK, '', True)}
      {commentbar('o', 'BOTTIGLIA', 780, dark=True)}
      {keyboard('o', 1230, dark=True)}''', '''    tl.fromTo("#o-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);
    tl.fromTo("#o-bar", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.26, ease: "expo.out" }, 0.0);
    tl.fromTo("#o-w", { scale: 1.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.26, ease: "back.out(2)" }, «bottigliaK» - 0.2);
''' + commentbar_js('o', '«bottigliaK» - 0.2', 0.06) + keys_js('o', 'BOTTIGLIA', '«bottigliaK» - 0.2', 0.06) + '''    tl.fromTo("#o-pub", { scale: 1 }, { scale: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, «bottigliaK» + 0.45);''', KBCSS, ground='dark',
    fx=[('swipe', 'cta', -0.15, 0.24), ('typing', 'bottigliaK', -0.2, 0.22), ('click', 'bottigliaK', 0.45, 0.4)])

# 16. "...e ti mando come creare il tuo momento fontanella nella tua attività." (the DM, the bottle with a sparkler)
add('d16', 'mando', 'epensa', f'''      {small('p-a', 'ti arriva in DM', 330, 66, GREY)}
      {dmcard('p', 470, 'Il tuo momento fontanella', 'come crearlo nella tua attività', dark=True, icon=PINK)}
      {bottle('p-bt', 460, 1000, 160, 'dom')}{spark_at('p-s', 460, 1000, 0.65, 1.0, 10)}''', sparkler_js('p-s', T['fontanella'] - T['mando'] - 0.2, T['epensa'] - T['mando']) + '''    tl.fromTo("#p-dm", { y: -900, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: "back.out(1.4)" }, 0.0);
    tl.fromTo("#p-doc", { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.4)" }, 0.45);
    tl.fromTo("#p-bt", { y: 900, rotationY: -40, transformPerspective: 1400 }, { y: 0, rotationY: 0, duration: 0.45, ease: "back.out(1.4)" }, 0.6);''', ground='dark',
    fx=[('notif', 'mando', 0.0, 0.26), ('pop', 'mando', 0.45, 0.2), ('spark', 'fontanella', -0.2, 0.24)])

# 17. loop: "E pensa che questa discoteca..." -> the opening picks the parade clip up exactly where this scene leaves it
add('d17', 'epensa', 'END', f'''      {clip('z-v', 'parade.mp4', D16, 0.0, 0.18)}
      {hero('z-n', '150€', 300, 330, PINK, '', True)}''', '''    tl.fromTo("#z-v-w", { scale: 1.45 }, { scale: 1.25, duration: DUR, ease: "none" }, 0);
    tl.fromTo("#z-n", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1.12, duration: DUR - 0.05, ease: "power2.in" }, 0);''', ground='dark', cam=False,
    fx=[('riser', 'epensa', -0.3, 0.2), ('spark', 'epensa', 0.2, 0.14)])
