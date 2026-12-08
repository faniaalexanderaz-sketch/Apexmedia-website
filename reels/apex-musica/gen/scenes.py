# apex-musica: "La musica del tuo ristorante decide quanto spendono i clienti. E quasi nessun ristoratore la sceglie davvero."
# Triple hook (context -> claim -> curiosity), the study, lunch versus dinner, a comment question, keyword MUSICA and a loop line.
# Facts: Ronald E. Milliman (1986), "The Influence of Background Music on the Behavior of Restaurant Patrons", Journal of Consumer Research 13(2).
# In a restaurant, slow-tempo music on some evenings and fast-tempo music on others: with slow music guests stayed longer at the table
# and spent more at the bar. Only the qualitative findings are shown (no percentages). The lunch advice follows from the same finding
# (faster music, shorter stays) and is presented as advice, not as a result. A cut every 1-2 seconds, a sound on every cut.
import sys
sys.path.insert(0, '.'); sys.path.insert(0, '../../apex-kit')
from kit import *
from ui import keyboard, keys_js, commentbar, commentbar_js, dmcard, progress, progress_js, KBCSS
from flat import *
from times import T
BED = 0.07; ROOT = CREAM
WINE = '#9b2335'
R = Reel(T, FLATCSS, grounds=GROUNDS)
add = R.add

def notes(p, n, x0, y0):
    return ''.join(note(f'{p}-n{k}', x0, y0, [0.8, 0.6, 0.9, 0.7, 0.65, 0.85][k % 6], [CORAL, TEAL, SUN, PURP, PINK, CORAL][k % 6], k % 2 == 1) for k in range(n))
def notes_js(p, n, t0, t1, every=0.18, dx=-1, life=1.0):
    """notes stream out of the speaker, each one an explicit tween"""
    js = []
    for k in range(max(1, int((t1 - t0) / every))):
        i = k % n; t = t0 + k * every
        tx = dx * [520, 640, 460, 700, 580, 420][i]; ty = [-560, -300, -720, -180, -440, -620][i]
        js.append(f'    tl.fromTo("#{p}-n{i}", {{ x: 0, y: 0, scale: 0.3, rotation: 0, opacity: 1 }}, {{ x: {tx}, y: {ty}, scale: 1, rotation: {[-30, 20, -15, 35, -25, 10][i]}, opacity: 0, duration: {life}, ease: "power1.out" }}, {t:.2f});')
    return '\n'.join(js) + '\n'
def speaker_js(p, t0, t1, beat=0.25):
    n = max(1, int((t1 - t0) / beat))
    return (f'    tl.fromTo("#{p}-c", {{ scale: 1 }}, {{ scale: 1.14, duration: {beat / 2:.3f}, ease: "power2.out", yoyo: true, repeat: {n * 2 - 1}, svgOrigin: "105 200" }}, {t0:.2f});\n'
            + ''.join(f'    tl.fromTo("#{p}-w{k}", {{ opacity: 0.2 }}, {{ opacity: 1, duration: {beat / 2:.3f}, yoyo: true, repeat: {n * 2 - 1}, ease: "sine.inOut" }}, {t0 + k * 0.05:.2f});\n' for k in range(3)))

def metronome(p, x, y, s=1.0, col=CORAL):
    """a metronome; the arm {p}-arm swings around 100 250"""
    return (f'<svg id="{p}" viewBox="0 0 200 300" width="{int(200 * s)}" height="{int(300 * s)}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{y}px;overflow:visible">'
            f'<path d="M40 290 L70 20 H130 L160 290 Z" fill="{col}" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/><rect x="60" y="200" width="80" height="60" rx="8" fill="#fff" stroke="{INK}" stroke-width="7"/>'
            f'<g id="{p}-arm"><path d="M100 250 L100 50" stroke="{INK}" stroke-width="10" stroke-linecap="round"/><rect x="84" y="90" width="32" height="30" rx="6" fill="{SUN}" stroke="{INK}" stroke-width="6"/></g></svg>')
def swing(p, t0, t1, period):
    n = max(1, int((t1 - t0) / period))
    return f'    tl.fromTo("#{p}-arm", {{ rotation: -28 }}, {{ rotation: 28, duration: {period}, ease: "sine.inOut", yoyo: true, repeat: {n - 1}, svgOrigin: "100 250" }}, {t0:.2f});\n'

SUNI = f'<svg viewBox="0 0 200 200" width="200" height="200"><g stroke="{INK}" stroke-width="10" stroke-linecap="round">' + ''.join(f'<path d="M100 18 V40" transform="rotate({k * 45} 100 100)"/>' for k in range(8)) + f'</g><circle cx="100" cy="100" r="46" fill="{SUN}" stroke="{INK}" stroke-width="10"/></svg>'
MOON = f'<svg viewBox="0 0 200 200" width="200" height="200"><path d="M130 30 A76 76 0 1 0 170 140 A60 60 0 1 1 130 30 Z" fill="{SUN}" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/></svg>'

# ================================================================ TRIPLE HOOK
def hookset(p):
    return (table(f'{p}-tb', 60, 1180, 620, CORAL) + plate(f'{p}-pl', 180, 1150, 1.0) + glass(f'{p}-gl', 470, 920, 0.9, WINE)
            + speaker(f'{p}-sp', 700, 880, 1.0, NAVY) + notes(p, 6, 760, 900))
# 1. CONTEXT: "La musica del tuo ristorante..." (a table, a speaker pumping notes from frame one)
add('a01', 'start', 'decide', f'''      <div id="a-w" data-layout-allow-overlap style="position:absolute;inset:0;transform-origin:50% 60%">{hookset('a')}</div>
      {Hd('a-t', 'LA <span class="hl">MUSICA</span>', 260, 170)}
      {Sm('a-s', 'del tuo ristorante', 470, 76, GREY)}''', '''    tl.fromTo("#a-w", { scale: 1.35, rotation: -4 }, { scale: 1, rotation: 0, duration: 0.7, ease: "expo.out" }, 0);
    punch(tl, "#a-t", 0.0, 1.1);
''' + notes_js('a', 6, 0.0, T['decide'], 0.14) + speaker_js('a-sp', 0.0, T['decide'], 0.22) + J('#a-s', 'up', '«ristorante» - 0.15'), ground='cream', cam=False,
    fx=[('hit', 'start', 0.0, 0.5), ('whoosh', 'start', 0.0, 0.3), ('sparkle', 'start', 0.1, 0.3), ('pop', 'ristorante', -0.15, 0.2), ('clink', 'ristorante', 0.2, 0.2)])

# 2. CLAIM: "...decide quanto spendono i clienti." (a receipt prints and grows)
add('a02', 'decide', 'quasi', f'''      {Hd('b-t', 'decide quanto', 260, 120)}
      {Hd('b-u', '<span class="hc">spendono</span>', 400, 190)}
      <div class="cd" id="b-r" style="left:290px;top:720px;width:500px;height:760px;border-radius:20px;overflow:hidden">
        {''.join(f'<div style="position:absolute;left:50px;right:50px;top:{60 + k * 90}px;height:22px;border-radius:11px;background:rgba(27,27,31,{0.14 if k < 5 else 0})"></div>' for k in range(6))}
        <div style="position:absolute;left:40px;right:40px;top:560px;border-top:8px dashed {INK}"></div>
        <div style="position:absolute;left:40px;top:600px;font:800 70px/1 {SF};color:{INK}">TOTALE</div>
        <div id="b-v" style="position:absolute;right:40px;top:600px;font:800 70px/1 {SF};color:{CORAL}">€€€</div></div>''',
    J('#b-t', 'up', 0.0) + '    tl.fromTo("#b-r", { clipPath: "inset(0 0 100% 0)", y: -60 }, { clipPath: "inset(0 0 0% 0)", y: 0, duration: 0.7, ease: "steps(10)" }, 0.1);\n'
    + J('#b-u', 'slam', '«spendono» - 0.12') + '    punch(tl, "#b-v", «spendono» + 0.3, 1.3);', ground='cream',
    fx=[('swoosh', 'decide', 0.0, 0.2), ('typing', 'decide', 0.1, 0.3), ('register', 'spendono', -0.1, 0.35), ('cash', 'spendono', 0.3, 0.3)])

# 3. CURIOSITY: "E quasi nessun ristoratore la sceglie davvero." (a radio on shuffle, a shrugging owner)
RADIO = (f'<svg id="c-ra" viewBox="0 0 320 220" width="420" height="289" data-layout-allow-overlap style="position:absolute;left:560px;top:900px;overflow:visible">'
         f'<path d="M60 40 L250 6" stroke="{INK}" stroke-width="8" stroke-linecap="round"/><rect x="10" y="40" width="300" height="170" rx="26" fill="{TEAL}" stroke="{INK}" stroke-width="10"/>'
         f'<circle cx="90" cy="125" r="52" fill="#fff" stroke="{INK}" stroke-width="8"/><circle cx="90" cy="125" r="18" fill="{INK}"/>'
         f'<rect x="170" y="80" width="110" height="46" rx="8" fill="{INK}"/><g id="c-dl"><rect x="205" y="86" width="8" height="34" fill="{SUN}"/></g><circle cx="225" cy="165" r="18" fill="{SUN}" stroke="{INK}" stroke-width="6"/></svg>')
add('a03', 'quasi', 'resta', f'''      {Sm('c-s', 'quasi nessun ristoratore', 280, 72, GREY)}
      {Hd('c-t', 'la <span style="color:{RED}">sceglie</span>', 380, 180)}
      {Sm('c-u', 'davvero', 600, 90, INK)}
      {person('c-p', 280, 1500, 3, 3.6)}
      {RADIO}''', J('#c-s', 'up', 0.0) + J('#c-p', 'rise', 0.05) + J('#c-ra', 'pop', 0.3) + '''    tl.fromTo("#c-dl", { x: 0 }, { x: 50, duration: 0.25, ease: "sine.inOut", yoyo: true, repeat: 7 }, 0.4);
''' + J('#c-t', 'slam', '«sceglie» - 0.15') + J('#c-u', 'up', '«sceglie» + 0.2') + '    shake(tl, "#c-p", «sceglie», 10);', ground='cream',
    fx=[('swoosh', 'quasi', 0.0, 0.2), ('glitch', 'quasi', 0.4, 0.18), ('scan', 'quasi', 0.5, 0.2), ('thud', 'sceglie', -0.15, 0.35)])

# 4. "Resta fino alla fine, perché il trucco cambia tra pranzo e cena."
add('a04', 'resta', 'nel', f'''      {Sm('d-a', 'resta fino alla fine', 260, 72, GREY)}
      {progress('d', 420, CORAL, dark=False)}
      {Hd('d-t', 'il trucco <span class="hl">cambia</span>', 600, 130)}
      <div class="cd" id="d-l" style="left:90px;top:860px;width:420px;height:520px;background:#fff"><div style="position:absolute;left:110px;top:60px">{SUNI}</div><div style="position:absolute;left:0;right:0;top:340px;text-align:center;font:800 76px/1 {SF};color:{INK}">PRANZO</div></div>
      <div class="cd" id="d-r" style="left:570px;top:860px;width:420px;height:520px;background:{NAVY}"><div style="position:absolute;left:110px;top:60px">{MOON}</div><div style="position:absolute;left:0;right:0;top:340px;text-align:center;font:800 76px/1 {SF};color:#fff">CENA</div></div>''',
    J('#d-a', 'up', 0.0) + progress_js('d', 0.1, 1.2) + J('#d-t', 'slam', '«trucco» - 0.1') + J('#d-l', 'flip', '«pranzo» - 0.15') + J('#d-r', 'flip', '«cena» - 0.15'), ground='cream',
    fx=[('swoosh', 'resta', 0.0, 0.2), ('tick', 'resta', 0.6, 0.2), ('stamp', 'trucco', -0.1, 0.35), ('whoosh-short', 'pranzo', -0.15, 0.2), ('whoosh-short', 'cena', -0.15, 0.2)])

# ================================================================ THE STUDY
# 5. "Nel 1986," (the year)
add('a05', 'nel', 'ricercatore', f'''      {Hd('e-t', '1986', 640, 330, '#fff')}
      {tag('e-g', 'STUDIO VERO', 380, 1050, SUN, -4).replace('background:' + SUN, 'background:' + SUN + ';color:' + INK)}''', J('#e-t', 'slam', 0.0) + '    glitch(tl, "#e-t", 0.25);\n' + J('#e-g', 'pop', 0.45), ground='navy', mq='1986',
    fx=[('boom', 'nel', 0.0, 0.4), ('glitch', 'nel', 0.25, 0.18), ('pop', 'nel', 0.45, 0.2)])

# 6. "...un ricercatore americano, Ronald Milliman," (a researcher card)
GL = f'<svg viewBox="0 0 120 50" width="120" height="50" style="position:absolute;left:0;top:44px"><circle cx="30" cy="25" r="20" fill="rgba(255,255,255,0.6)" stroke="{INK}" stroke-width="7"/><circle cx="90" cy="25" r="20" fill="rgba(255,255,255,0.6)" stroke="{INK}" stroke-width="7"/><path d="M50 25 H70" stroke="{INK}" stroke-width="7"/></svg>'
add('a06', 'ricercatore', 'esperimento', f'''      {Sm('f-s', 'un ricercatore americano', 280, 72, GREY)}
      <div class="cd" id="f-c" style="left:110px;top:440px;width:860px;height:900px">
        <div id="f-p" data-layout-allow-overlap style="position:absolute;left:310px;top:110px;width:240px;height:300px">{person('f-pp', 60, 150, 3, 2.0).replace('position:absolute', 'position:absolute')}<div style="position:absolute;left:60px;top:30px;transform:scale(1.4)">{GL}</div></div>
        <div style="position:absolute;left:0;right:0;top:470px;text-align:center;font:800 100px/1 {SF};letter-spacing:-0.03em;color:{INK}">Ronald</div>
        <div id="f-n" style="position:absolute;left:0;right:0;top:580px;text-align:center;font:800 120px/1 {SF};letter-spacing:-0.04em;color:{CORAL}">MILLIMAN</div>
        <div id="f-j" style="position:absolute;left:60px;right:60px;top:760px;text-align:center;font:700 40px/1.2 {SF};color:{GREY}">Journal of Consumer Research</div></div>''',
    J('#f-s', 'up', 0.0) + J('#f-c', 'flip', 0.1, 0.45) + J('#f-n', 'slam', '«milliman» - 0.05') + J('#f-j', 'up', '«milliman» + 0.4'), ground='cream',
    fx=[('swoosh', 'ricercatore', 0.0, 0.2), ('whoosh-short', 'ricercatore', 0.1, 0.22), ('stamp', 'milliman', -0.05, 0.4), ('pop', 'milliman', 0.4, 0.15)])

# 7. "...ha fatto un esperimento in un ristorante." (a lab flask over a dining table)
FLASK = (f'<svg id="g-fl" viewBox="0 0 200 260" width="230" height="300" data-layout-allow-overlap style="position:absolute;left:420px;top:560px;overflow:visible">'
         f'<path d="M75 10 H125 M85 10 V90 L20 230 Q14 250 36 250 H164 Q186 250 180 230 L115 90 V10" fill="#fff" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>'
         f'<path id="g-lq" d="M44 180 H156 L178 232 Q182 244 164 244 H36 Q18 244 22 232 Z" fill="{TEAL}"/>'
         + ''.join(f'<circle id="g-bb{k}" cx="{80 + k * 22}" cy="200" r="{8 + k * 2}" fill="#fff" stroke="{INK}" stroke-width="4"/>' for k in range(3)) + '</svg>')
add('a07', 'esperimento', 'alcune', f'''      {Hd('g-t', 'un <span class="hl">esperimento</span>', 300, 130)}
      {FLASK}
      {table('g-tb', 230, 1150, 620, CORAL)}{plate('g-pl', 300, 1120, 0.9)}{glass('g-gl', 650, 900, 0.8, WINE)}
      {Sm('g-s', 'in un ristorante', 1500, 76, GREY)}''', J('#g-t', 'slam', 0.0) + J('#g-fl', 'drop', 0.1, 0.4)
    + ''.join(f'    tl.fromTo("#g-bb{k}", {{ y: 0, opacity: 1 }}, {{ y: -170, opacity: 0, duration: 0.6, ease: "power1.out", repeat: 1 }}, {0.4 + k * 0.15:.2f});\n' for k in range(3))
    + J('#g-tb', 'rise', '«ristorante2» - 0.35', 0.35) + J('#g-pl', 'pop', '«ristorante2» - 0.1') + J('#g-gl', 'pop', '«ristorante2»') + J('#g-s', 'up', '«ristorante2» - 0.1'), ground='cream',
    fx=[('pop', 'esperimento', 0.0, 0.2), ('thud', 'esperimento', 0.45, 0.2), ('steam', 'esperimento', 0.4, 0.15), ('clink', 'ristorante2', 0.0, 0.25)])

# 8. "Alcune sere musica lenta," (moon, slow metronome, slow notes)
add('a08', 'alcune', 'altre', f'''      <div id="h-mo" data-layout-allow-overlap style="position:absolute;left:760px;top:250px">{MOON}</div>
      {Sm('h-s', 'alcune sere', 300, 80, 'rgba(255,255,255,0.8)')}
      {Hd('h-t', 'musica <span style="color:{SUN}">LENTA</span>', 420, 150, '#fff')}
      {metronome('h-m', 380, 800, 1.6, TEAL)}
      {tag('h-g', '♩ lento', 160, 1380, TEAL, -4)}''', J('#h-s', 'up', 0.0) + J('#h-mo', 'spin', 0.0, 0.5) + J('#h-m', 'rise', 0.05, 0.4) + swing('h-m', 0.4, T['altre'] - T['alcune'], 0.9)
    + J('#h-t', 'slam', '«lenta1» - 0.4') + J('#h-g', 'pop', '«lenta1» - 0.1'), ground='navy',
    fx=[('swoosh', 'alcune', 0.0, 0.2), ('tick', 'alcune', 0.4, 0.2), ('tick', 'alcune', 1.3, 0.2), ('thud', 'lenta1', -0.4, 0.3)])

# 9. "...altre sere musica veloce." (sun, fast metronome)
add('a09', 'altre', 'stesso', f'''      <div id="i-su" data-layout-allow-overlap style="position:absolute;left:760px;top:250px">{SUNI}</div>
      {Sm('i-s', 'altre sere', 300, 80, GREY)}
      {Hd('i-t', 'musica <span class="hc">VELOCE</span>', 420, 150)}
      {metronome('i-m', 380, 800, 1.6, CORAL)}
      {tag('i-g', '♫ veloce', 160, 1380, CORAL, -4)}''', J('#i-s', 'up', 0.0) + J('#i-su', 'spin', 0.0, 0.5) + J('#i-m', 'rise', 0.05, 0.3) + swing('i-m', 0.3, T['stesso'] - T['altre'], 0.16)
    + J('#i-t', 'slam', '«veloce1» - 0.4') + J('#i-g', 'pop', '«veloce1» - 0.1'), ground='cream',
    fx=[('swoosh', 'altre', 0.0, 0.2)] + [('tick', 'altre', 0.3 + k * 0.16, 0.14) for k in range(8)] + [('thud', 'veloce1', -0.4, 0.3)])

# 10. "Stesso locale, stesso menù." (two identical menus with an equals sign)
MENU = lambda i, x: (f'<div class="cd" id="{i}" style="left:{x}px;top:640px;width:360px;height:520px;background:#fff">'
                     f'<div style="position:absolute;left:0;right:0;top:40px;text-align:center;font:800 60px/1 {SF};color:{CORAL}">MENÙ</div>'
                     + ''.join(f'<div style="position:absolute;left:50px;right:{70 + (k % 2) * 40}px;top:{150 + k * 70}px;height:20px;border-radius:10px;background:rgba(27,27,31,0.18)"></div>' for k in range(5)) + '</div>')
add('a10', 'stesso', 'con', f'''      {Hd('j-t', 'stesso locale', 280, 120)}
      {Hd('j-u', 'stesso <span class="hl">menù</span>', 420, 120)}
      {MENU('j-a', 90)}{MENU('j-b', 630)}
      {Hd('j-eq', '=', 760, 200, INK, 'left:440px;right:auto;width:200px')}''', J('#j-t', 'up', 0.0) + J('#j-a', 'L', 0.1) + J('#j-b', 'R', 0.15) + J('#j-u', 'up', '«menu» - 0.3') + J('#j-eq', 'pop', '«menu» - 0.1'), ground='cream',
    fx=[('swoosh', 'stesso', 0.0, 0.2), ('cards', 'stesso', 0.1, 0.3), ('ding', 'menu', -0.1, 0.25)])

# ================================================================ THE RESULT
# 11. "Con la musica lenta," (slow notes drifting)
add('a11', 'con', 'restavano', f'''      {Sm('k-s', 'con la musica', 300, 80, 'rgba(255,255,255,0.8)')}
      {Hd('k-t', 'LENTA', 420, 260, SUN)}
      {speaker('k-sp', 340, 900, 1.0, TEAL)}{notes('k', 6, 560, 960)}''', J('#k-s', 'up', 0.0) + J('#k-t', 'slam', '«lenta2» - 0.2') + J('#k-sp', 'rise', 0.0, 0.35)
    + notes_js('k', 6, 0.3, T['restavano'] - T['con'], 0.3, 1, 1.4) + speaker_js('k-sp', 0.3, T['restavano'] - T['con'], 0.6), ground='navy', mq='LENTA',
    fx=[('swoosh', 'con', 0.0, 0.2), ('thud', 'lenta2', -0.2, 0.35), ('sparkle', 'lenta2', 0.2, 0.2)])

# 12. "...i clienti restavano più a lungo a tavola" (a clock spins while guests sit)
add('a12', 'restavano', 'spendevano', f'''      {Hd('l-t', 'più a <span class="hl">lungo</span>', 280, 160)}
      {Sm('l-s', 'a tavola', 470, 80, GREY)}
      {clock('l-c', 380, 620, 320)}
      {table('l-tb', 230, 1250, 620, CORAL)}{person('l-p0', 160, 1330, 0, 1.8, True)}{person('l-p1', 800, 1330, 4, 1.8)}{glass('l-gl', 480, 1010, 0.7, WINE)}''',
    J('#l-t', 'slam', 0.0) + J('#l-c', 'pop', 0.1) + J('#l-tb', 'rise', 0.05, 0.35) + STAG(['#l-p0', '#l-p1'], 'rise', 0.15, 0.08) + J('#l-s', 'up', '«tavola» - 0.2')
    + '''    tl.fromTo("#l-c-m", { rotation: 0 }, { rotation: 1080, duration: DUR, ease: "power1.inOut", svgOrigin: "100 100" }, 0);
    tl.fromTo("#l-c-h", { rotation: 0 }, { rotation: 90, duration: DUR, ease: "power1.inOut", svgOrigin: "100 100" }, 0);''', ground='cream',
    fx=[('hit', 'restavano', 0.0, 0.3), ('tick', 'restavano', 0.3, 0.2), ('tick', 'restavano', 0.6, 0.2), ('tick', 'restavano', 0.9, 0.2), ('tick', 'restavano', 1.2, 0.2), ('pop', 'tavola', -0.2, 0.15)])

# 13. "...e spendevano di più al bar." (glasses line up, the bill goes up)
add('a13', 'spendevano', 'quindi', f'''      {Hd('m-t', 'spendevano <span style="color:{GRN}">di più</span>', 280, 120)}
      {stk('m-k', 'AL BAR', 330, 470, SUN, INK, -5, 140)}
      {''.join(glass(f'm-g{k}', 150 + k * 200, 1000, 1.0, WINE) for k in range(4))}
      {arrow('m-a', 300, 1430, 480, -20, GRN)}''', J('#m-t', 'up', 0.0) + STAG([f'#m-g{k}' for k in range(4)], 'drop', 0.05, 0.08, 0.35)
    + '    stamp(tl, "#m-k", «bar» - 0.1, -5);\n    draw(tl, "#m-a-p", «bar» + 0.05, 0.25);', ground='cream',
    fx=[('swoosh', 'spendevano', 0.0, 0.2), ('clink', 'spendevano', 0.15, 0.2), ('clink', 'spendevano', 0.3, 0.2), ('stamp', 'bar', -0.1, 0.4), ('cash', 'bar', 0.1, 0.3)])

# ================================================================ DINNER
# 14. "Quindi: a cena, musica lenta." (moon ground, DINNER = SLOW)
add('a14', 'quindi', 'il', f'''      {Sm('n-s', 'quindi', 280, 80, 'rgba(255,255,255,0.8)')}
      <div id="n-mo" data-layout-allow-overlap style="position:absolute;left:440px;top:420px">{MOON}</div>
      {Hd('n-t', 'A CENA', 680, 200, '#fff')}
      {Hd('n-u', 'musica <span style="color:{SUN}">lenta</span>', 920, 130, '#fff')}
      {metronome('n-m', 440, 1150, 1.0, TEAL)}''', J('#n-s', 'up', 0.0) + J('#n-mo', 'spin', 0.05, 0.4) + J('#n-t', 'slam', '«cena2» - 0.1') + J('#n-u', 'up', '«lenta3» - 0.3')
    + J('#n-m', 'rise', 0.3) + swing('n-m', 0.6, T['il'] - T['quindi'], 0.8), ground='navy', mq='CENA',
    fx=[('swoosh', 'quindi', 0.0, 0.2), ('boom', 'cena2', -0.1, 0.35), ('tick', 'lenta3', 0.0, 0.2)])

# 15. "Il cliente si rilassa," (a relaxed guest, zzz)
add('a15', 'il', 'ordina', f'''      {Hd('o-t', 'si <span class="hl">rilassa</span>', 300, 170)}
      {person('o-p', 480, 1400, 0, 4.0, True)}
      {''.join(f'<div id="o-z{k}" data-layout-allow-overlap style="position:absolute;left:{700 + k * 70}px;top:{860 - k * 90}px;font:800 {70 + k * 20}px/1 {SF};color:{TEAL};opacity:0">♪</div>' for k in range(3))}''',
    J('#o-t', 'slam', '«rilassa» - 0.3') + J('#o-p', 'rise', 0.0) + '    tl.fromTo("#o-p", { rotation: 0 }, { rotation: -5, duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: 1, transformOrigin: "50% 100%" }, 0.4);\n'
    + ''.join(f'    tl.fromTo("#o-z{k}", {{ opacity: 0, y: 40 }}, {{ opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }}, {0.3 + k * 0.2:.2f});\n' for k in range(3)), ground='cream',
    fx=[('swoosh', 'il', 0.0, 0.2), ('sparkle', 'rilassa', -0.2, 0.25)])

# 16. "...ordina un altro calice, magari il dolce." (the glass fills, a cake slice drops)
CAKE = (f'<svg id="p-ck" viewBox="0 0 240 200" width="300" height="250" data-layout-allow-overlap style="position:absolute;left:620px;top:1040px;overflow:visible">'
        f'<path d="M20 170 L120 40 L220 170 Z" fill="#fff3d6" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/><path d="M50 130 H190" stroke="{PINK}" stroke-width="16"/>'
        f'<path d="M120 40 Q160 60 220 170" fill="none" stroke="{CORAL}" stroke-width="14"/><circle cx="125" cy="30" r="18" fill="{RED}" stroke="{INK}" stroke-width="6"/></svg>')
add('a16', 'ordina', 'a2', f'''      {Hd('p-t', 'un altro <span style="color:{WINE}">calice</span>', 280, 130)}
      {glass('p-gl', 250, 880, 1.6, WINE)}
      {Hd('p-u', '+ il <span class="hl">dolce</span>', 540, 120)}
      {CAKE}''', J('#p-t', 'up', 0.0) + J('#p-gl', 'rise', 0.0, 0.35) + '''    tl.fromTo("#p-gl-w", { scaleY: 0 }, { scaleY: 1, duration: 0.5, ease: "power2.out", transformOrigin: "50% 100%" }, «calice» - 0.3);
''' + J('#p-u', 'slam', '«dolce» - 0.25') + J('#p-ck', 'drop', '«dolce» - 0.35', 0.4), ground='cream',
    fx=[('swoosh', 'ordina', 0.0, 0.2), ('clink', 'calice', -0.3, 0.3), ('pop', 'calice', 0.0, 0.15), ('thud', 'dolce', -0.1, 0.25), ('ding', 'dolce', 0.1, 0.2)])

# ================================================================ LUNCH
# 17. "A pranzo, quando hai la fila e pochi tavoli," (sun, a queue at the door, few tables)
add('a17', 'a2', 'musica3', f'''      <div id="q-su" data-layout-allow-overlap style="position:absolute;left:440px;top:250px">{SUNI}</div>
      {Hd('q-t', 'A PRANZO', 480, 180)}
      {''.join(person(f'q-p{k}', 60 + k * 150, 1150, k, 1.4, k % 2 == 0) for k in range(7))}
      {tag('q-g', 'FILA', 160, 1200, RED, -6)}
      {table('q-tb', 260, 1320, 560, TEAL)}
      {Sm('q-s', 'pochi tavoli', 1600, 70, GREY)}''', J('#q-su', 'spin', 0.0, 0.4) + J('#q-t', 'slam', 0.05) + STAG([f'#q-p{k}' for k in range(7)], 'R', '«fila» - 0.4', 0.05, 0.3)
    + J('#q-g', 'pop', '«fila» + 0.05') + J('#q-tb', 'rise', '«tavoli» - 0.3', 0.3) + J('#q-s', 'up', '«tavoli» - 0.1'), ground='sun',
    fx=[('hit', 'a2', 0.05, 0.35), ('crowd', 'fila', -0.4, 0.2), ('pop', 'fila', 0.05, 0.2), ('thud', 'tavoli', -0.3, 0.25)])

# 18. "...musica più veloce." (fast metronome, notes racing)
add('a18', 'musica3', 'si', f'''      {Sm('r-s', 'musica più', 280, 90, GREY)}
      {Hd('r-t', 'VELOCE', 400, 250, CORAL)}
      {metronome('r-m', 400, 820, 1.4, CORAL)}''', J('#r-s', 'up', 0.0) + J('#r-t', 'slam', '«veloce2» - 0.1') + J('#r-m', 'rise', 0.0, 0.3) + swing('r-m', 0.2, T['si'] - T['musica3'], 0.14)
    + '    shake(tl, "#r-t", «veloce2» + 0.15, 10);', ground='cream', mq='VELOCE',
    fx=[('swoosh', 'musica3', 0.0, 0.2)] + [('tick', 'musica3', 0.2 + k * 0.14, 0.14) for k in range(5)] + [('hit', 'veloce2', -0.1, 0.35)])

# 19. "Si mangia, si libera il tavolo, entra il prossimo." (a table turns: guest out, next guest in)
add('a19', 'si', 'ritmo', f'''      {''.join(f'<div class="bt" id="s-c{k}" data-layout-allow-overlap style="left:{[90, 330, 600][k]}px;top:{[300, 470, 640][k]}px;width:{[380, 420, 390][k]}px;height:140px;background:{[SUN, TEAL, CORAL][k]};color:{"#fff" if k == 2 else INK};font-size:56px;line-height:120px">{["si mangia", "si libera", "il prossimo"][k]}</div>' for k in range(3))}
      {table('s-tb', 230, 1260, 620, '#fff')}{plate('s-pl', 410, 1230, 0.9)}
      {person('s-p0', 210, 1330, 0, 1.9, True)}{person('s-p1', 1100, 1330, 4, 1.9, True)}
      {arrow('s-a', 380, 1050, 320, 0, GRN)}''', J('#s-c0', 'pop', 0.0) + J('#s-tb', 'rise', 0.0, 0.3) + J('#s-pl', 'pop', 0.15) + J('#s-p0', 'rise', 0.1)
    + J('#s-c1', 'pop', '«libera» - 0.15') + '''    tl.to("#s-p0", { x: -700, duration: 0.35, ease: "power3.in" }, «libera»);
    tl.to("#s-pl", { y: -500, opacity: 0, duration: 0.3, ease: "power3.in" }, «libera» + 0.05);
''' + J('#s-c2', 'pop', '«entra» - 0.15') + '''    tl.fromTo("#s-p1", { x: 0 }, { x: -890, duration: 0.4, ease: "back.out(1.4)" }, «entra»);
    draw(tl, "#s-a-p", «entra» + 0.1, 0.25);''', ground='cream',
    fx=[('pop', 'si', 0.0, 0.2), ('pop', 'libera', -0.15, 0.2), ('whoosh-short', 'libera', 0.0, 0.25), ('pop', 'entra', -0.15, 0.2), ('whoosh-short', 'entra', 0.0, 0.25), ('ding', 'entra', 0.35, 0.2)])

# ================================================================ LESSON
# 20. "Il ritmo non è un dettaglio,"
add('a20', 'ritmo', 'e2', f'''      {Hd('t-t', 'IL RITMO', 600, 220, '#fff')}
      {Sm('t-s', 'non è un dettaglio', 880, 84, 'rgba(255,255,255,0.85)')}
      {''.join(f'<div id="t-b{k}" data-layout-allow-overlap style="position:absolute;left:{170 + k * 90}px;top:1150px;width:60px;height:260px;border-radius:30px;background:{[SUN, CORAL, TEAL][k % 3]};border:6px solid {INK};transform-origin:50% 100%"></div>' for k in range(9))}''',
    J('#t-t', 'slam', 0.0) + J('#t-s', 'up', '«dettaglio» - 0.4')
    + ''.join(f'    tl.fromTo("#t-b{k}", {{ scaleY: 0.2 }}, {{ scaleY: {[1, 0.5, 0.8, 0.35, 1, 0.6, 0.9, 0.4, 0.75][k]}, duration: 0.18, yoyo: true, repeat: 7, ease: "sine.inOut" }}, {k * 0.03:.2f});\n' for k in range(9)), ground='navy', mq='RITMO',
    fx=[('hit', 'ritmo', 0.0, 0.35), ('thud', 'dettaglio', -0.4, 0.2)])

# 21. "...è una leva." (a big lever pulled down)
LEVER = (f'<svg viewBox="0 0 400 420" width="520" height="546" data-layout-allow-overlap style="position:absolute;left:280px;top:800px;overflow:visible">'
         f'<rect x="60" y="300" width="280" height="110" rx="24" fill="{TEAL}" stroke="{INK}" stroke-width="10"/>'
         f'<g id="u-lv"><path d="M200 320 L200 60" stroke="{INK}" stroke-width="26" stroke-linecap="round"/><circle cx="200" cy="50" r="46" fill="{CORAL}" stroke="{INK}" stroke-width="10"/></g>'
         f'<circle cx="200" cy="320" r="30" fill="{SUN}" stroke="{INK}" stroke-width="9"/></svg>')
add('a21', 'e2', 'tu', f'''      {Sm('u-s', 'è una', 300, 90, GREY)}
      {Hd('u-t', '<span class="hl">LEVA</span>', 420, 250)}
      {LEVER}''', J('#u-s', 'up', 0.0) + J('#u-t', 'slam', '«leva» - 0.12')
    + '    tl.fromTo("#u-lv", { rotation: -40, transformOrigin: "50% 92%" }, { rotation: 40, transformOrigin: "50% 92%", duration: 0.25, ease: "back.out(2.4)" }, «leva» - 0.05);', ground='cream',
    fx=[('swoosh', 'e2', 0.0, 0.2), ('anchor', 'leva', -0.05, 0.45)])

# ================================================================ QUESTION + KEYWORD + LOOP
# 22. "Tu nel tuo locale la musica la scegli,"
add('a22', 'tu', 'scegli', f'''      {Sm('v-s', 'tu nel tuo locale', 300, 84, GREY)}
      {Hd('v-t', 'la musica', 420, 180)}
      {speaker('v-sp', 340, 820, 1.2, NAVY)}{notes('v', 6, 600, 880)}''', J('#v-s', 'up', 0.0) + J('#v-t', 'slam', 0.25) + J('#v-sp', 'rise', 0.1, 0.35)
    + notes_js('v', 6, 0.4, T['scegli'] - T['tu'], 0.18, 1) + speaker_js('v-sp', 0.4, T['scegli'] - T['tu'], 0.3), ground='cream',
    fx=[('swoosh', 'tu', 0.0, 0.2), ('pop', 'tu', 0.25, 0.2), ('sparkle', 'tu', 0.6, 0.2)])

# 23. "...la scegli, o va la radio?" (two buttons, a question)
add('a23', 'scegli', 'scrivilo', f'''      {Hd('w-t', 'la <span class="hl">scegli</span>', 300, 170)}
      {Hd('w-o', 'o', 500, 110, GREY)}
      {RADIO.replace('c-ra', 'w-ra').replace('c-dl', 'w-dl').replace('left:560px;top:900px', 'left:330px;top:680px')}
      {Hd('w-u', 'va la <span style="color:{RED}">radio?</span>', 1100, 150)}''', J('#w-t', 'slam', 0.0) + J('#w-o', 'pop', 0.3) + J('#w-ra', 'pop', 0.35)
    + '    tl.fromTo("#w-dl", { x: 0 }, { x: 50, duration: 0.2, ease: "sine.inOut", yoyo: true, repeat: 5 }, 0.5);\n' + J('#w-u', 'slam', '«radio» - 0.25'), ground='cream',
    fx=[('thud', 'scegli', 0.0, 0.3), ('scan', 'scegli', 0.5, 0.25), ('glitch', 'radio', -0.2, 0.2)])

# 24. "Scrivilo nei commenti."
add('a24', 'scrivilo', 'cta', f'''      <div class="bt" id="x-c" data-layout-allow-overlap style="left:110px;top:460px;width:860px;height:170px;background:#fff;color:{INK};line-height:150px">scrivilo nei commenti</div>
      {''.join(f'<div class="bt" id="x-n{k}" data-layout-allow-overlap style="left:{[110, 560][k]}px;top:760px;width:410px;height:150px;background:{[GRN, CORAL][k]};color:#fff;font-size:62px;line-height:130px">{["la scelgo", "radio"][k]}</div>' for k in range(2))}''',
    J('#x-c', 'rise', 0.0, 0.32) + STAG(['#x-n0', '#x-n1'], 'pop', 0.3, 0.12), ground='cream',
    fx=[('notif', 'scrivilo', 0.0, 0.3), ('pop', 'scrivilo', 0.3, 0.2), ('pop', 'scrivilo', 0.42, 0.2)])

# 25. "Scrivi MUSICA nei commenti" (comment bar + keyboard)
add('a25', 'cta', 'mando', f'''      {Sm('y-a', 'scrivi nei commenti', 300, 66, GREY)}
      {Hd('y-w', 'MUSICA', 390, 210, CORAL)}
      {commentbar('y', 'MUSICA', 780, dark=False)}
      {keyboard('y', 1230, dark=False)}''', '''    tl.fromTo("#y-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);
    tl.fromTo("#y-bar", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.26, ease: "expo.out" }, 0.0);
    tl.fromTo("#y-w", { scale: 1.6, opacity: 0, rotation: -6 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.26, ease: "back.out(2)" }, «musicaK» - 0.2);
''' + commentbar_js('y', '«musicaK» - 0.2', 0.08) + keys_js('y', 'MUSICA', '«musicaK» - 0.2', 0.08) + '''    tl.fromTo("#y-pub", { scale: 1 }, { scale: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, «musicaK» + 0.6);''', KBCSS, ground='cream',
    fx=[('swipe', 'cta', -0.15, 0.24), ('typing', 'musicaK', -0.2, 0.25), ('click', 'musicaK', 0.6, 0.4)])

# 26. "...e ti mando come scegliere la musica giusta per ogni momento." (the DM)
add('a26', 'mando', 'epensa', f'''      {Sm('z-a', 'ti arriva in DM', 300, 66, GREY)}
      {dmcard('z', 440, 'La musica giusta', 'per pranzo, cena e ogni momento', dark=False, icon=PURP)}
      {notes('z', 6, 480, 1200)}''', '''    tl.fromTo("#z-dm", { y: -900, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: "back.out(1.4)" }, 0.0);
    tl.fromTo("#z-doc", { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.4)" }, 0.45);
''' + notes_js('z', 6, 0.8, T['epensa'] - T['mando'], 0.2, 1), ground='cream',
    fx=[('notif', 'mando', 0.0, 0.3), ('pop', 'mando', 0.45, 0.2), ('sparkle', 'momento', -0.2, 0.25)])

# 27. loop: "E pensa che la musica..." -> "La musica del tuo ristorante..." (zoom back into the first frame)
add('a27', 'epensa', 'END', f'''      <div id="zz-w" data-layout-allow-overlap style="position:absolute;inset:0;transform-origin:50% 60%">{hookset('zz')}</div>
      {Hd('zz-t', 'LA <span class="hl">MUSICA</span>', 260, 170)}''', notes_js('zz', 6, 0.0, T['END'] - T['epensa'], 0.14) + speaker_js('zz-sp', 0.0, T['END'] - T['epensa'], 0.22)
    + '''    tl.fromTo("#zz-w", { scale: 0.85, rotation: 2 }, { scale: 1.35, rotation: -4, duration: DUR, ease: "power2.in" }, 0);
    tl.fromTo("#zz-t", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, 0.45);''', ground='cream', cam=False,
    fx=[('riser', 'epensa', -0.2, 0.18), ('sparkle', 'epensa', 0.45, 0.25)])
