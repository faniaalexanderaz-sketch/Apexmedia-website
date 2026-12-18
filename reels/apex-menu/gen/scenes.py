# apex-menu: "più piatti metti nel menù, meno ne vendi". The jam study (Iyengar & Lepper 2000: 24 flavours 3% buy, 6 flavours 30%)
# applied to a restaurant menu. Black 3D world, stacked kinetic titles at the top, a 3D object below, a cut every ~1 s,
# mid-roll MOTION call to action, final question and a loop back to the hook framing.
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
        col = col or (INK if pill in (YEL, GRN, '#00e5ff', '#fff') else '#fff'); size = size or _size(txt, pill)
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

def CHIPS(i, text, x, y, bg=YEL, col=INK, rot=-4, size=72):
    """a chip already visible at the first frame of its scene"""
    return (f'<div class="chip" id="{i}" style="left:{x}px;top:{y}px;background:{bg};color:{col};transform:rotate({rot}deg);font-size:{size}px;opacity:1">{text}</div>',
            f'    tl.fromTo("#{i}", {{ scale: 1.15 }}, {{ scale: 1, duration: 0.35, ease: "expo.out" }}, 0);\n')

ESEMPIO = lambda i, t=0.0: CHIP(i, 'ESEMPIO', 70, 1560, t, bg='#fff', col=INK, rot=-4, size=36)
CYA = '#00e5ff'; VIO = '#b388ff'
XA, XB = xmark(640, RED, 60)
def EX(p, x=0, y=60, z=120):
    return obj(p + 'x1', x, y, z, XA, rz=40) + obj(p + 'x2', x, y, z, XB, rz=-40)
def EXJS(p, t):
    return (f'    tl.fromTo("#{p}x1", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.12, ease: "power3.out" }}, {t});\n'
            f'    tl.fromTo("#{p}x2", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.12, ease: "power3.out" }}, {t} + 0.12);\n')

def PCT(i, w=700, size=170, col='#fff'):
    return flat(w, size + 20, f'<div style="text-align:center;font:900 {size}px/{size + 20}px {UB};color:{col};letter-spacing:-0.04em;white-space:nowrap"><span id="{i}">0</span>%</div>')

# objects sit below the kinetic header: camera looks a bit above them, so they land in the middle-lower part of the frame
Y = 60
def cam(y=Y, d0=820, d1=640, ry0=-16, ry1=8, rx0=-6, rx1=-3, ease='power2.out', x0=0, x1=0):
    return [[0, C(x0, y - 150, 0, d=d0, ry=ry0, rx=rx0)], ['DUR', C(x1, y - 150, 0, d=d1, ry=ry1, rx=rx1), ease]]

MENU = lambda p, w=640, x=0, y=Y, z=0, ry=0: obj(p, x, y, z, IMG('menulong', w), ry=ry)
HOOKCAM = C(0, Y - 150, 0, d=760, ry=-10, rx=-5)

# ================================================================ HOOK 0 - 4.33
S('m01', 'start', 'meno', [
    WORLD('m01', MENU('a1-m', 700), [[0, HOOKCAM], ['DUR', C(0, Y - 150, 0, d=560, ry=6, rx=-3), 'power2.out']]),
    J('    tl.fromTo("#a1-m", { scale: 1.12, rotationZ: -3 }, { scale: 1, rotationZ: 0, duration: 0.5, ease: "back.out(2)" }, 0);\n'),
    VIG(), KX('a1-k', [('PIÙ PIATTI', 0, None, None, None, True), ('NEL MENÙ', '«menu» - 0.15')]),
    CHIPS('a1-c', '60 PIATTI', 600, 1180, bg=RED, col='#fff', rot=5, size=62)],
    fx=[('whoosh-cinematic', 'start', 0.0, 0.5), ('impact-bass-1', 'start', 0.0, 0.55), ('flutter', 'start', 0.1, 0.4), ('pop', 'menu', -0.15, 0.4)])

S('m02', 'meno', 'sembra', [
    WORLD('m02', MENU('a2-m', 560) + obj('a2-b', 0, Y + 260, 140, IMG('basket', 300)),
          cam(d0=620, d1=820, ry0=10, ry1=-8, ease='power2.in')),
    J('    tl.to("#a2-m", { scale: 0.7, opacity: 0.45, duration: 0.8, ease: "power2.in" }, 0.1);\n'
      '    tl.fromTo("#a2-b", { y: -600, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "bounce.out" }, 0.05);\n'),
    VIG(), KX('a2-k', [('MENO', 0.0), ('NE VENDI', '«vendi» - 0.12', RED)])],
    fx=[('swipe', 'meno', -0.08, 0.35), ('thud', 'meno', 0.3, 0.35), ('hit', 'vendi', -0.12, 0.45)], ground='w3r')

S('m03', 'sembra', 'aspetta', [
    WORLD('m03', obj('a3-q', 0, Y - 40, 0, extrude('?!', 380, YEL, '#7a5c00', layers=14, step=6)),
          cam(d0=900, d1=560, ry0=-36, ry1=14, ease='expo.out'), fl=False),
    J('    tl.fromTo("#a3-q", { scale: 0.3, rotationZ: 30 }, { scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(2.8)" }, 0);\n'),
    VIG(), KX('a3-k', [('SEMBRA', 0.0), ('ASSURDO?', '«sembra» + 0.25', YEL)])],
    fx=[('glitch', 'sembra', -0.05, 0.35), ('pop', 'sembra', 0.25, 0.4)])

S('m04', 'aspetta', 'se', [
    WORLD('m04', obj('a4-j', 0, Y + 20, 0, IMG('jams24', 620)) + obj('a4-n', 0, Y - 120, 220, flat(520, 220, f'<div style="text-align:center;font:900 190px/220px {UB};color:{CYA};letter-spacing:-0.04em">??%</div>')),
          cam(d0=760, d1=520, ry0=14, ry1=-10)),
    J('    tl.fromTo("#a4-n", { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.4)" }, «numeri» - 0.2);\n'
      '    tl.to("#a4-n", { opacity: 0.4, duration: 0.06, yoyo: true, repeat: 3 }, «numeri» + 0.15);\n'),
    VIG(), KX('a4-k', [('ASPETTA', 0.0), ('I NUMERI', '«numeri» - 0.1', CYA)])],
    fx=[('riser', 'aspetta', 0.0, 0.3), ('counter', 'numeri', -0.2, 0.35), ('glitch', 'numeri', 0.15, 0.3)])

# ================================================================ MOTION call to action 4.33 - 8.29
DIMMENU = lambda s: WORLD(s, MENU(s + '-m', 560), [[0, C(0, Y - 150, 0, d=820, ry=-20, rx=-6)], ['DUR', C(0, Y - 150, 0, d=760, ry=20, rx=-6), 'none']])
SHADE = lambda a=0.55: (f'<div style="position:absolute;inset:0;background:rgba(0,0,0,{a})"></div>', '')
S('m05', 'se', 'video', [
    DIMMENU('m05'), SHADE(0.6),
    ('<div class="sm wsplit" id="b1-s" style="top:300px;font-size:96px">se vuoi sapere</div><div class="sm wsplit" id="b1-s2" style="top:410px;font-size:96px">come creo questi video</div>',
     '    wordsIn(tl, "#b1-s", 0.0, 0.08);\n    wordsIn(tl, "#b1-s2", «sapere» + 0.35, 0.08);\n')],
    fx=[('swoosh', 'se', -0.05, 0.35), ('sparkle', 'sapere', 0.35, 0.3)])

S('m06', 'video', 'commenti', [
    DIMMENU('m06'), SHADE(0.6),
    ('<div class="sm" id="b2-s" style="top:250px;font-size:84px">scrivi</div>', '    blurIn(tl, "#b2-s", «scrivi» - 0.25, 0.2);\n'),
    BIG('b2-t', 'MOTION', 360, '«motion» - 0.05', box=RED, col='#fff', size=130),
    (commentbar('b2', 'MOTION', 780, dark=False).replace('border:4px solid #d2d2d7', 'border:4px solid #d2d2d7;background:#fff'), commentbar_js('b2', '«motion»', 0.07)),
    (keyboard('b2', 1230, dark=False), '    tl.fromTo("#b2-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);\n' + keys_js('b2', 'MOTION', '«motion»', 0.07))],
    css=KBCSS, fx=[('swipe', 'video', -0.1, 0.3), ('hit', 'motion', -0.05, 0.45), ('typing', 'motion', 0.0, 0.3)])

S('m07', 'commenti', 'california', [
    DIMMENU('m07'), SHADE(0.6),
    BIG('b3-t', 'MOTION', 360, 0.0, box=RED, col='#fff', size=130),
    ('<div class="sm" id="b3-s" style="top:600px;font-size:84px">nei commenti</div>', '    blurIn(tl, "#b3-s", 0.0, 0.15);\n'),
    (commentbar('b3', 'MOTION', 780, dark=False).replace('border:4px solid #d2d2d7', 'border:4px solid #d2d2d7;background:#fff').replace('id="b3-ph"', 'id="b3-ph" data-x="1" style="opacity:0"'),
     '    tl.fromTo("#b3-pub", { scale: 1 }, { scale: 1.3, duration: 0.08, yoyo: true, repeat: 1 }, 0.1);\n')],
    fx=[('click', 'commenti', 0.1, 0.45), ('ding', 'commenti', 0.2, 0.35)])

# ================================================================ the jam study 8.29 - 25.60
S('m08', 'california', 'anno', [
    WORLD('m08', obj('c1-w', 0, Y - 60, 0, extrude('USA', 260, '#fff', '#1f6feb', layers=16, step=6)),
          cam(d0=1100, d1=620, ry0=30, ry1=-10, ease='expo.out'), seed=5),
    VIG(), KX('c1-k', [('CALIFORNIA', 0.0, YEL)])],
    fx=[('whoosh-cinematic', 'california', -0.1, 0.4), ('thud', 'california', 0.2, 0.35)])

S('m09', 'anno', 'super', [
    WORLD('m09', obj('c2-y', 0, Y - 60, 0, extrude('2000', 280, '#fff', '#5e60ce', layers=16, step=6)),
          [[0, C(0, Y - 210, 0, d=1300, ry=-30, rx=-6)], [0.3, C(0, Y - 210, 0, d=600, ry=-4, rx=-2), 'expo.out'], ['DUR', C(0, Y - 210, 0, d=540, ry=10, rx=-2), 'none']], fl=False),
    VIG(), KX('c2-k', [('ANNO', 0.0)])],
    fx=[('swoosh', 'anno', -0.1, 0.35), ('stamp', 'anno', 0.25, 0.4)])

S('m10', 'super', 'banco', [
    WORLD('m10', obj('c3-b', 0, Y + 20, 0, IMG('basket', 520)), cam(d0=700, d1=520, ry0=-20, ry1=10)),
    J('    tl.fromTo("#c3-b", { y: -800, rotationZ: -20 }, { y: 0, rotationZ: 0, duration: 0.42, ease: "bounce.out" }, 0);\n'),
    VIG(), KX('c3-k', [('UN', 0.0), ('SUPERMERCATO', 0.2, CYA)])],
    fx=[('swipe', 'super', -0.1, 0.3), ('thud', 'super', 0.35, 0.4), ('pop', 'super', 0.2, 0.3)])

S('m11', 'banco', 'giorno', [
    WORLD('m11', obj('c4-j', 0, Y + 20, 0, IMG('jams24', 680)), cam(d0=860, d1=600, ry0=18, ry1=-8)),
    J('    tl.fromTo("#c4-j", { scale: 0.4, rotationY: -70 }, { scale: 1, rotationY: 0, duration: 0.45, ease: "back.out(1.6)" }, 0);\n'),
    VIG(), KX('c4-k', [('UN BANCO DI', 0.0), ('MARMELLATE', '«marmellate» - 0.05', VIO)])],
    fx=[('whoosh', 'banco', -0.05, 0.3), ('clink', 'banco', 0.3, 0.35), ('pop', 'marmellate', -0.05, 0.35)])

S('m12', 'giorno', 'altro', [
    WORLD('m12', obj('c5-j', -120, Y + 40, 0, IMG('jams24', 600)) + obj('c5-n', 260, Y - 160, 200, extrude('24', 260, YEL, '#7a5c00', layers=14, step=6)),
          cam(d0=740, d1=560, ry0=-14, ry1=10)),
    J('    tl.fromTo("#c5-n", { scale: 0.2, rotationZ: -40, opacity: 0 }, { scale: 1, rotationZ: 0, opacity: 1, duration: 0.3, ease: "back.out(2.6)" }, «v24» - 0.15);\n'),
    VIG(), KX('c5-k', [('UN GIORNO', 0.0), ('24 GUSTI', '«v24» - 0.1', YEL)])],
    fx=[('swipe', 'giorno', -0.1, 0.3), ('hit', 'v24', -0.15, 0.4), ('clink', 'v24', 0.1, 0.3)])

S('m13', 'altro', 'con', [
    WORLD('m13', obj('c6-j', -120, Y + 40, 0, IMG('jams6', 520)) + obj('c6-n', 250, Y - 160, 200, extrude('6', 300, GRN, '#0d5a26', layers=14, step=6)),
          cam(d0=740, d1=560, ry0=14, ry1=-10)),
    J('    tl.fromTo("#c6-j", { rotationY: 180, scale: 0.5 }, { rotationY: 0, scale: 1, duration: 0.4, ease: "back.out(1.6)" }, 0);\n'
      '    tl.fromTo("#c6-n", { scale: 0.2, rotationZ: 40, opacity: 0 }, { scale: 1, rotationZ: 0, opacity: 1, duration: 0.3, ease: "back.out(2.6)" }, «sei» - 0.15);\n'),
    VIG(), KX('c6-k', [('UN ALTRO GIORNO', 0.0), ('6 GUSTI', '«sei» - 0.1', GRN)])],
    fx=[('swipe', 'altro', -0.1, 0.3), ('hit', 'sei', -0.15, 0.4)], ground='w3g')

S('m14', 'con', 'fermano', [
    WORLD('m14', obj('c7-j', 0, Y + 30, 0, IMG('jams24', 640)) + obj('c7-n', 0, Y - 230, 180, extrude('24', 200, YEL, '#7a5c00', layers=10, step=5)),
          cam(d0=600, d1=760, ry0=-8, ry1=12, ease='power1.inOut')),
    J('    tl.fromTo("#c7-n", { y: -300, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "back.out(2)" }, 0.05);\n'),
    VIG(), KX('c7-k', [('CON 24', 0.0, YEL)])],
    fx=[('whoosh', 'con', -0.05, 0.3), ('pop', 'con', 0.1, 0.3)])

S('m15', 'fermano', 'compra', [
    WORLD('m15', crowd('c8-p', n=10, w=150, dx=180, dy=300, y0=-80), cam(y=60, d0=520, d1=380, ry0=16, ry1=-8), fl=False),
    J(''.join(f'    tl.fromTo("#c8-p{k}", {{ y: -500, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.3, ease: "back.out(2)" }}, {0.05 + k * 0.06:.2f});\n' for k in range(10))),
    VIG(), KX('c8-k', [('SI FERMANO', 0.0), ('IN TANTI', '«fermano» + 0.55', CYA)])],
    fx=[('crowd', 'fermano', 0.0, 0.3)] + [('pop', 'fermano', 0.05 + k * 0.12, 0.2) for k in range(5)] + [('hit', 'fermano', 0.55, 0.3)])

S('m16', 'compra', 'con6', [
    WORLD('m16', obj('c9-bar', 0, 430, 0, bar(360, 60, 300, RED, '#7a1520', '#ff6b7a', '')) + obj('c9-l', 0, Y - 120, 0, PCT('c9-n', col=RED)),
          cam(d0=900, d1=640, ry0=24, ry1=-12)),
    J('    tl.fromTo("#c9-bar", { scaleY: 0.05 }, { scaleY: 1, duration: 0.4, ease: "back.out(1.3)" }, «tre» - 0.4);\n'
      '    count(tl, "#c9-n", 0, 3, «tre» - 0.4, 0.4);\n'),
    VIG(), KX('c9-k', [('MA COMPRA', 0.0), ('SOLO IL 3%', '«tre» - 0.12', RED)])],
    fx=[('swipe', 'compra', -0.1, 0.3), ('counter', 'tre', -0.4, 0.35), ('stamp', 'tre', -0.12, 0.45)], ground='w3r')

S('m17', 'con6', 'trenta', [
    WORLD('m17', obj('d1-j', 0, Y + 30, 0, IMG('jams6', 600)), cam(d0=760, d1=540, ry0=-20, ry1=10)),
    J('    tl.fromTo("#d1-j", { y: -800 }, { y: 0, duration: 0.4, ease: "bounce.out" }, 0);\n'),
    VIG(), KX('d1-k', [('CON 6', 0.0, GRN)])],
    fx=[('swipe', 'con6', -0.1, 0.3), ('thud', 'con6', 0.3, 0.35)], ground='w3g')

S('m18', 'trenta', 'dieci', [
    WORLD('m18', obj('d2-a', -220, 430, 0, bar(260, 60, 260, '#3a3a40', '#222', '#555', '')) + obj('d2-b', 220, 430, 0, bar(260, 600, 260, GRN, '#1a8a3a', '#7dffa4', ''))
          + obj('d2-l', 220, -340, 40, PCT('d2-n', 520, 150, GRN)),
          cam(y=110, d0=1000, d1=820, ry0=-20, ry1=10)),
    J('    tl.fromTo("#d2-b", { scaleY: 0.1 }, { scaleY: 1, duration: 0.45, ease: "back.out(1.6)" }, 0.0);\n'
      '    count(tl, "#d2-n", 3, 30, 0.0, 0.45);\n'),
    VIG(), KX('d2-k', [('COMPRA IL 30%', 0.0, GRN)])],
    fx=[('counter', 'trenta', 0.0, 0.35), ('cash', 'trenta', 0.3, 0.45)], ground='w3g')

S('m19', 'dieci', 'troppa', [
    WORLD('m19', obj('d3-x', 0, Y - 60, 0, extrude('×10', 330, YEL, '#7a5c00', layers=16, step=6)),
          cam(d0=1000, d1=520, ry0=34, ry1=-12, ease='expo.out'), fl=False),
    J('    tl.fromTo("#d3-x", { scale: 0.3 }, { scale: 1, duration: 0.3, ease: "back.out(2.6)" }, 0);\n'),
    VIG(), KX('d3-k', [('10 VOLTE', 0.0), ('TANTO', '«volte» + 0.25', YEL)])],
    fx=[('impact-bass-1', 'dieci', 0.0, 0.4), ('hit', 'volte', 0.25, 0.35)])

S('m20', 'troppa', 'ora', [
    WORLD('m20', obj('d4-j', 0, Y + 30, 0, IMG('jams24', 660)) + EX('d4', 0, Y + 30, 140), cam(d0=640, d1=820, ry0=10, ry1=-10)),
    J(EXJS('d4', '«blocca» - 0.15') + '    tl.fromTo("#d4-j", { x: 0 }, { x: 0, duration: 0.01 }, 0);\n'),
    VIG(), KX('d4-k', [('TROPPA SCELTA', 0.0), ('BLOCCA', '«blocca» - 0.1', RED)])],
    fx=[('swipe', 'troppa', -0.1, 0.3), ('stamp', 'blocca', -0.15, 0.45), ('tear', 'blocca', 0.0, 0.3)], ground='w3r')

# ================================================================ your menu 25.60 - 39.00 (illustration: ESEMPIO)
S('m21', 'ora', 'sessanta', [
    WORLD('m21', MENU('e1-m', 640), cam(d0=900, d1=640, ry0=-24, ry1=6)),
    J('    tl.fromTo("#e1-m", { rotationY: -90, scale: 0.6 }, { rotationY: 0, scale: 1, duration: 0.45, ease: "back.out(1.5)" }, 0);\n'),
    VIG(), KX('e1-k', [('ORA PENSA AL', 0.0), ('TUO MENÙ', '«menu2» - 0.15', YEL)]), ESEMPIO('e1-e', 0.1)],
    fx=[('whoosh-cinematic', 'ora', -0.1, 0.35), ('flutter', 'ora', 0.15, 0.35), ('pop', 'menu2', -0.15, 0.35)])

S('m22', 'sessanta', 'cliente', [
    WORLD('m22', MENU('e2-m', 560, -120) + obj('e2-n', 230, Y - 180, 220, extrude('60', 280, RED, '#6e0f18', layers=14, step=6)),
          cam(d0=700, d1=560, ry0=16, ry1=-10)),
    J('    tl.fromTo("#e2-n", { scale: 0.2, rotationZ: 30 }, { scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(2.6)" }, 0);\n'),
    VIG(), KX('e2-k', [('60 PIATTI', 0.0, RED)]), ESEMPIO('e2-e', 0.0)],
    fx=[('hit', 'sessanta', 0.0, 0.45), ('flutter', 'sessanta', 0.1, 0.3)], ground='w3r')

S('m23', 'cliente', 'confonde', [
    WORLD('m23', obj('e3-p', -220, Y + 120, 0, person(GREY, 300)) + MENU('e3-m', 440, 180, Y, 120, ry=-14),
          cam(d0=760, d1=600, ry0=-14, ry1=10)),
    VIG(), KX('e3-k', [('IL CLIENTE', 0.0), ('LEGGE…', '«cliente» + 0.45', '#fff')]), ESEMPIO('e3-e', 0.0)],
    fx=[('swipe', 'cliente', -0.1, 0.3), ('flutter', 'cliente', 0.4, 0.3)])

QS = ''.join(obj(f'e4-q{k}', x, y, z, extrude('?', 150, VIO, '#4a2a8a', layers=8, step=5), rz=r) for k, (x, y, z, r) in enumerate([(-260, Y - 200, 100, -14), (240, Y - 240, 60, 12), (0, Y - 330, 160, 0)]))
S('m24', 'confonde', 'fine', [
    WORLD('m24', obj('e4-p', 0, Y + 120, 0, person(GREY, 320)) + QS, cam(d0=720, d1=540, ry0=18, ry1=-12)),
    J(''.join(f'    tl.fromTo("#e4-q{k}", {{ scale: 0, rotationZ: -60 }}, {{ scale: 1, rotationZ: 0, duration: 0.25, ease: "back.out(3)" }}, {0.05 + k * 0.12:.2f});\n' for k in range(3))),
    VIG(), KX('e4-k', [('SI CONFONDE', 0.0, VIO)]), ESEMPIO('e4-e', 0.0)],
    fx=[('glitch', 'confonde', -0.05, 0.3)] + [('pop', 'confonde', 0.05 + k * 0.12, 0.25) for k in range(3)], ground='w3r')

S('m25', 'fine', 'venti', [
    WORLD('m25', obj('e5-p', 0, Y + 30, 0, IMG('pasta', 560)), cam(d0=820, d1=560, ry0=-20, ry1=8, rx0=-16, rx1=-8)),
    J('    tl.fromTo("#e5-p", { rotationZ: -180, scale: 0.4 }, { rotationZ: 0, scale: 1, duration: 0.45, ease: "back.out(1.4)" }, 0.1);\n'),
    VIG(), KX('e5-k', [('E ORDINA', 0.0), ('IL SOLITO', '«solito» - 0.12', '#fff')]), ESEMPIO('e5-e', 0.0)],
    fx=[('swoosh', 'fine', 0.0, 0.3), ('clink', 'fine', 0.5, 0.3), ('pop', 'solito', -0.12, 0.3)])

S('m26', 'venti', 'sceglie', [
    WORLD('m26', obj('e6-m', -150, Y + 40, 0, IMG('menulong', 360)) + obj('e6-n', 220, Y - 160, 200, extrude('20', 280, GRN, '#0d5a26', layers=14, step=6)),
          cam(d0=760, d1=560, ry0=14, ry1=-10)),
    J('    tl.fromTo("#e6-m", { scale: 1.7, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.35, ease: "power3.out" }, 0);\n'
      '    tl.fromTo("#e6-n", { scale: 0.2 }, { scale: 1, duration: 0.3, ease: "back.out(2.6)" }, 0.05);\n'),
    VIG(), KX('e6-k', [('CON 20 PIATTI', 0.0, GRN)]), ESEMPIO('e6-e', 0.0)],
    fx=[('whoosh', 'venti', -0.05, 0.35), ('ding', 'venti', 0.1, 0.4)], ground='w3g')

S('m27', 'sceglie', 'tavolo', [
    WORLD('m27', obj('e7-c', 0, Y + 40, 0, IMG('cloche', 560)) + obj('e7-b', 0, Y - 170, 160, extrude('⚡', 200, YEL, '#7a5c00', layers=8, step=5)),
          cam(d0=700, d1=520, ry0=-18, ry1=10, ease='expo.out')),
    J('    tl.fromTo("#e7-b", { scale: 0, rotationZ: -40 }, { scale: 1, rotationZ: 0, duration: 0.25, ease: "back.out(3)" }, «sceglie» + 0.35);\n'),
    VIG(), KX('e7-k', [('SCEGLIE', 0.0), ('PRIMA', '«sceglie» + 0.4', GRN)]), ESEMPIO('e7-e', 0.0)],
    fx=[('swipe', 'sceglie', -0.1, 0.3), ('ding', 'sceglie', 0.4, 0.35)], ground='w3g')

S('m28', 'tavolo', 'cucina', [
    WORLD('m28', obj('e8-p', 0, Y + 40, 0, IMG('pasta', 520)), cam(d0=640, d1=760, ry0=10, ry1=-6, rx0=-14, rx1=-8)),
    J('    tl.to("#e8-p", { x: 1100, rotationZ: 40, duration: 0.35, ease: "power3.in" }, «libera» + 0.25);\n'),
    VIG(), KX('e8-k', [('IL TAVOLO', 0.0), ('SI LIBERA', '«libera» - 0.05', CYA)]), ESEMPIO('e8-e', 0.0)],
    fx=[('swipe', 'tavolo', -0.1, 0.3), ('whoosh-short', 'libera', 0.25, 0.4), ('pop', 'libera', -0.05, 0.3)])

S('m29', 'cucina', 'quei', [
    WORLD('m29', obj('e9-b', 0, Y + 40, 0, IMG('bin', 480)) + EX('e9', 0, Y + 40, 140), cam(d0=760, d1=560, ry0=-16, ry1=10)),
    J(EXJS('e9', '«sprechi» - 0.1')),
    VIG(), KX('e9-k', [('IN CUCINA', 0.0), ('SPRECHI MENO', '«sprechi» - 0.05', GRN)]), ESEMPIO('e9-e', 0.0)],
    fx=[('swipe', 'cucina', -0.1, 0.3), ('stamp', 'sprechi', -0.1, 0.4)], ground='w3g')

S('m30', 'quei', 'meglio', [
    WORLD('m30', obj('f1-p', 0, Y + 70, 0, IMG('pasta', 500)) + obj('f1-c', 0, Y - 10, 40, IMG('cloche', 540)),
          cam(d0=760, d1=580, ry0=12, ry1=-8, rx0=-12, rx1=-8)),
    J('    tl.to("#f1-c", { y: -700, rotationZ: 18, opacity: 0, duration: 0.5, ease: "power3.in" }, 0.6);\n'),
    VIG(), KX('f1-k', [('E QUEI 20', 0.0)]), ESEMPIO('f1-e', 0.0)],
    fx=[('whoosh', 'quei', -0.05, 0.3), ('hinge', 'quei', 0.6, 0.35), ('sparkle', 'quei', 0.9, 0.3)])

S('m31', 'meglio', 'non', [
    WORLD('m31', obj('f2-p', 0, Y + 40, 0, IMG('pasta', 600)), cam(d0=560, d1=440, ry0=-10, ry1=10, rx0=-14, rx1=-10, ease='expo.out')),
    VIG(), KX('f2-k', [('LI FAI', 0.0), ('MEGLIO', 0.15, YEL)])],
    fx=[('sparkle', 'meglio', 0.0, 0.35), ('hit', 'meglio', 0.15, 0.35)])

# ================================================================ the rule + question 39.00 - END
S('m32', 'non', 'devi', [
    WORLD('m32', MENU('g1-m', 560) + EX('g1', 0, Y, 140), cam(d0=820, d1=600, ry0=20, ry1=-10)),
    J(EXJS('g1', '«offrire» - 0.1')),
    VIG(), KX('g1-k', [('NON DEVI', 0.0), ('OFFRIRE TUTTO', '«offrire» - 0.1', RED)])],
    fx=[('swipe', 'non', -0.1, 0.3), ('stamp', 'offrire', -0.1, 0.45)], ground='w3r')

S('m33', 'devi', 'quanti', [
    WORLD('m33', obj('g2-j', 0, Y + 30, 0, IMG('jams6', 560)), cam(d0=820, d1=560, ry0=-20, ry1=8)),
    J('    tl.fromTo("#g2-j", { scale: 0.5, rotationY: 90 }, { scale: 1, rotationY: 0, duration: 0.4, ease: "back.out(1.6)" }, 0);\n'),
    VIG(), KX('g2-k', [('DEVI AIUTARE', 0.0), ('A SCEGLIERE', '«scegliere» - 0.1', GRN)])],
    fx=[('whoosh', 'devi', -0.05, 0.3), ('ding', 'scegliere', -0.1, 0.45)], ground='w3g')

S('m34', 'quanti', 'menu3', [
    WORLD('m34', MENU('g3-m', 520, -150) + obj('g3-q', 230, Y - 160, 200, extrude('?', 300, YEL, '#7a5c00', layers=14, step=6)),
          cam(d0=700, d1=560, ry0=14, ry1=-12)),
    J('    tl.fromTo("#g3-q", { scale: 0, rotationZ: -50 }, { scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(3)" }, 0.1);\n'),
    VIG(), KX('g3-k', [('QUANTI PIATTI', 0.0)])],
    fx=[('swipe', 'quanti', -0.1, 0.3), ('pop', 'quanti', 0.1, 0.35)])

S('m35', 'menu3', 'scrivilo', [
    WORLD('m35', MENU('g4-m', 560), cam(d0=640, d1=520, ry0=-10, ry1=10)),
    VIG(), KX('g4-k', [('HA IL TUO', 0.0), ('MENÙ?', 0.12, YEL)])],
    fx=[('hit', 'menu3', 0.12, 0.4)])

S('m36', 'scrivilo', 'commenti2', [
    DIMMENU('m36'), SHADE(0.55),
    ('<div class="sm" id="g5-s" style="top:300px;font-size:92px">scrivilo nei commenti</div>', '    blurIn(tl, "#g5-s", 0.0, 0.15);\n'),
    (commentbar('g5', '20 piatti', 780, dark=False).replace('border:4px solid #d2d2d7', 'border:4px solid #d2d2d7;background:#fff'), commentbar_js('g5', 0.0, 0.035))],
    fx=[('swipe', 'scrivilo', -0.1, 0.3), ('typing', 'scrivilo', 0.1, 0.3)])

# loop: ends on the exact hook framing (same object, camera and header as m01 frame 0)
S('m37', 'commenti2', 'END', [
    WORLD('m37', MENU('g6-m', 700), [[0, C(0, Y - 150, 0, d=600, ry=10, rx=-3)], ['DUR', HOOKCAM, 'power2.inOut']]),
    J('    tl.fromTo("#g6-m", { scale: 0.85 }, { scale: 1, duration: 0.5, ease: "power2.out" }, 0);\n'
      '    tl.fromTo("#g6-c", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.4)" }, DUR - 0.5);\n'
),
    VIG(), KX('g6-k', [('PIÙ PIATTI', 'DUR - 0.45')]),
    ('<div class="chip" id="g6-c" style="left:600px;top:1180px;background:#e63946;color:#fff;transform:rotate(5deg);font-size:62px;opacity:0">60 PIATTI</div>', '')],
    fx=[('click', 'commenti2', 0.05, 0.4), ('whoosh', 'commenti2', 0.2, 0.3)])

BED = 0.07; ROOT = '#000'
