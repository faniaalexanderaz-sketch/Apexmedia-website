# apex-discoteca: "Questa discoteca vende una bottiglia a 500 euro. Al supermercato costa 30. Eppure è la cosa che vende di più in tutta la serata."
# Triple hook (context -> curiosity -> reversal), the bottle parade, Veblen's conspicuous consumption, a SÌ/NO question, the lesson,
# keyword BOTTIGLIA and a loop line. Facts: Thorstein Veblen, "The Theory of the Leisure Class" (1899), coined conspicuous consumption.
# 500 / 30 euro is an example of club vs shop price. Flat neon motion graphics; the first second is beams, sparks, bass drop.
import sys
sys.path.insert(0, '.'); sys.path.insert(0, '../../apex-kit')
from kit import *
from ui import *
from times import T
from club import spark_at, beams, beams_js, bottle, sparkler, sparkler_js, dancer, crowd_js, waitress, NIGHT, PINK, CYAN, GOLD, VIOLET, WHITE, INK
BED = 0.06; ROOT = NIGHT
CREAM = '#f7f0e6'; RED = '#e63946'; GRN = '#2a9d55'; GREY = '#a59fc0'
THEME = f'''
    .st.nt {{ background: radial-gradient(120% 80% at 50% 30%, #2a0a4a 0%, {NIGHT} 60%, #05010f 100%); color: #fff; }}
    .nt .bgfx i:nth-child(1) {{ background: radial-gradient(closest-side, rgba(255,42,109,0.30), rgba(255,42,109,0)); }}
    .nt .bgfx i:nth-child(2) {{ background: radial-gradient(closest-side, rgba(5,217,232,0.25), rgba(5,217,232,0)); }}
    .nt .mq {{ -webkit-text-stroke: 4px rgba(255,255,255,0.08); }}
    .st.cr {{ background: {CREAM}; color: {INK}; }}
    .cr .bgfx i:nth-child(1) {{ background: radial-gradient(closest-side, rgba(255,42,109,0.14), rgba(255,42,109,0)); }}
    .cr .bgfx i:nth-child(2) {{ background: radial-gradient(closest-side, rgba(5,217,232,0.16), rgba(5,217,232,0)); }}
    .neon {{ text-shadow: 0 0 18px currentColor, 0 0 50px currentColor; }}
    .tag {{ position: absolute; padding: 30px 52px 30px 90px; border-radius: 26px 90px 90px 26px; background: {GOLD}; color: {INK}; font: 700 120px/1 "SF Pro Display"; letter-spacing: -0.04em; border: 10px solid {INK}; box-shadow: 14px 14px 0 {INK}; white-space: nowrap; }}
    .tag::before {{ content: ""; position: absolute; left: 30px; top: 50%; width: 30px; height: 30px; margin-top: -15px; border-radius: 50%; background: {CREAM}; border: 7px solid {INK}; box-sizing: border-box; }}
    .dn {{ position: absolute; width: 160px; height: 260px; }}
    .cd {{ position: absolute; border-radius: 40px; background: #1a0b33; border: 6px solid {CYAN}; box-shadow: 0 0 40px rgba(5,217,232,0.45); box-sizing: border-box; }}
    .bt {{ position: absolute; border-radius: 60px; border: 10px solid {INK}; box-shadow: 12px 12px 0 {INK}; font: 800 150px/240px "SF Pro Display"; text-align: center; box-sizing: border-box; }}
    .floor {{ position: absolute; left: -100px; right: -100px; top: 1560px; height: 500px; background: repeating-linear-gradient(90deg, rgba(255,42,109,0.25) 0 180px, rgba(5,217,232,0.22) 180px 360px, rgba(123,44,191,0.25) 360px 540px); transform: perspective(700px) rotateX(55deg); transform-origin: 50% 0; }}
'''
R = Reel(T, THEME, grounds={'night': (' nt', NIGHT), 'cream': (' cr', CREAM)})
add = R.add
def Hd(i, html, top, size, color='#fff', extra=''):
    return big(i, html, top, size, color, extra)
def crowd(p, n=6, y=1350, s=1.0):
    xs = [-20, 150, 330, 590, 770, 940, 60, 860]
    return ''.join(dancer(f'{p}-d{k}', xs[k], y + (k % 2) * 30 + (80 if k >= 6 else 0), k, s) for k in range(n))

# ================================================================ TRIPLE HOOK
def hookset(p):
    return (beams(p) + '<div class="floor"></div>' + crowd(p, 6, 1380, 1.0)
            + bottle(f'{p}-bt', 440, 760, 0.9) + spark_at(f'{p}-s1', 440, 760, 0.9, 1.3, -40) + spark_at(f'{p}-s2', 440, 760, 0.9, 1.3, 40)
            + f'<div id="{p}-n" class="neon" data-layout-allow-overlap style="position:absolute;left:0;right:0;top:280px;text-align:center;font:800 260px/1 {SF};letter-spacing:-0.05em;color:{PINK}">500 €</div>')
def hookjs(p, t1, t0=0.0):
    return (beams_js(p, t0, t1) + sparkler_js(f'{p}-s1', t0, t1) + sparkler_js(f'{p}-s2', t0 + 0.05, t1)
            + crowd_js([f'{p}-d{k}' for k in range(6)], t0, t1)
            + f'    tl.fromTo("#{p}-bt", {{ rotation: -4 }}, {{ rotation: 4, duration: 0.23, yoyo: true, repeat: {int(t1 / 0.23)}, ease: "sine.inOut", transformOrigin: "50% 100%" }}, {t0});\n')
# 1. CONTEXT: "Questa discoteca vende una bottiglia a 500 euro." (bass drop on frame one: beams sweep, sparklers fire, the crowd jumps)
add('d01', 'start', 'supermercato', f'''      <div id="a-w" data-layout-allow-overlap style="position:absolute;inset:0;transform-origin:50% 45%">{hookset('a')}</div>''', hookjs('a', T['supermercato']) + '''    tl.fromTo("#a-w", { scale: 1.35, rotation: 4 }, { scale: 1, rotation: 0, duration: 0.6, ease: "expo.out" }, 0);
    tl.fromTo("#a-n", { scale: 1 }, { scale: 1.12, duration: 0.11, yoyo: true, repeat: 3, ease: "power2.out" }, 0.0);
    punch(tl, "#a-n", «cinquecento», 1.18);
    shake(tl, "#a-w", «cinquecento» + 0.05, 16);''', ground='night', cam=False,
    fx=[('drop', 'start', 0.0, 0.34), ('light', 'start', 0.0, 0.18), ('spark', 'start', 0.05, 0.14), ('cheer', 'start', 0.25, 0.08), ('cork', 'start', 0.5, 0.16),
        ('register', 'cinquecento', 0.0, 0.14), ('hit', 'cinquecento', 0.0, 0.12)])

# 2. CURIOSITY: "Al supermercato costa 30." (hard cut to a bright shelf, the same bottle, a 30 euro tag)
add('d02', 'supermercato', 'eppure', f'''      <div data-layout-allow-overlap style="position:absolute;left:60px;right:60px;top:1240px;height:40px;border-radius:12px;background:#c9c2b4;border:8px solid {INK}"></div>
      {bottle('b-bt', 440, 740, 0.9)}{bottle('b-x1', 130, 820, 0.75)}{bottle('b-x2', 780, 820, 0.75)}
      <div class="tag" id="b-t" style="left:330px;top:1340px">30 €</div>
      {small('b-a', 'al supermercato', 330, 80, '#7a746b')}''', '''    tl.fromTo("#b-bt, #b-x1, #b-x2", { y: -60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.2, stagger: 0.05 }, 0.0);
    tl.fromTo("#b-t", { y: -1500, rotation: -25 }, { y: 0, rotation: -6, duration: 0.42, ease: "back.out(1.4)" }, «trenta» - 0.4);''', ground='cream',
    fx=[('glitch', 'supermercato', 0.0, 0.2), ('ding', 'trenta', 0.0, 0.22)])

# 3. REVERSAL: "Eppure è la cosa che vende di più in tutta la serata." (the night's sales race, the bottle wins)
ITEMS = [('birra', 0.35, CYAN), ('cocktail', 0.55, VIOLET), ('shot', 0.45, GOLD), ('bottiglia', 1.0, PINK)]
add('d03', 'eppure', 'resta', f'''      {small('c-e', 'eppure', 300, 76, GREY)}
      {''.join(f'<div data-layout-allow-overlap style="position:absolute;left:90px;top:{520 + k * 230}px;font:800 54px/1 {SF};color:#fff">{n}</div><div id="c-b{k}" data-layout-allow-overlap style="position:absolute;left:90px;top:{590 + k * 230}px;width:{900 * w:.0f}px;height:90px;border-radius:45px;background:{c};box-shadow:0 0 30px {c};transform-origin:0 50%"></div>' for k, (n, w, c) in enumerate(ITEMS))}
      {Hd('c-t', 'vende <span class="neon" style="color:{PINK}">di più</span>', 1480, 130)}''', '''    tl.fromTo("#c-b0, #c-b1, #c-b2", { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power3.out", stagger: 0.12 }, 0.15);
    tl.fromTo("#c-b3", { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "back.out(1.4)" }, «piu» - 0.7);
    tl.fromTo("#c-t", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.24, ease: "back.out(2)" }, «piu» - 0.2);''', ground='night',
    fx=[('swoosh', 'eppure', 0.0, 0.24), ('pop', 'eppure', 0.15, 0.14), ('pop', 'eppure', 0.27, 0.14), ('pop', 'eppure', 0.39, 0.14), ('riser', 'piu', -0.9, 0.12), ('cheer', 'piu', 0.0, 0.1)])

# 4. "Resta fino alla fine, perché questo trucco funziona anche nella tua attività."
JOBS = ['discoteca', 'ristorante', 'bar', 'negozio', 'palestra', 'la tua']
add('d04', 'resta', 'guarda', f'''      {small('d-a', 'resta fino', 400, 80, GREY)}
      {Hd('d-b', 'alla <span class="neon" style="color:{CYAN}">fine.</span>', 490, 170)}
      {progress('d', 810, PINK, dark=True)}
      {''.join(f'<div class="chip" id="d-c{k}" style="left:{[110, 580, 140, 600, 160, 560][k]}px;top:{1000 + (k // 2) * 140}px;background:{GOLD if k == 5 else "#1a0b33"};color:{INK if k == 5 else "#fff"};border:5px solid {[PINK, CYAN, VIOLET, PINK, CYAN, GOLD][k]}">{j}</div>' for k, j in enumerate(JOBS))}''', '''    blurIn(tl, "#d-b", 0.05, 0.24);
''' + progress_js('d', 0.15, 2.5) + '''    tl.fromTo("#d-c0, #d-c1, #d-c2, #d-c3, #d-c4", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.22, ease: "back.out(2.4)", stagger: 0.13 }, 1.2);
    tl.fromTo("#d-c5", { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1.2, duration: 0.28, ease: "back.out(3)" }, «attivita» - 0.3);''', ground='night',
    fx=[('swoosh', 'resta', 0.15, 0.22), ('pop', 'resta', 1.2, 0.14), ('pop', 'resta', 1.33, 0.14), ('pop', 'resta', 1.46, 0.14), ('pop', 'resta', 1.59, 0.14), ('pop', 'resta', 1.72, 0.14), ('ding', 'attivita', -0.3, 0.2)])

# 5. "Guarda cosa succede quando la ordini. Le luci si abbassano. Si accendono le fontanelle. E la bottiglia arriva in parata." (the ritual)
add('d05', 'guarda', 'davanti', f'''      {beams('e')}<div class="floor"></div>
      {crowd('e', 6, 1380, 1.0)}
      <div id="e-dim" data-layout-allow-overlap style="position:absolute;inset:0;background:#000;opacity:0"></div>
      <div id="e-par" data-layout-allow-overlap style="position:absolute;left:0;top:0;width:1080px;height:1920px">
        {waitress('e', 380, 1000, 1.0)}{bottle('e-bt', 400, 640, 0.75)}{spark_at('e-s1', 400, 640, 0.75, 1.1, -30)}{spark_at('e-s2', 400, 640, 0.75, 1.1, 30)}
      </div>
      {small('e-a', 'guarda cosa succede', 290, 70, GREY)}''', beams_js('e', 0.0, T['davanti'] - T['guarda']) + crowd_js([f'e-d{k}' for k in range(6)], 0.0, T['davanti'] - T['guarda']) + '''    tl.fromTo("#e-a", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.22 }, 0.0);
    tl.to("#e-dim", { opacity: 0.6, duration: 0.25 }, «luci» - 0.1);
    tl.to("#e-l0, #e-l1, #e-l2, #e-l3", { opacity: 0.05, duration: 0.25 }, «luci» - 0.1);
    tl.fromTo("#e-par", { x: -1100 }, { x: 0, duration: 0.7, ease: "power2.out" }, «accendono» - 0.3);
''' + sparkler_js('e-s1', T['accendono'] - T['guarda'], T['davanti'] - T['guarda']) + sparkler_js('e-s2', T['accendono'] - T['guarda'] + 0.06, T['davanti'] - T['guarda']) + '''    tl.fromTo("#e-par", { y: 0 }, { y: -20, duration: 0.25, yoyo: true, repeat: 7, ease: "sine.inOut" }, «bottiglia2» - 0.3);
    tl.to("#e-l0, #e-l1, #e-l2, #e-l3", { opacity: 0.28, duration: 0.2 }, «arriva» + 0.2);''', ground='night',
    fx=[('whoosh-short', 'guarda', 0.0, 0.2), ('light', 'luci', -0.1, 0.2), ('spark', 'accendono', 0.0, 0.32), ('spark', 'fontanelle', 0.4, 0.24), ('cheer', 'arriva', 0.0, 0.22)])

# 6. "...davanti a tutti. Tutta la sala si gira." (every head turns to the bottle)
add('d06', 'davanti', 'non', f'''      {''.join(dancer(f'f-d{k}', [60, 300, 560, 800, 160, 680][k], [500, 450, 470, 520, 980, 980][k], k, 1.25) for k in range(6))}
      {bottle('f-bt', 450, 1250, 0.7)}{spark_at('f-s', 450, 1250, 0.7, 1.1)}
      {Hd('f-t', 'tutti <span class="neon" style="color:{CYAN}">guardano</span>', 260, 110)}''', sparkler_js('f-s', 0.0, T['non'] - T['davanti']) + '''    tl.fromTo("#f-t", { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.24, ease: "back.out(2)" }, 0.05);
    tl.fromTo("''' + ', '.join(f'#f-d{k} .hd' for k in range(6)) + '''", { rotation: function (i) { return i % 2 ? -25 : 25; } }, { rotation: function (i) { return i % 2 ? 12 : -12; }, duration: 0.35, ease: "back.out(2)", stagger: 0.06, svgOrigin: "80 110" }, «sala» - 0.4);
    tl.fromTo("''' + ', '.join(f'#f-d{k} .ey' for k in range(6)) + '''", { scale: 1 }, { scale: 1.8, duration: 0.15, ease: "back.out(3)", stagger: 0.03, transformOrigin: "50% 50%" }, «gira» - 0.1);''', ground='night',
    fx=[('spark', 'davanti', 0.0, 0.18), ('swipe', 'sala', -0.4, 0.2), ('pop', 'gira', -0.1, 0.16)])

# 7. "Non stai pagando la vodka. Stai pagando quei 10 secondi in cui tutti guardano te." (the bottle crossed, a stopwatch, a spotlight on you)
add('d07', 'non', 'nel', f'''      {bottle('g-bt', 450, 380, 0.6)}
      <svg viewBox="0 0 300 300" width="300" height="300" style="position:absolute;left:390px;top:400px" data-layout-allow-overlap><path id="g-x" d="M40 40 L260 260 M260 40 L40 260" fill="none" stroke="{RED}" stroke-width="28" stroke-linecap="round"/></svg>
      {Hd('g-a', 'non la vodka', 760, 100, GREY)}
      <div id="g-spot" data-layout-allow-overlap style="position:absolute;left:190px;top:900px;width:700px;height:900px;background:radial-gradient(ellipse at 50% 80%, rgba(255,255,255,0.55), rgba(255,255,255,0) 70%);clip-path:polygon(40% 0,60% 0,100% 100%,0 100%);opacity:0"></div>
      {dancer('g-you', 460, 1360, 2, 1.3, GOLD)}
      {Hd('g-n', '<span id="g-v">0</span> secondi', 950, 130, GOLD)}
      {Hd('g-t', 'tutti guardano <span class="neon" style="color:{PINK}">te</span>', 1720, 90)}''', '''    tl.fromTo("#g-bt", { scale: 0, rotation: -20 }, { scale: 1, rotation: 0, duration: 0.3, ease: "back.out(2)" }, 0.0);
    draw(tl, "#g-x", «vodka» - 0.3, 0.25);
    tl.fromTo("#g-a", { opacity: 0 }, { opacity: 1, duration: 0.2 }, «vodka» - 0.3);
    tl.to("#g-bt, #g-x, #g-a", { y: -300, opacity: 0, duration: 0.3, ease: "power2.in" }, «dieci» - 0.6);
    tl.fromTo("#g-n", { opacity: 0, y: -330 }, { opacity: 1, y: -330, duration: 0.15 }, «dieci» - 0.4);
    count(tl, "#g-v", 0, 10, «dieci» - 0.4, 1.2, function (v) { return String(Math.round(v)); }, "none");
    tl.fromTo("#g-spot", { opacity: 0 }, { opacity: 1, duration: 0.3 }, «guardano» - 0.5);
    tl.fromTo("#g-you", { scale: 0 }, { scale: 1.3, duration: 0.3, ease: "back.out(2)" }, «guardano» - 0.5);
    tl.fromTo("#g-t", { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.24, ease: "back.out(2)" }, «guardano» - 0.2);''', ground='night',
    fx=[('glitch', 'vodka', -0.3, 0.2), ('tick', 'dieci', -0.4, 0.14), ('tick', 'dieci', -0.1, 0.14), ('tick', 'dieci', 0.2, 0.14), ('tick', 'dieci', 0.5, 0.14), ('light', 'guardano', -0.5, 0.3), ('cheer', 'guardano', 0.1, 0.16)])

# 8. "Nel 1899 un economista americano, Thorstein Veblen, lo chiamava consumo vistoso." (the date, the card, the stamp)
add('d08', 'nel', 'certe', f'''      {Hd('h-y', '1899', 300, 240, GOLD)}
      <div class="cd" id="h-c" style="left:110px;top:620px;width:860px;height:420px" data-layout-allow-overlap>
        <div style="position:absolute;left:50px;top:60px;width:180px;height:180px;border-radius:50%;background:{VIOLET};border:6px solid {CYAN};box-sizing:border-box;font:800 70px/168px {SF};color:#fff;text-align:center">TV</div>
        <div style="position:absolute;left:270px;top:80px;font:800 68px/1.05 {SF};color:#fff">Thorstein<br>Veblen</div>
        <div style="position:absolute;left:52px;top:300px;font:600 44px/1 {SF};color:{GREY}">economista · Stati Uniti</div>
      </div>
      <div id="h-s" data-layout-allow-overlap style="position:absolute;left:150px;top:1140px;width:780px;padding:36px 0;border:12px solid {PINK};border-radius:26px;text-align:center;font:800 92px/1 {SF};color:{PINK};transform:rotate(-6deg);opacity:0;box-shadow:0 0 40px rgba(255,42,109,0.5)">CONSUMO VISTOSO</div>''', '''    tl.fromTo("#h-y", { scale: 2.2, opacity: 0, rotation: -10 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.3, ease: "back.out(2)" }, 0.0);
    tl.fromTo("#h-c", { y: 1200, rotation: 6 }, { y: 0, rotation: 0, duration: 0.42, ease: "back.out(1.3)" }, «economista» - 0.3);
    stamp(tl, "#h-s", «consumo» - 0.1, -6);''', ground='night', mq='1899',
    fx=[('hit', 'nel', 0.1, 0.12), ('swipe', 'economista', -0.3, 0.22), ('stamp', 'consumo', -0.1, 0.45)])

# 9. "Certe cose le compriamo proprio perché costano tanto, e gli altri lo vedono." (price up, eyes everywhere)
EYE = f'<svg viewBox="0 0 200 120" width="200" height="120"><path d="M10 60 Q100 -20 190 60 Q100 140 10 60 Z" fill="#fff" stroke="{INK}" stroke-width="8"/><circle cx="100" cy="60" r="30" fill="{VIOLET}" stroke="{INK}" stroke-width="7"/><circle cx="100" cy="60" r="12" fill="{INK}"/></svg>'
add('d09', 'certe', 'espesso', f'''      {Hd('i-a', 'costa tanto', 330, 140, GOLD)}
      <svg viewBox="0 0 200 260" width="180" height="234" style="position:absolute;left:450px;top:540px" data-layout-allow-overlap><path id="i-ar" d="M100 240 V30 M30 100 L100 30 L170 100" fill="none" stroke="{GOLD}" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/></svg>
      {''.join(f'<div id="i-e{k}" data-layout-allow-overlap style="position:absolute;left:{[80, 440, 800, 230, 640][k]}px;top:{[930, 900, 930, 1130, 1130][k]}px">{EYE}</div>' for k in range(5))}
      {Hd('i-b', 'e gli altri <span class="neon" style="color:{CYAN}">lo vedono</span>', 1400, 100)}''', '''    tl.fromTo("#i-a", { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.24, ease: "back.out(2)" }, «costano» - 0.5);
    draw(tl, "#i-ar", «costano» - 0.2, 0.35);
    tl.fromTo("#i-e0, #i-e1, #i-e2, #i-e3, #i-e4", { scaleY: 0 }, { scaleY: 1, duration: 0.18, ease: "back.out(3)", stagger: 0.07 }, «altri» - 0.3);
    tl.fromTo("#i-e0 circle, #i-e1 circle, #i-e2 circle, #i-e3 circle, #i-e4 circle", { x: -20 }, { x: 20, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, «altri» + 0.1);
    tl.fromTo("#i-b", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.24 }, «altri» - 0.1);''', ground='night',
    fx=[('register', 'costano', -0.2, 0.22), ('pop', 'altri', -0.3, 0.14), ('pop', 'altri', -0.23, 0.14), ('pop', 'altri', -0.16, 0.14), ('pop', 'altri', -0.09, 0.14), ('pop', 'altri', -0.02, 0.14)])

# 10. "E spesso, appena parte la prima parata, il tavolo accanto ne ordina un'altra." (table 1 fires, then table 2 answers)
add('d10', 'espesso', 'tu', f'''      {Hd('j-t', 'il tavolo accanto…', 300, 100)}
      <div data-layout-allow-overlap style="position:absolute;left:60px;top:1300px;width:420px;height:40px;border-radius:12px;background:{VIOLET};box-shadow:0 0 30px {VIOLET}"></div>
      <div data-layout-allow-overlap style="position:absolute;left:600px;top:1300px;width:420px;height:40px;border-radius:12px;background:{CYAN};box-shadow:0 0 30px {CYAN}"></div>
      {bottle('j-b1', 190, 880, 0.75)}{spark_at('j-s1', 190, 880, 0.75, 1.1)}
      {bottle('j-b2', 730, 880, 0.75)}{spark_at('j-s2', 730, 880, 0.75, 1.1)}
      <div class="tag" id="j-p" style="left:620px;top:1450px;font-size:110px;background:{PINK};color:#fff">+1</div>''', sparkler_js('j-s1', 0.2, T['tu'] - T['espesso']) + '''    tl.fromTo("#j-b1", { y: 900 }, { y: 0, duration: 0.4, ease: "back.out(1.6)" }, 0.0);
    tl.fromTo("#j-t", { opacity: 0 }, { opacity: 1, duration: 0.2 }, «tavolo» - 0.3);
    tl.fromTo("#j-b2", { y: 900 }, { y: 0, duration: 0.4, ease: "back.out(1.6)" }, «ordina» - 0.5);
''' + sparkler_js('j-s2', T['ordina'] - T['espesso'], T['tu'] - T['espesso']) + '''    stamp(tl, "#j-p", «ordina» + 0.1, -6);''', ground='night',
    fx=[('spark', 'espesso', 0.2, 0.24), ('whoosh-short', 'ordina', -0.5, 0.2), ('spark', 'ordina', 0.0, 0.28), ('cork', 'ordina', 0.1, 0.24), ('cheer', 'ordina', 0.3, 0.16)])

# ================================================================ QUESTION + LESSON
# 11. "Tu l'hai mai presa una bottiglia in discoteca? Scrivi SÌ, o NO."
add('d11', 'tu', 'lezione', f'''      {Hd('k-a', 'tu l’hai mai presa?', 330, 110)}
      <div class="bt" id="k-y" style="left:110px;top:580px;width:860px;height:260px;background:{GRN};color:#fff" data-layout-allow-overlap>SÌ</div>
      <div class="bt" id="k-n" style="left:110px;top:900px;width:860px;height:260px;background:{RED};color:#fff" data-layout-allow-overlap>NO</div>
      {small('k-b', 'scrivilo nei commenti', 1240, 60, GREY)}''', '''    tl.fromTo("#k-y", { x: -1100, rotation: -6 }, { x: 0, rotation: 0, duration: 0.32, ease: "back.out(1.6)" }, «si» - 0.3);
    tl.fromTo("#k-n", { x: 1100, rotation: 6 }, { x: 0, rotation: 0, duration: 0.32, ease: "back.out(1.6)" }, «no» - 0.25);
    tl.fromTo("#k-b", { opacity: 0 }, { opacity: 1, duration: 0.2 }, «no» + 0.1);''', ground='night',
    fx=[('whoosh-short', 'si', -0.3, 0.22), ('pop', 'si', 0.0, 0.24), ('whoosh-short', 'no', -0.25, 0.22), ('pop', 'no', 0.05, 0.24)])

# 12. "La lezione: non vendere solo il prodotto." (a plain box, crossed)
BOX = f'<svg viewBox="0 0 400 320" width="400" height="320"><path d="M40 100 L200 40 L360 100 L200 160 Z" fill="#e2c08d" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/><path d="M40 100 L200 160 V300 L40 240 Z" fill="#c9a46c" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/><path d="M360 100 L200 160 V300 L360 240 Z" fill="#b58f57" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/></svg>'
add('d12', 'lezione', 'vendi', f'''      <div class="eyebrow" id="l-e" style="top:300px;opacity:1;color:{PINK};font-size:42px;letter-spacing:0.2em;font-weight:800">LA LEZIONE</div>
      {Hd('l-a', 'non vendere solo', 380, 110)}
      {Hd('l-b', 'il prodotto', 510, 150, GREY)}
      <div id="l-box" data-layout-allow-overlap style="position:absolute;left:340px;top:820px">{BOX}</div>
      <svg viewBox="0 0 400 400" width="420" height="420" style="position:absolute;left:330px;top:780px" data-layout-allow-overlap><path id="l-x" d="M50 50 L350 350 M350 50 L50 350" fill="none" stroke="{RED}" stroke-width="30" stroke-linecap="round"/></svg>''', '''    tl.fromTo("#l-a", { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.22, ease: "back.out(2)" }, 0.3);
    tl.fromTo("#l-box", { y: 900, rotation: 12 }, { y: 0, rotation: 0, duration: 0.4, ease: "back.out(1.5)" }, 0.5);
    tl.fromTo("#l-b", { opacity: 0 }, { opacity: 1, duration: 0.2 }, «prodotto» - 0.4);
    draw(tl, "#l-x", «prodotto» - 0.05, 0.25);''', ground='night',
    fx=[('key-press', 'lezione', 0.0, 0.16), ('thud', 'lezione', 0.8, 0.22), ('glitch', 'prodotto', 0.0, 0.18)])

# 13. "Vendi il momento in cui il cliente si sente importante." (spotlight, crown, sparks, cheers)
CROWN = f'<svg viewBox="0 0 240 160" width="240" height="160"><path d="M20 140 L30 40 L80 90 L120 20 L160 90 L210 40 L220 140 Z" fill="{GOLD}" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/><circle cx="120" cy="20" r="14" fill="{PINK}" stroke="{INK}" stroke-width="6"/></svg>'
add('d13', 'vendi', 'cta', f'''      {Hd('m-a', 'vendi <span class="neon" style="color:{GOLD}">il momento</span>', 300, 120)}
      <div id="m-spot" data-layout-allow-overlap style="position:absolute;left:190px;top:520px;width:700px;height:1100px;background:radial-gradient(ellipse at 50% 85%, rgba(255,255,255,0.5), rgba(255,255,255,0) 70%);clip-path:polygon(40% 0,60% 0,100% 100%,0 100%)"></div>
      {dancer('m-you', 460, 1180, 3, 1.6, PINK)}
      <div id="m-cr" data-layout-allow-overlap style="position:absolute;left:420px;top:930px">{CROWN}</div>
      {sparkler('m-s1', 120, 1100, 0.8)}{sparkler('m-s2', 700, 1100, 0.8)}
      {small('m-b', 'in cui si sente importante', 1700, 60, '#fff')}''', sparkler_js('m-s1', 0.3, T['cta'] - T['vendi']) + sparkler_js('m-s2', 0.35, T['cta'] - T['vendi']) + '''    tl.fromTo("#m-a", { opacity: 0, scale: 2 }, { opacity: 1, scale: 1, duration: 0.18, ease: "power4.in" }, 0.0);
    tl.fromTo("#m-spot", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.1);
    tl.fromTo("#m-you", { scale: 0 }, { scale: 1.6, duration: 0.3, ease: "back.out(2)" }, 0.15);
    tl.fromTo("#m-cr", { y: -900, rotation: -30 }, { y: 0, rotation: 0, duration: 0.5, ease: "bounce.out" }, «importante» - 0.9);
    tl.fromTo("#m-b", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.22 }, «importante» - 0.6);''', ground='night',
    fx=[('thud', 'vendi', 0.0, 0.3), ('light', 'vendi', 0.1, 0.24), ('spark', 'vendi', 0.3, 0.24), ('ding', 'importante', -0.5, 0.22), ('cheer', 'importante', -0.3, 0.2)])

# ================================================================ KEYWORD + LOOP
# 14. "Scrivi BOTTIGLIA nei commenti" (comment bar + dark keyboard)
add('d14', 'cta', 'mando', f'''      {small('n-a', 'scrivi nei commenti', 330, 66, GREY)}
      {Hd('n-w', 'BOTTIGLIA', 420, 170, PINK, 'text-shadow:0 0 30px rgba(255,42,109,0.8)')}
      {commentbar('n', 'BOTTIGLIA', 780, dark=True)}
      {keyboard('n', 1230, dark=True)}''', '''    tl.fromTo("#n-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);
    tl.fromTo("#n-bar", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.26, ease: "expo.out" }, 0.0);
    tl.fromTo("#n-w", { scale: 1.6, opacity: 0, rotation: -6 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.26, ease: "back.out(2)" }, «bottigliaK» - 0.2);
''' + commentbar_js('n', '«bottigliaK» - 0.2', 0.06) + keys_js('n', 'BOTTIGLIA', '«bottigliaK» - 0.2', 0.06) + '''    tl.fromTo("#n-pub", { scale: 1 }, { scale: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, «bottigliaK» + 0.45);''', KBCSS, ground='night',
    fx=[('swipe', 'cta', -0.15, 0.24), ('typing', 'bottigliaK', -0.2, 0.22), ('click', 'bottigliaK', 0.45, 0.4)])

# 15. "...e ti mando come creare il tuo momento fontanella nella tua attività." (the DM, a sparkler)
add('d15', 'mando', 'epensa', f'''      {small('o-a', 'ti arriva in DM', 330, 66, GREY)}
      {dmcard('o', 470, 'Il tuo momento fontanella', 'come crearlo nella tua attività', dark=True, icon=PINK)}
      {bottle('o-bt', 450, 1050, 0.7)}{spark_at('o-s', 450, 1050, 0.7, 1.1)}''', sparkler_js('o-s', T['fontanella'] - T['mando'] - 0.2, T['epensa'] - T['mando']) + '''    tl.fromTo("#o-dm", { y: -900, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: "back.out(1.4)" }, 0.0);
    tl.fromTo("#o-doc", { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.4)" }, 0.45);
    tl.fromTo("#o-bt", { y: 900 }, { y: 0, duration: 0.4, ease: "back.out(1.6)" }, 0.6);''', ground='night',
    fx=[('notif', 'mando', 0.0, 0.26), ('pop', 'mando', 0.45, 0.2), ('spark', 'fontanella', -0.2, 0.26)])

# 16. loop: "E pensa che questa discoteca..." -> "Questa discoteca vende una bottiglia a 500 euro." (zoom back into the first frame)
add('d16', 'epensa', 'END', f'''      <div id="z-w" data-layout-allow-overlap style="position:absolute;inset:0;transform-origin:50% 45%">{hookset('z')}</div>''', hookjs('z', T['END'] - T['epensa']) + '''    tl.fromTo("#z-w", { scale: 0.85, rotation: -2 }, { scale: 1.35, rotation: 4, duration: DUR, ease: "power2.in" }, 0);''', ground='night', cam=False,
    fx=[('riser', 'epensa', -0.3, 0.2), ('spark', 'epensa', 0.1, 0.18)])
