# apex-cassa: "il bar sotto casa non guadagna sul caffè, guadagna su una domanda di 4 secondi" (the upsell question at the till).
# Black 3D world, stacked kinetic titles at the top, a 3D object below, a cut every ~1 s, mid-roll MOTION call to action,
# example maths flagged ESEMPIO, final question in the comments and a loop back to the hook framing.
from head import *

def _size(txt, pill):
    n = max(len(txt), 3)
    return min(118, int((860 if pill else 960) / (0.84 * n)))

def KX(i, items, top=190, gap=10):
    """stacked uppercase lines that slam in at their own time; items = (text, t, pill, col, size, static)"""
    html = [f'<div id="{i}" style="position:absolute;left:60px;right:60px;top:{top}px;display:flex;flex-direction:column;align-items:center;gap:{gap}px">']
    js = ''
    for k, it in enumerate(items):
        txt, t, pill, col, size, static = (list(it) + [None, None, None, False])[:6]
        col = col or (INK if pill in (YEL, GRN, CYA, '#fff') else '#fff'); size = size or _size(txt, pill)
        st = f'background:{pill};padding:6px 28px 14px;border-radius:20px;box-shadow:0 14px 40px rgba(0,0,0,0.5);' if pill else ''
        html.append(f'<div id="{i}-{k}" style="{st}font:900 {size}px/1.04 Unbounded;letter-spacing:-0.02em;text-transform:uppercase;color:{col};'
                    f'text-align:center;white-space:nowrap;text-shadow:{"none" if pill else "0 6px 30px rgba(0,0,0,0.9)"};opacity:{1 if static else 0}">{txt}</div>')
        if static:
            js += f'    tl.fromTo("#{i}-{k}", {{ scale: 1.12 }}, {{ scale: 1, duration: 0.3, ease: "expo.out" }}, 0);\n'
        else:
            js += (f'    tl.fromTo("#{i}-{k}", {{ opacity: 0, y: 80, scale: 1.4, filter: "blur(16px)" }}, {{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.17, ease: "power4.out" }}, {L(t)});\n'
                   + (f'    shake(tl, "#{i}-{k}", {L(t)} + 0.17, 10);\n' if pill else ''))
    html.append('</div>')
    return (''.join(html), js)

CYA = '#00e5ff'; VIO = '#b388ff'
ESEMPIO = lambda i, t=0.0: CHIP(i, 'ESEMPIO', 70, 1560, t, bg='#fff', col=INK, rot=-4, size=36)
XA, XB = xmark(560, RED, 56)
def EX(p, x=0, y=60, z=120):
    return obj(p + 'x1', x, y, z, XA, rz=40) + obj(p + 'x2', x, y, z, XB, rz=-40)
def EXJS(p, t):
    return (f'    tl.fromTo("#{p}x1", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.12, ease: "power3.out" }}, {t});\n'
            f'    tl.fromTo("#{p}x2", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.12, ease: "power3.out" }}, {t} + 0.12);\n')

def NUM(i, txt, size=200, col='#fff', w=900):
    """a big number face whose text count() rewrites"""
    return flat(w, size + 30, f'<div id="{i}" style="text-align:center;font:900 {size}px/{size + 30}px {UB};color:{col};letter-spacing:-0.04em;white-space:nowrap;text-shadow:0 10px 40px rgba(0,0,0,0.6)">{txt}</div>')

Y = 60
def cam(y=Y, d0=820, d1=640, ry0=-16, ry1=8, rx0=-6, rx1=-3, ease='power2.out', x0=0, x1=0):
    return [[0, C(x0, y - 150, 0, d=d0, ry=ry0, rx=rx0)], ['DUR', C(x1, y - 150, 0, d=d1, ry=ry1, rx=rx1), ease]]

PIC = lambda p, name, w=560, x=0, y=Y, z=0, ry=0, rz=0: obj(p, x, y, z, IMG(name, w), ry=ry, rz=rz)
DROP = lambda s, t=0.0: f'    tl.fromTo("#{s}", {{ y: -800, rotationZ: -14 }}, {{ y: 0, rotationZ: 0, duration: 0.42, ease: "bounce.out" }}, {L(t)});\n'
POPIN = lambda s, t=0.0: f'    tl.fromTo("#{s}", {{ scale: 0.2, rotationZ: -30, opacity: 0 }}, {{ scale: 1, rotationZ: 0, opacity: 1, duration: 0.3, ease: "back.out(2.6)" }}, {L(t)});\n'
SPIN = lambda s, t=0.0: f'    tl.fromTo("#{s}", {{ rotationZ: -200, scale: 0.4 }}, {{ rotationZ: 0, scale: 1, duration: 0.45, ease: "back.out(1.4)" }}, {L(t)});\n'
SHADE = lambda a=0.6: (f'<div style="position:absolute;inset:0;background:rgba(0,0,0,{a})"></div>', '')

HOOKCAM = C(0, Y - 150, 0, d=760, ry=-12, rx=-5)
HOOKLINES = [('IL BAR', 0.0, None, None, 108, True), ('NON GUADAGNA', 0.0, None, None, 86, True)]

# ================================================================ HOOK 0 - 4.79
S('c01', 'start', 'g2', [
    WORLD('c01', PIC('a1-e', 'espresso', 640), [[0, HOOKCAM], ['DUR', C(0, Y - 150, 0, d=560, ry=8, rx=-3), 'power2.out']]),
    J('    tl.fromTo("#a1-e", { scale: 1.12, rotationZ: -3 }, { scale: 1, rotationZ: 0, duration: 0.5, ease: "back.out(2)" }, 0);\n'),
    VIG(), KX('a1-k', HOOKLINES + [('SUL CAFFÈ', '«g1» + 0.7', YEL)])],
    fx=[('whoosh-cinematic', 'start', 0.0, 0.5), ('impact-bass-1', 'start', 0.0, 0.55), ('cup', 'start', 0.25, 0.4), ('hit', 'g1', 0.7, 0.45)])

S('c02', 'g2', 'vuoi', [
    WORLD('c02', obj('a2-q', 0, Y - 80, 0, extrude('?', 420, YEL, '#7a5c00', layers=14, step=6)) + obj('a2-n', 0, Y + 250, 200, NUM('a2-c', '0 s', 170, '#fff', 600)),
          cam(d0=900, d1=600, ry0=-30, ry1=12, ease='expo.out'), fl=False),
    J(POPIN('a2-q', 0.05) + '    count(tl, "#a2-c", 0, 4, 1.05, 1.0, (v) => Math.floor(v) + " s", "none");\n'
      '    tl.fromTo("#a2-n", { scale: 1.25 }, { scale: 1, duration: 0.25, ease: "expo.out" }, 2.05);\n'),
    VIG(), KX('a2-k', [('GUADAGNA', 0.0), ('SU UNA DOMANDA', 0.45, YEL), ('DI 4 SECONDI', 1.0)])],
    fx=[('glitch', 'g2', -0.05, 0.35), ('hit', 'g2', 0.45, 0.45)] + [('tick', 'g2', 1.05 + k * 0.25, 0.35) for k in range(4)] + [('ding', 'g2', 2.05, 0.4)])

# ================================================================ MOTION call to action 4.79 - 8.47
DIM = lambda s: WORLD(s, PIC(s + '-e', 'espresso', 560), [[0, C(0, Y - 150, 0, d=820, ry=-20, rx=-6)], ['DUR', C(0, Y - 150, 0, d=760, ry=20, rx=-6), 'none']])
S('c03', 'vuoi', 'video', [
    DIM('c03'), SHADE(0.6),
    ('<div class="sm wsplit" id="b1-s" style="top:300px;font-size:96px">se vuoi sapere</div><div class="sm wsplit" id="b1-s2" style="top:410px;font-size:96px">come creo questi video</div>',
     '    wordsIn(tl, "#b1-s", 0.0, 0.08);\n    wordsIn(tl, "#b1-s2", «come» - 0.05, 0.08);\n')],
    fx=[('swoosh', 'vuoi', -0.1, 0.35), ('sparkle', 'come', 0.0, 0.3)])

S('c04', 'video', 'prendi', [
    DIM('c04'), SHADE(0.6),
    ('<div class="sm" id="b2-s" style="top:250px;font-size:84px">scrivi</div>', '    blurIn(tl, "#b2-s", 0.35, 0.2);\n'),
    BIG('b2-t', 'MOTION', 360, '«motion» - 0.05', box=RED, col='#fff', size=170),
    ('<div class="sm" id="b2-s3" style="top:600px;font-size:84px">nei commenti</div>', '    blurIn(tl, "#b2-s3", «motion» + 0.45, 0.2);\n'),
    (commentbar('b2', 'MOTION', 780, dark=False).replace('border:4px solid #d2d2d7', 'border:4px solid #d2d2d7;background:#fff'), commentbar_js('b2', '«motion»', 0.07)),
    (keyboard('b2', 1230, dark=False), '    tl.fromTo("#b2-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);\n' + keys_js('b2', 'MOTION', '«motion»', 0.07)
     + '    tl.fromTo("#b2-pub", { scale: 1 }, { scale: 1.3, duration: 0.08, yoyo: true, repeat: 1 }, «motion» + 0.95);\n')],
    css=KBCSS, fx=[('swipe', 'video', -0.1, 0.3), ('hit', 'motion', -0.05, 0.45), ('typing', 'motion', 0.0, 0.3), ('click', 'motion', 0.95, 0.45), ('ding', 'motion', 1.05, 0.35)])

# ================================================================ the coffee maths 8.47 - 13.56 (ESEMPIO)
S('c05', 'prendi', 'duecento', [
    WORLD('c05', PIC('c1-r', 'register', 600), cam(d0=900, d1=640, ry0=-24, ry1=6)),
    J('    tl.fromTo("#c1-r", { rotationY: -90, scale: 0.6 }, { rotationY: 0, scale: 1, duration: 0.45, ease: "back.out(1.5)" }, 0);\n'),
    VIG(), KX('c1-k', [('PRENDI', 0.0), ('UN BAR', 0.6, CYA)]), ESEMPIO('c1-x', 0.1)],
    fx=[('whoosh-cinematic', 'prendi', -0.1, 0.35), ('register', 'prendi', 0.3, 0.3), ('pop', 'prendi', 0.6, 0.35)])

CUPS = ''.join(obj(f'c2-c{k}', x, Y + 170, z, IMG('espresso', 230, depth=0)) for k, (x, z) in enumerate([(-300, 0), (0, 80), (300, 0)]))
S('c06', 'duecento', 'euro', [
    WORLD('c06', obj('c2-n', 0, Y - 140, 120, extrude('200', 300, YEL, '#7a5c00', layers=14, step=6)) + CUPS,
          cam(d0=760, d1=580, ry0=16, ry1=-10)),
    J(POPIN('c2-n', 0.0) + ''.join(DROP(f'c2-c{k}', 0.3 + k * 0.15) for k in range(3))),
    VIG(), KX('c2-k', [('200 CAFFÈ', 0.0, YEL), ('AL GIORNO', 0.95)]), ESEMPIO('c2-x', 0.0)],
    fx=[('hit', 'duecento', 0.0, 0.45)] + [('cup', 'duecento', 0.5 + k * 0.15, 0.3) for k in range(3)] + [('swoosh', 'duecento', 0.95, 0.3)])

S('c07', 'euro', 'd240', [
    WORLD('c07', PIC('c3-e', 'espresso', 560), cam(d0=640, d1=520, ry0=-12, ry1=12)),
    J(SPIN('c3-e', 0.0)),
    VIG(), KX('c3-k', [('A 1,20 €', 0.0, CYA), ('L’UNO', 0.4)]), ESEMPIO('c3-x', 0.0)],
    fx=[('swipe', 'euro', -0.1, 0.3), ('clink', 'euro', 0.35, 0.35)])

S('c08', 'd240', 'ora', [
    WORLD('c08', PIC('c4-r', 'register', 480, y=Y + 130) + obj('c4-n', 0, Y - 210, 200, NUM('c4-c', '0 €', 230, GRN)),
          cam(d0=820, d1=640, ry0=18, ry1=-8)),
    J('    count(tl, "#c4-c", 0, 240, 0.0, 0.7, (v) => eur(v) + " €");\n    tl.fromTo("#c4-n", { scale: 1.3 }, { scale: 1, duration: 0.3, ease: "expo.out" }, 0.7);\n'),
    VIG(), KX('c4-k', [('FANNO', 0.0)]), ESEMPIO('c4-x', 0.0)],
    fx=[('counter', 'd240', 0.0, 0.4), ('register', 'd240', 0.6, 0.4), ('cash', 'd240', 0.75, 0.35)], ground='w3g')

# ================================================================ the question 13.56 - 17.63
S('c09', 'ora', 'barista', [
    WORLD('c09', PIC('d1-e', 'espresso', 600), cam(d0=760, d1=560, ry0=14, ry1=-10)),
    J('    tl.fromTo("#d1-e", { rotationY: 180, scale: 0.5 }, { rotationY: 0, scale: 1, duration: 0.4, ease: "back.out(1.6)" }, 0);\n'),
    VIG(), KX('d1-k', [('ORA, A OGNI', 0.0), ('CAFFÈ', 0.8, YEL)])],
    fx=[('whoosh', 'ora', -0.05, 0.35), ('hit', 'ora', 0.8, 0.4)])

S('c10', 'barista', 'ci', [
    WORLD('c10', obj('d2-p', 0, Y + 120, 0, person('#d9d9de', 360)), cam(d0=760, d1=600, ry0=-14, ry1=10)),
    J('    tl.fromTo("#d2-p", { y: 500 }, { y: 0, duration: 0.4, ease: "expo.out" }, 0);\n'),
    VIG(), KX('d2-k', [('IL BARISTA', 0.0), ('CHIEDE', 0.55, VIO)])],
    fx=[('swipe', 'barista', -0.1, 0.3), ('pop', 'barista', 0.55, 0.35)])

S('c11', 'ci', 'cornetto', [
    WORLD('c11', obj('d3-p', -250, Y + 260, -60, person('#d9d9de', 260)) + obj('d3-b', 60, Y - 160, 120, bubble('Ci mettiamo anche un cornetto?', 720, 300, '#fff', INK, 64)),
          cam(d0=760, d1=620, ry0=10, ry1=-6)),
    J('    tl.fromTo("#d3-b", { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: "back.out(2.4)" }, 0.0);\n')],
    fx=[('notif', 'ci', 0.0, 0.45)])

S('c12', 'cornetto', 'dicono', [
    WORLD('c12', PIC('d4-c', 'croissant', 640), cam(d0=640, d1=520, ry0=-12, ry1=10, ease='expo.out')),
    J(DROP('d4-c', 0.0)),
    VIG(), KX('d4-k', [('CORNETTO?', 0.0, YEL)])],
    fx=[('hit', 'cornetto', 0.0, 0.45), ('thud', 'cornetto', 0.3, 0.35), ('sparkle', 'cornetto', 0.35, 0.3)])

# ================================================================ the croissant maths 17.63 - 26.94 (ESEMPIO)
S('c13', 'dicono', 'due', [
    WORLD('c13', obj('e1-s', 0, Y - 40, 0, extrude('SÌ', 380, GRN, '#0d5a26', layers=16, step=6)), cam(d0=1000, d1=560, ry0=30, ry1=-10, ease='expo.out'), fl=False),
    J(POPIN('e1-s', 0.4)),
    VIG(), KX('e1-k', [('SE DICONO', 0.0)]), ESEMPIO('e1-x', 0.0)],
    fx=[('swipe', 'dicono', -0.1, 0.3), ('ding', 'dicono', 0.45, 0.45)], ground='w3g')

S('c14', 'due', 'quaranta', [
    WORLD('c14', crowd('e2-p', n=10, w=150, dx=180, dy=240, y0=-20), cam(y=60, d0=520, d1=400, ry0=16, ry1=-8), fl=False),
    J(crowd_js('e2-p', [1, 7], 0.25, 0.2)),
    VIG(), KX('e2-k', [('2 CLIENTI', 0.0, GRN), ('SU 10', 0.85)]), ESEMPIO('e2-x', 0.0)],
    fx=[('crowd', 'due', 0.0, 0.25), ('pop', 'due', 0.25, 0.35), ('pop', 'due', 0.45, 0.35), ('swoosh', 'due', 0.85, 0.3)], ground='w3g')

CROIS = ''.join(obj(f'e3-c{k}', x, Y + 190, z, IMG('croissant', 280, depth=0), rz=r) for k, (x, z, r) in enumerate([(-300, 0, -10), (0, 80, 6), (300, 0, 12)]))
S('c15', 'quaranta', 'euro2', [
    WORLD('c15', obj('e3-n', 0, Y - 150, 120, NUM('e3-v', '0', 280, YEL, 600)) + CROIS, cam(d0=760, d1=580, ry0=-16, ry1=10)),
    J('    count(tl, "#e3-v", 0, 40, 0.0, 0.6);\n' + ''.join(DROP(f'e3-c{k}', 0.2 + k * 0.15) for k in range(3))),
    VIG(), KX('e3-k', [('SONO', 0.0), ('40 CORNETTI', 0.4, YEL)]), ESEMPIO('e3-x', 0.0)],
    fx=[('counter', 'quaranta', 0.0, 0.35), ('hit', 'quaranta', 0.4, 0.4)] + [('thud', 'quaranta', 0.45 + k * 0.15, 0.25) for k in range(3)])

S('c16', 'euro2', 'sessanta', [
    WORLD('c16', PIC('e4-c', 'croissant', 600), cam(d0=640, d1=520, ry0=12, ry1=-12)),
    J(SPIN('e4-c', 0.0)),
    VIG(), KX('e4-k', [('A 1,50 €', 0.0, CYA), ('L’UNO', 0.35)]), ESEMPIO('e4-x', 0.0)],
    fx=[('swipe', 'euro2', -0.1, 0.3), ('clink', 'euro2', 0.35, 0.35)])

S('c17', 'sessanta', 'giorno2', [
    WORLD('c17', obj('e5-n', 0, Y - 170, 140, extrude('+60 €', 230, GRN, '#0d5a26', layers=14, step=6)) + PIC('e5-m', 'money', 520, y=Y + 170),
          cam(d0=900, d1=640, ry0=-22, ry1=10, ease='expo.out')),
    J(POPIN('e5-n', 0.0) + DROP('e5-m', 0.25)),
    VIG(), KX('e5-k', [('IN PIÙ', 0.84), ('AL GIORNO', 1.24, GRN)]), ESEMPIO('e5-x', 0.0)],
    fx=[('impact-bass-1', 'sessanta', 0.0, 0.4), ('cash', 'sessanta', 0.5, 0.4), ('pop', 'sessanta', 0.84, 0.3), ('hit', 'sessanta', 1.24, 0.35)], ground='w3g')

S('c18', 'giorno2', 'mille', [
    WORLD('c18', obj('e6-x', 0, Y - 40, 0, extrude('×30', 320, VIO, '#3f2a77', layers=16, step=6)), cam(d0=1000, d1=560, ry0=30, ry1=-12, ease='expo.out'), fl=False),
    J(POPIN('e6-x', 0.5)),
    VIG(), KX('e6-k', [('IN UN MESE', 0.55, VIO), ('PIÙ DI', 1.15)]), ESEMPIO('e6-e', 0.0)],
    fx=[('whoosh', 'giorno2', 0.0, 0.3), ('hit', 'giorno2', 0.55, 0.4), ('swoosh', 'giorno2', 1.15, 0.3)])

S('c19', 'mille', 'stessi', [
    WORLD('c19', PIC('e7-r', 'register', 440, y=Y + 170) + PIC('e7-m', 'money', 360, x=230, y=Y + 230, z=120, rz=8)
          + obj('e7-n', 0, Y - 200, 200, NUM('e7-c', '+0 €', 190, GRN)),
          cam(d0=840, d1=620, ry0=-16, ry1=10)),
    J('    count(tl, "#e7-c", 0, 1500, 0.0, 0.9, (v) => "+" + eur(v) + " €");\n'
      '    tl.fromTo("#e7-n", { scale: 1.3 }, { scale: 1, duration: 0.3, ease: "expo.out" }, 0.9);\n' + DROP('e7-m', 0.4)),
    VIG(), KX('e7-k', [('AL MESE', 0.95, GRN)]), ESEMPIO('e7-x', 0.0)],
    fx=[('counter', 'mille', 0.0, 0.4), ('register', 'mille', 0.8, 0.45), ('cash', 'mille', 0.95, 0.4)], ground='w3g')

# ================================================================ same clients, same door, zero ads 26.94 - 30.55
S('c20', 'stessi', 'stessa', [
    WORLD('c20', crowd('f1-p', n=10, w=150, dx=180, dy=240, y0=-20), cam(y=60, d0=560, d1=420, ry0=-16, ry1=8), fl=False),
    VIG(), KX('f1-k', [('STESSI', 0.0), ('CLIENTI', 0.35, '#fff')])],
    fx=[('swipe', 'stessi', -0.1, 0.3), ('pop', 'stessi', 0.35, 0.35)])

DOOR = flat(400, 680, f'<div style="position:absolute;left:300px;top:330px;width:40px;height:40px;border-radius:50%;background:{GOLD}"></div>'
                      f'<div style="position:absolute;left:70px;top:90px;width:260px;height:90px;border-radius:14px;background:{GRN};color:{INK};font:900 46px/90px {UB};text-align:center">APERTO</div>',
            'background:#6b4226;border:16px solid #3b2414;border-radius:14px;box-sizing:border-box')
S('c21', 'stessa', 'zero', [
    WORLD('c21', obj('f2-d', 0, Y + 60, 0, DOOR), cam(d0=880, d1=620, ry0=24, ry1=-10)),
    J('    tl.fromTo("#f2-d", { rotationY: -80 }, { rotationY: 0, duration: 0.45, ease: "back.out(1.5)" }, 0);\n'),
    VIG(), KX('f2-k', [('STESSA', 0.0), ('PORTA', 0.4, CYA)])],
    fx=[('hinge', 'stessa', 0.0, 0.4), ('pop', 'stessa', 0.4, 0.35)])

S('c22', 'zero', 'cliente', [
    WORLD('c22', obj('f3-n', 0, Y - 40, 0, extrude('0 €', 330, YEL, '#7a5c00', layers=16, step=6)), cam(d0=1000, d1=560, ry0=-30, ry1=12, ease='expo.out'), fl=False),
    J(POPIN('f3-n', 0.0)),
    VIG(), KX('f3-k', [('ZERO', 0.0, YEL), ('PUBBLICITÀ', 0.12)])],
    fx=[('impact-bass-1', 'zero', 0.0, 0.4), ('stamp', 'zero', 0.15, 0.4)])

# ================================================================ the insight 30.55 - 35.16
S('c23', 'cliente', 'convincere', [
    WORLD('c23', obj('g1-p', 0, Y + 120, 0, person(GRN, 340)), cam(d0=760, d1=580, ry0=16, ry1=-10)),
    J('    tl.fromTo("#g1-p", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2)" }, 0);\n'),
    VIG(), KX('g1-k', [('IL CLIENTE', 0.0), ('PIÙ FACILE', 0.45, YEL)])],
    fx=[('swipe', 'cliente', -0.1, 0.3), ('hit', 'cliente', 0.45, 0.4)])

S('c24', 'convincere', 'gia', [
    WORLD('c24', obj('g2-p', 0, Y + 120, 0, person(GRN, 340)) + obj('g2-ck', 150, Y - 120, 120, flat(140, 140, CHECK.replace('width="64" height="64"', 'width="140" height="140"'))),
          cam(d0=600, d1=720, ry0=-10, ry1=10, ease='power1.inOut')),
    J(POPIN('g2-ck', 0.6)),
    VIG(), KX('g2-k', [('DA CONVINCERE', 0.0, VIO), ('È QUELLO CHE', 0.6)])],
    fx=[('whoosh', 'convincere', -0.05, 0.3), ('ding', 'convincere', 0.6, 0.35)])

S('c25', 'gia', 'funziona', [
    WORLD('c25', PIC('g3-r', 'register', 520, y=Y + 120) + PIC('g3-m', 'money', 320, x=210, y=Y + 220, z=140, rz=-8), cam(d0=720, d1=560, ry0=12, ry1=-8)),
    J(DROP('g3-m', 0.1)),
    VIG(), KX('g3-k', [('STA GIÀ', 0.0), ('PAGANDO', 0.18, GRN)])],
    fx=[('register', 'gia', 0.0, 0.45), ('cash', 'gia', 0.3, 0.35)], ground='w3g')

# ================================================================ everywhere 33.86 - 39.96
TRIO = (PIC('h1-a', 'chair', 300, x=-300, y=Y + 120, z=-40, ry=20) + PIC('h1-b', 'espresso', 320, x=0, y=Y + 160, z=100)
        + PIC('h1-c', 'beer', 300, x=300, y=Y + 120, z=-40, ry=-20))
S('c26', 'funziona', 'parrucchiere', [
    WORLD('c26', TRIO, cam(d0=900, d1=700, ry0=-18, ry1=14)),
    J(''.join(POPIN(f'h1-{c}', 0.05 + k * 0.12) for k, c in enumerate('abc'))),
    VIG(), KX('h1-k', [('FUNZIONA', 0.0), ('OVUNQUE', 0.5, CYA)])],
    fx=[('whoosh-cinematic', 'funziona', -0.1, 0.35)] + [('pop', 'funziona', 0.05 + k * 0.12, 0.25) for k in range(3)] + [('hit', 'funziona', 0.5, 0.35)])

S('c27', 'parrucchiere', 'maschera', [
    WORLD('c27', PIC('h2-c', 'chair', 520, y=Y + 40), cam(d0=820, d1=600, ry0=20, ry1=-8)),
    J(DROP('h2-c', 0.0)),
    VIG(), KX('h2-k', [('DAL', 0.0), ('PARRUCCHIERE', 0.08, VIO)])],
    fx=[('swipe', 'parrucchiere', -0.1, 0.3), ('thud', 'parrucchiere', 0.3, 0.35), ('snip', 'parrucchiere', 0.55, 0.4)])

S('c28', 'maschera', 'pizzeria', [
    WORLD('c28', PIC('h3-c', 'chair', 340, x=-240, y=Y + 230, z=-60) + obj('h3-b', 60, Y - 90, 120, bubble('Vuoi anche la maschera?', 700, 280, '#fff', INK, 64)),
          cam(d0=760, d1=620, ry0=-10, ry1=8)),
    J('    tl.fromTo("#h3-b", { scale: 1.15 }, { scale: 1, duration: 0.3, ease: "expo.out" }, 0.0);\n')],
    fx=[('notif', 'maschera', -0.05, 0.45)])

S('c29', 'pizzeria', 'birra', [
    WORLD('c29', PIC('h4-b', 'beer', 600), cam(d0=820, d1=600, ry0=-18, ry1=10)),
    J('    tl.fromTo("#h4-b", { rotationY: -90, scale: 0.6 }, { rotationY: 0, scale: 1, duration: 0.45, ease: "back.out(1.5)" }, 0);\n'),
    VIG(), KX('h4-k', [('IN', 0.0), ('PIZZERIA', 0.05, RED)])],
    fx=[('swipe', 'pizzeria', -0.1, 0.3), ('hit', 'pizzeria', 0.05, 0.4)])

S('c30', 'birra', 'questa', [
    WORLD('c30', PIC('h5-b', 'beer', 380, x=-200, y=Y + 230, z=-60) + obj('h5-q', 60, Y - 90, 120, bubble('Una birra artigianale…', 700, 280, '#fff', INK, 64)),
          cam(d0=760, d1=620, ry0=10, ry1=-6)),
    J('    tl.fromTo("#h5-q", { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: "back.out(2.4)" }, 0.0);\n')],
    fx=[('notif', 'birra', -0.05, 0.45), ('clink', 'birra', 0.4, 0.3)])

S('c31', 'questa', 'una', [
    WORLD('c31', PIC('h6-b', 'beer', 520, y=Y + 170) + obj('h6-q', 0, Y - 150, 160, bubble('…con questa pizza?', 680, 240, YEL, INK, 64)),
          cam(d0=700, d1=560, ry0=-8, ry1=10)),
    J('    tl.fromTo("#h6-q", { scale: 1.2 }, { scale: 1, duration: 0.3, ease: "expo.out" }, 0.0);\n' + '    tl.fromTo("#h6-b", { rotationZ: -8 }, { rotationZ: 0, duration: 0.5, ease: "elastic.out(1.2, 0.4)" }, 0.0);\n')],
    fx=[('pop', 'questa', 0.0, 0.4)])

# ================================================================ the rule 39.96 - 43.08
S('c32', 'una', 'sempre', [
    WORLD('c32', obj('i1-n', 0, Y - 20, 0, extrude('1', 460, YEL, '#7a5c00', layers=18, step=6)), cam(d0=1000, d1=560, ry0=34, ry1=-12, ease='expo.out'), fl=False),
    J(POPIN('i1-n', 0.0)),
    VIG(), KX('i1-k', [('UNA DOMANDA', 0.0, YEL), ('SOLA', 0.72)])],
    fx=[('impact-bass-1', 'una', 0.0, 0.4), ('hit', 'una', 0.72, 0.35)])

S('c33', 'sempre', 'tutti', [
    WORLD('c33', obj('i2-b', 0, Y + 40, 120, bubble('Ci mettiamo anche…?', 700, 260, '#fff', INK, 60)), cam(d0=640, d1=760, ry0=-10, ry1=10, ease='power1.inOut')),
    J('    tl.fromTo("#i2-b", { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: "back.out(2.4)" }, 0.1);\n'),
    VIG(), KX('i2-k', [('SEMPRE', 0.0), ('LA STESSA', 0.6, CYA)])],
    fx=[('swipe', 'sempre', -0.1, 0.3), ('notif', 'sempre', 0.1, 0.3), ('hit', 'sempre', 0.6, 0.35)])

S('c34', 'tutti', 'non', [
    WORLD('c34', crowd('i3-p', n=10, w=150, dx=180, dy=240, y0=-20), cam(y=60, d0=560, d1=420, ry0=12, ry1=-10), fl=False),
    J(crowd_js('i3-p', range(10), 0.0, 0.04)),
    VIG(), KX('i3-k', [('A TUTTI', 0.0, GRN)])],
    fx=[('hit', 'tutti', 0.0, 0.4), ('sparkle', 'tutti', 0.2, 0.3)], ground='w3g')

# ================================================================ the one-liner 43.08 - 47.33
S('c35', 'non', 'nuovi', [
    WORLD('c35', obj('j1-g', 0, Y + 20, 0, IMG('money', 520)), cam(d0=760, d1=600, ry0=-16, ry1=10)),
    VIG(), KX('j1-k', [('NON DEVI', 0.0), ('TROVARE', 0.5, RED)])],
    fx=[('swipe', 'non', -0.1, 0.3), ('hit', 'non', 0.5, 0.4)], ground='w3r')

S('c36', 'nuovi', 'devi2', [
    WORLD('c36', crowd('j2-p', n=5, w=150, dx=180, dy=240, y0=80) + EX('j2', 0, 80, 140), cam(y=60, d0=640, d1=500, ry0=14, ry1=-8), fl=False),
    J(EXJS('j2', 0.3)),
    VIG(), KX('j2-k', [('NUOVI CLIENTI', 0.0, RED)])],
    fx=[('glitch', 'nuovi', -0.05, 0.3), ('stamp', 'nuovi', 0.3, 0.45)], ground='w3r')

S('c37', 'devi2', 'domanda2', [
    WORLD('c37', obj('j3-q', 0, Y - 20, 0, extrude('?', 420, YEL, '#7a5c00', layers=14, step=6)), cam(d0=1000, d1=600, ry0=-30, ry1=12, ease='expo.out'), fl=False),
    J(POPIN('j3-q', 0.3)),
    VIG(), KX('j3-k', [('DEVI FARE', 0.0), ('UNA', 0.55)])],
    fx=[('whoosh', 'devi2', -0.05, 0.3), ('pop', 'devi2', 0.3, 0.35)])

S('c38', 'domanda2', 'tu', [
    WORLD('c38', PIC('j4-c', 'croissant', 420, x=-170, y=Y + 170, rz=-8) + PIC('j4-e', 'espresso', 400, x=190, y=Y + 150, z=60),
          cam(d0=800, d1=600, ry0=16, ry1=-10)),
    J(DROP('j4-c', 0.0) + DROP('j4-e', 0.15)),
    VIG(), KX('j4-k', [('DOMANDA', 0.0, YEL), ('IN PIÙ', 0.55), ('A QUELLI CHE HAI', 0.85, None, None, 68)])],
    fx=[('hit', 'domanda2', 0.0, 0.45), ('cup', 'domanda2', 0.45, 0.3), ('swoosh', 'domanda2', 0.85, 0.3)], ground='w3g')

# ================================================================ question + loop 47.33 - END
S('c39', 'tu', 'scrivilo', [
    WORLD('c39', PIC('k1-r', 'register', 560), cam(d0=820, d1=620, ry0=-20, ry1=8)),
    J('    tl.fromTo("#k1-r", { scale: 0.6, rotationY: 60 }, { scale: 1, rotationY: 0, duration: 0.45, ease: "back.out(1.6)" }, 0);\n'),
    VIG(), KX('k1-k', [('TU COSA', 0.0), ('CHIEDI', 0.35, YEL), ('ALLA CASSA?', '«cassa» - 0.1')])],
    fx=[('whoosh-cinematic', 'tu', -0.1, 0.35), ('hit', 'tu', 0.35, 0.4), ('register', 'cassa', -0.1, 0.4)])

# loop: ends on the exact hook framing (same espresso, camera and first two lines as c01 frame 0)
S('c40', 'scrivilo', 'END', [
    WORLD('c40', PIC('k2-e', 'espresso', 640), [[0, C(0, Y - 150, 0, d=600, ry=12, rx=-3)], ['DUR - 0.5', C(0, Y - 150, 0, d=640, ry=4, rx=-4), 'power1.out'], ['DUR', HOOKCAM, 'power2.inOut']]),
    ('<div id="k2-sh" style="position:absolute;inset:0;background:rgba(0,0,0,0.6)"></div>', '    tl.to("#k2-sh", { opacity: 0, duration: 0.3 }, DUR - 0.5);\n'),
    ('<div class="sm" id="k2-s" style="top:420px;font-size:92px">scrivilo nei commenti</div>',
     '    blurIn(tl, "#k2-s", 0.0, 0.15);\n    tl.to("#k2-s", { opacity: 0, duration: 0.15 }, DUR - 0.55);\n'),
    (commentbar('k2', 'il cornetto', 780, dark=False).replace('border:4px solid #d2d2d7', 'border:4px solid #d2d2d7;background:#fff'),
     commentbar_js('k2', 0.05, 0.04)),
    J('    tl.to("#k2-bar", { opacity: 0, duration: 0.15 }, DUR - 0.55);\n'),
    VIG(), KX('k2-k', [(l[0], 'DUR - 0.45', None, None, l[4]) for l in HOOKLINES])],
    fx=[('swipe', 'scrivilo', -0.1, 0.3), ('typing', 'scrivilo', 0.05, 0.3), ('whoosh', 'END', -0.5, 0.3)])

BED = 0.07; ROOT = '#000'
