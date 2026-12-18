# apex-stelle: "a shop with 5 perfect stars sells less than one with 4.7" (Spiegel Research Center, Northwestern University, 2017).
# Black 3D world, stacked kinetic titles in the top third (one keyword in a pill), 3D renders in the middle, a cut every ~1 s,
# MOTION call to action at 6.6 s, a closing question and a loop back to the opening frame.
import re
from head import *

CYAN = '#00e5ff'; LIL = '#b388ff'

# ---------------------------------------------------------------- titles: stacked lines, each with its own entry time
def fit(t, pill):
    n = len(re.sub(r'<[^>]+>', '', t))
    return int(min(124 if pill else 104, (860 if pill else 940) / (0.86 * max(n, 1))))

def TX(i, lines, top=190, ts=None, step=0.12, vis=False, size=None):
    html = [f'<div id="{i}" style="position:absolute;left:60px;right:60px;top:{top}px;display:flex;flex-direction:column;align-items:center;gap:12px">']
    js = ''
    for k, ln in enumerate(lines):
        if isinstance(ln, str): ln = (ln,)
        txt, pill, col = (list(ln) + [None, None])[:3]
        col = col or (('#fff' if pill == RED else INK) if pill else '#fff')
        sz = size or fit(txt, pill)
        st = f'background:{pill};padding:6px 26px 14px;border-radius:20px;' if pill else 'text-shadow:0 6px 30px rgba(0,0,0,0.85);'
        html.append(f'<div id="{i}-{k}" style="{st}font:900 {sz}px/1.04 Unbounded;letter-spacing:-0.02em;text-transform:uppercase;color:{col};text-align:center;white-space:nowrap;opacity:{1 if vis else 0}">{txt}</div>')
        t = ts[k] if ts else f'{k * step:.2f}'
        if vis:
            js += f'    tl.fromTo("#{i}-{k}", {{ scale: 1.12 }}, {{ scale: 1, duration: 0.35, ease: "expo.out" }}, {t});\n'
        else:
            js += f'    tl.fromTo("#{i}-{k}", {{ opacity: 0, y: 80, scale: 1.4, filter: "blur(16px)" }}, {{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.17, ease: "power4.out" }}, {t});\n'
        if pill:
            js += f'    shake(tl, "#{i}-{k}", {t} + 0.17, 9);\n'
    html.append('</div>')
    return (''.join(html), js)

# ---------------------------------------------------------------- props
SH = round(720 / 713, 4)
def _star(sw, grey=False):
    f = 'filter:grayscale(1) brightness(0.35)' if grey else 'filter:drop-shadow(0 0 16px rgba(255,196,0,0.55))'
    return f'<img src="assets/img/star.png" style="display:block;width:{sw}px;height:{round(sw * SH)}px;{f}">'
def STARS(v, sw=96, gap=10):
    """a row of five stars filled up to v (4.7 shows the fifth star 70% gold)"""
    full = int(v + 1e-6); fr = round(v - full, 3); h = round(sw * SH); cells = []
    for k in range(5):
        if k < full: cells.append(f'<div style="width:{sw}px;height:{h}px">{_star(sw)}</div>')
        elif k == full and fr > 0:
            cells.append(f'<div style="position:relative;width:{sw}px;height:{h}px">{_star(sw, True)}'
                         f'<div style="position:absolute;left:0;top:0;width:{round(fr * sw)}px;height:{h}px;overflow:hidden">{_star(sw)}</div></div>')
        else: cells.append(f'<div style="width:{sw}px;height:{h}px">{_star(sw, True)}</div>')
    W = 5 * sw + 4 * gap
    return flat(W, h, f'<div style="display:flex;gap:{gap}px">{"".join(cells)}</div>')

def TAG(text, bg=YEL, col=INK, size=64):
    n = len(re.sub(r'<[^>]+>', '', text)); w = int(n * size * 0.8 + 70); h = size + 44
    return flat(w, h, f'<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:900 {size}px/1 {UB};color:{col};letter-spacing:-0.02em">{text}</div>',
                f'background:{bg};border-radius:22px;box-shadow:0 20px 50px rgba(0,0,0,0.5)')

def CARD(name, stars, text, w=760, h=330):
    s = ''.join(f'<span style="color:{GOLD if k < stars else "#3a3a40"}">★</span>' for k in range(5))
    return flat(w, h, f'<div style="position:absolute;left:40px;top:34px;display:flex;align-items:center;gap:20px"><i style="width:74px;height:74px;border-radius:50%;background:linear-gradient(135deg,#5ec8ff,#b388ff)"></i>'
                      f'<div><div style="font:700 38px/1.1 {SF};color:#111">{name}</div><div style="font:400 46px/1 {SF};letter-spacing:4px">{s}</div></div></div>'
                      f'<div style="position:absolute;left:40px;right:40px;top:160px;font:500 38px/1.3 {SF};color:#333">{text}</div>',
                f'background:#fff;border-radius:34px;box-shadow:0 30px 80px rgba(0,0,0,0.6)')

def REPLY(text, w=700, h=190):
    return flat(w, h, f'<div style="position:absolute;left:34px;top:24px;font:700 30px/1 {SF};color:#0a3d1c">Risposta del titolare</div>'
                      f'<div style="position:absolute;left:34px;right:34px;top:72px;font:500 36px/1.3 {SF};color:#06210f">{text}</div>',
                f'background:{GRN};border-radius:30px;box-shadow:0 24px 60px rgba(0,0,0,0.5)')

SHOP = lambda p, x=0, y=-40, z=0, w=400, ry=0: obj(p, x, y, z, IMG('shop', w), ry=ry)
def HOOKW(p):
    """the opening frame: two shops, 5,0 on the left, 4,7 on the right"""
    return (SHOP(f'{p}-a', -250, -60, 0, 390) + SHOP(f'{p}-b', 250, -60, 0, 390)
            + obj(f'{p}-ra', -250, 230, 40, STARS(5.0, 62, 6)) + obj(f'{p}-rb', 250, 230, 40, STARS(4.7, 62, 6))
            + obj(f'{p}-ca', -250, 350, 60, TAG('5,0', '#fff', INK, 70)) + obj(f'{p}-cb', 250, 350, 60, TAG('4,7', GRN, INK, 70)))
HOOKC = C(0, 60, 0, d=470, ry=0, rx=-4)

def BARS(p, peak=True):
    """purchase likelihood by rating: rises to 4,7, falls toward 5,0 (shape from the study, heights illustrative)"""
    spec = [(-330, 230, '3,0', '#4a4a52', '#2a2a30', '#6a6a72'), (-110, 430, '4,0', '#4a4a52', '#2a2a30', '#6a6a72'),
            (110, 620, '4,7', GRN, '#1a8a3a', '#7dffa4'), (330, 330, '5,0', RED, '#7a1620', '#ff7b86')]
    return ''.join(obj(f'{p}-b{k}', x, 330, 0, bar(180, h, 180, c, s, t, lab)) for k, (x, h, lab, c, s, t) in enumerate(spec))

def SC(sid, k0, k1, world, K, title, fx, ground='w3', extra=(), js='', fl=True, css='', tin=None, tout=None, pts=60):
    parts = [WORLD(sid, world, K, fl=fl, pts=pts)]
    if js: parts.append(J(js))
    parts += [VIG()] + list(extra) + ([title] if title else [])
    S(sid, k0, k1, parts, fx=fx, ground=ground, css=css, tin=tin, tout=tout)

SPIN = lambda sel, t=0.0, d=0.5: f'    tl.fromTo("{sel}", {{ rotationY: -200, scale: 0.4 }}, {{ rotationY: 0, scale: 1, duration: {d}, ease: "back.out(1.6)" }}, {t});\n'
DROP = lambda sel, t=0.0: f'    tl.fromTo("{sel}", {{ y: -900, rotationZ: -20 }}, {{ y: 0, rotationZ: 0, duration: 0.42, ease: "bounce.out" }}, {t});\n'
POP = lambda sel, t=0.0: f'    tl.fromTo("{sel}", {{ scale: 0 }}, {{ scale: 1, duration: 0.3, ease: "back.out(2.6)" }}, {t});\n'
FLOAT = lambda sel: f'    tl.fromTo("{sel}", {{ y: 0 }}, {{ y: -24, duration: DUR, ease: "sine.inOut" }}, 0);\n'

# ================================================================ HOOK 0 - 6.64
SC('s01', 'start', 'stelle', HOOKW('h1'), [[0, C(0, 60, 0, d=520, ry=-6, rx=-4)], ['DUR', HOOKC, 'power2.out']],
   TX('h1-t', ['5 stelle perfette', ('vende meno', RED)], top=210, vis=True),
   [('impact-bass-1', 'start', 0.0, 0.5), ('whoosh-cinematic', 'start', 0.0, 0.4), ('sparkle', 'start', 0.15, 0.3)])

SC('s02', 'stelle', 'vende', obj('h2-r', 0, 0, 0, STARS(5.0, 150, 12)),
   [[0, C(0, 0, 0, d=700, ry=-24, rx=-6)], ['DUR', C(0, 0, 0, d=480, ry=10, rx=-2), 'power2.out']],
   TX('h2-t', ['un negozio con', ('5 stelle', YEL), 'perfette'], ts=['0', '0.1', '«stelle» - «stelle» + 0.35'.replace('«stelle» - «stelle» + ', '')]),
   [('sparkle', 'stelle', 0.0, 0.35), ('hit', 'stelle', 0.1, 0.3)],
   js=''.join(f'    tl.fromTo("#h2-r", {{ rotationX: 70, scale: 0.6 }}, {{ rotationX: 0, scale: 1, duration: 0.4, ease: "back.out(1.6)" }}, 0);\n' for _ in [0]))

SC('s03', 'vende', 'quattro', SHOP('h3-s', 0, -40, 0, 520) + obj('h3-r', 0, 300, 60, STARS(5.0, 80, 8)),
   [[0, C(0, 40, 0, d=380, ry=14, rx=-4)], ['DUR', C(0, 40, 0, d=600, ry=-6, rx=-2), 'power2.in']],
   TX('h3-t', ['vende', ('meno', RED)], ts=['0', '«vende» + 0.3 - «vende»'.replace(' - «vende»', '').replace('«vende» + ', '')]),
   [('thud', 'vende', 0.0, 0.4), ('glitch', 'vende', 0.25, 0.3)], ground='w3r',
   js='    tl.to("#h3-s", { filter: "grayscale(1) brightness(0.5)", duration: 0.3 }, 0.3);\n')

SC('s04', 'quattro', 'non', obj('h4-n', 0, -60, 0, extrude('4,7', 330, GRN, '#0d5a26', layers=16, step=6)) + obj('h4-r', 0, 230, 60, STARS(4.7, 110, 10)),
   [[0, C(0, 40, 0, d=900, ry=-34, rx=-4)], ['DUR', C(0, 40, 0, d=520, ry=10, rx=-2), 'expo.out']],
   TX('h4-t', ['di uno con', ('4,7', GRN)]),
   [('swoosh', 'quattro', -0.05, 0.35), ('ding', 'quattro', 0.3, 0.35)], ground='w3g',
   js='    tl.fromTo("#h4-n", { scale: 0.3, rotationZ: -20 }, { scale: 1, rotationZ: 0, duration: 0.35, ease: "back.out(2.4)" }, 0);\n')

SC('s05', 'non', 'studio', obj('h5-s', 0, -20, 0, IMG('star', 460, glow='rgba(255,196,0,0.5)')),
   [[0, C(0, -20, 0, d=520, ry=20, rx=-4)], ['DUR', C(0, -20, 0, d=380, ry=-12, rx=-2), 'power2.inOut']],
   TX('h5-t', ['non è un', ('errore', YEL)], ts=['0', '«non» + 0.35 - «non»'.replace(' - «non»', '').replace('«non» + ', '')]),
   [('whoosh', 'non', -0.05, 0.3), ('hit', 'non', 0.35, 0.3)], fl=False,
   js='    tl.fromTo("#h5-s", { rotationY: -360 }, { rotationY: 0, duration: 0.9, ease: "power3.out" }, 0);\n')

SC('s06', 'studio', 'se', obj('h6-p', 0, -10, 0, IMG('review', 360)),
   [[0, C(0, -10, 0, d=600, ry=-20, rx=-4)], ['DUR', C(0, -10, 0, d=430, ry=8, rx=-2), 'power2.out']],
   TX('h6-t', ["è uno", ('studio', CYAN)]),
   [('pop', 'studio', 0.0, 0.35), ('stamp', 'studio', 0.12, 0.35)], fl=False, js=SPIN('#h6-p'))

# ================================================================ MOTION call to action 6.64 - 10.24 (hook dim behind)
DIM = ('<div style="position:absolute;inset:0;background:rgba(0,0,0,0.62)"></div>', '')
SER_L = lambda i, txt, top, t=0.0: (f'<div class="sm" id="{i}" style="top:{top}px;font-size:92px;opacity:0">{txt}</div>',
                                   f'    tl.fromTo("#{i}", {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: 0.25, ease: "power2.out" }}, {t});\n')
S('s07', 'se', 'creo', [WORLD('s07', HOOKW('m1'), [[0, C(0, 60, 0, d=470, rx=-4)], ['DUR', C(0, 60, 0, d=560, ry=-8, rx=-4), 'none']]), VIG(), DIM,
                        SER_L('m1-s', 'se vuoi sapere', 330, 0.0)],
  fx=[('click-soft', 'se', 0.0, 0.35), ('riser', 'se', 0.1, 0.2)], tout='N')
S('s08', 'creo', 'scrivi', [WORLD('s08', HOOKW('m2'), [[0, C(0, 60, 0, d=560, ry=-8, rx=-4)], ['DUR', C(0, 60, 0, d=640, ry=-14, rx=-4), 'none']]), VIG(), DIM,
                            SER_L('m2-s', 'come creo questi video', 330, 0.0)],
  fx=[('click-soft', 'creo', 0.0, 0.35)], tout='N')
S('s09', 'scrivi', 'north', [WORLD('s09', HOOKW('m3'), [[0, C(0, 60, 0, d=1500, ry=-14, rx=-4)], ['DUR', C(0, 60, 0, d=1600, ry=-18, rx=-4), 'none']]), VIG(), DIM,
                             SER_L('m3-s', 'scrivi', 200, 0.0),
                             BIG('m3-w', 'MOTION', 310, '«motion» - «scrivi» - 0.05'.replace('«motion» - «scrivi»', '0.34'), box=RED, size=170),
                             (commentbar('m3', 'MOTION', 650, dark=True), commentbar_js('m3', 0.4, 0.07)),
                             (keyboard('m3', 1230, dark=True), '    tl.fromTo("#m3-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);\n' + keys_js('m3', 'MOTION', 0.4, 0.07)
                              + '    tl.fromTo("#m3-pub", { scale: 1 }, { scale: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, 1.0);\n')],
  css=KBCSS, fx=[('hit', 'motion', -0.05, 0.4), ('typing', 'motion', 0.05, 0.3), ('click', 'scrivi', 1.0, 0.4)])

# ================================================================ the study 10.24 - 15.14
NW = flat(780, 400, f'<div style="position:absolute;left:44px;top:46px;font:500 30px/1 {UB};letter-spacing:0.18em;color:rgba(255,255,255,0.7)">STUDIO</div>'
                    f'<div style="position:absolute;left:44px;right:44px;top:100px;font:900 64px/1.05 {UB};color:#fff;letter-spacing:-0.02em">NORTHWESTERN<br>UNIVERSITY</div>'
                    f'<div style="position:absolute;left:44px;top:290px;font:italic 400 54px/1 {SER};color:#e8dcff">Spiegel Research Center</div>',
          'background:linear-gradient(135deg,#4e2a84,#2a1448);border-radius:36px;box-shadow:0 30px 90px rgba(0,0,0,0.7)')
SC('s10', 'north', 'anno', obj('a1-c', 0, -20, 0, NW),
   [[0, C(0, -20, 0, d=700, ry=-22, rx=-4)], ['DUR', C(0, -20, 0, d=470, ry=8, rx=-2), 'power2.out']],
   TX('a1-t', ['northwestern', ('university', LIL)], ts=['0', '«north» + 0.85 - «north»'.replace('«north» + ', '').replace(' - «north»', '')]),
   [('whoosh', 'north', -0.05, 0.3), ('cards', 'north', 0.1, 0.35), ('hit', 'north', 0.85, 0.3)], fl=False, js=SPIN('#a1-c', 0, 0.55))

SC('s11', 'anno', 'studiano', obj('a2-y', 0, -20, 0, extrude('2017', 300, '#fff', '#5b3aa0', layers=16, step=6)),
   [[0, C(0, -20, 0, d=1300, ry=30, rx=-6)], [0.3, C(0, -20, 0, d=560, ry=-6, rx=-2), 'expo.out'], ['DUR', C(0, -20, 0, d=480, ry=-12, rx=-2), 'none']],
   None, [('whoosh-cinematic', 'anno', -0.1, 0.35), ('thud', 'anno', 0.28, 0.4)], fl=False)

SC('s12', 'studiano', 'recensioni', obj('a3-p', 0, 0, 0, IMG('review', 380)),
   [[0, C(0, 0, 0, d=520, ry=18, rx=-4)], ['DUR', C(0, 0, 0, d=420, ry=-6, rx=-2), 'power2.out']],
   TX('a3-t', ['studiano come']), [('swipe', 'studiano', -0.1, 0.3), ('pop', 'studiano', 0.05, 0.3)], fl=False,
   js='    tl.fromTo("#a3-p", { y: 800, rotationX: 40 }, { y: 0, rotationX: 0, duration: 0.42, ease: "back.out(1.4)" }, 0);\n')

FLY = ''.join(obj(f'a4-f{k}', x, y, z, IMG('star', 120)) for k, (x, y, z) in enumerate([(-330, -200, -100), (340, -120, -200), (-280, 260, 40), (300, 300, 0), (0, -330, -300)]))
SC('s13', 'recensioni', 'acquisti', obj('a4-p', 0, 0, 0, IMG('review', 380)) + FLY,
   [[0, C(0, 0, 0, d=420, ry=-6, rx=-2)], ['DUR', C(0, 0, 0, d=560, ry=12, rx=-4), 'power2.inOut']],
   TX('a4-t', ['le', ('recensioni', YEL)]), [('sparkle', 'recensioni', 0.0, 0.35), ('hit', 'recensioni', 0.12, 0.3)], fl=False,
   js=''.join(f'    tl.fromTo("#a4-f{k}", {{ scale: 0, rotationZ: -90 }}, {{ scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(2.4)" }}, {0.1 + k * 0.08:.2f});\n' for k in range(5)))

SC('s14', 'acquisti', 'prob', obj('a5-b', 0, 0, 0, IMG('bag', 400)),
   [[0, C(0, 0, 0, d=620, ry=24, rx=-4)], ['DUR', C(0, 0, 0, d=440, ry=-8, rx=-2), 'power2.out']],
   TX('a5-t', ['cambiano gli', ('acquisti', GRN)]), [('swoosh', 'acquisti', -0.05, 0.35), ('cash', 'acquisti', 0.15, 0.35)], ground='w3g', js=DROP('#a5-b'))

# ================================================================ the curve 16.33 - 22.72
CHC = lambda a, b, d1=1100, d2=1000, ry1=-14, ry2=-4: [[0, C(a, 0, 0, d=d1, ry=ry1, rx=-8)], ['DUR', C(b, 0, 0, d=d2, ry=ry2, rx=-6), 'power2.inOut']]
GROW = lambda p, ks, t, h0=0.05: ''.join(f'    tl.fromTo("#{p}-b{k}", {{ scaleY: {h0} }}, {{ scaleY: 1, duration: 0.45, ease: "back.out(1.4)" }}, {t} + {j * 0.18:.2f});\n' for j, k in enumerate(ks))
SET = lambda p, ks, v: ''.join(f'    tl.set("#{p}-b{k}", {{ scaleY: {v} }}, 0);\n' for k in ks)
NOTE = ('<div class="chip" style="left:60px;top:1700px;background:#1c1c20;color:#9a9aa4;font-size:30px;transform:none">studio Spiegel Research Center, 2017 · andamento</div>', '')
SC('s15', 'prob', 'salgono', BARS('c1'), CHC(0, 0, 1250, 1150, -18, -10),
   TX('c1-t', ['probabilità', ('di comprare', CYAN)]), [('riser', 'prob', 0.0, 0.25), ('pop', 'prob', 0.3, 0.3)],
   js=SET('c1', [0, 1, 2, 3], 0.05) + GROW('c1', [0, 1], 0.35), extra=[NOTE])

SC('s16', 'salgono', 'sette2', BARS('c2'), CHC(-120, 0, 1150, 1050, -10, -4),
   TX('c2-t', [('salgono', GRN), 'fino a']), [('counter', 'salgono', 0.0, 0.35), ('tick', 'salgono', 0.2, 0.3), ('tick', 'salgono', 0.38, 0.3), ('tick', 'salgono', 0.56, 0.3)],
   ground='w3g', js=SET('c2', [3], 0.05) + GROW('c2', [2], 0.0), extra=[NOTE])

SC('s17', 'sette2', 'poi', BARS('c3') + obj('c3-k', 110, -380, 40, TAG('PICCO', YEL, INK, 52)), CHC(110, 110, 800, 700, -6, 4),
   TX('c3-t', [('4,7 stelle', GRN)]), [('ding', 'sette2', 0.0, 0.4)], ground='w3g', js=SET('c3', [3], 0.05) + POP('#c3-k', 0.1), extra=[NOTE])

SC('s18', 'poi', 'scendono', BARS('c4'), CHC(0, 0, 1150, 1100, 4, 10),
   TX('c4-t', ['poi, verso il', ('5 pieno', '#fff')]), [('swoosh', 'poi', -0.05, 0.3), ('pop', 'cinque2', 0.0, 0.3)],
   js=SET('c4', [3], 0.05) + f'    tl.fromTo("#c4-b3", {{ scaleY: 0.05 }}, {{ scaleY: 1.9, duration: 0.5, ease: "power2.out", immediateRender: false }}, «cinque2» - 0.2);\n', extra=[NOTE])

SC('s19', 'scendono', 'perche', BARS('c5'), CHC(0, 40, 1100, 1000, 10, 6),
   TX('c5-t', [('scendono', RED)]), [('bass-drop', 'scendono', 0.0, 0.4), ('thud', 'scendono', 0.25, 0.35)], ground='w3r',
   js='    tl.fromTo("#c5-b3", { scaleY: 1.9 }, { scaleY: 1, duration: 0.45, ease: "bounce.out" }, 0.0);\n', extra=[NOTE])

# ================================================================ why 22.72 - 27.68
SC('s20', 'perche', 'finto', obj('d1-r', 0, -20, 0, STARS(5.0, 150, 12)),
   [[0, C(0, -20, 0, d=620, ry=20, rx=-4)], ['DUR', C(0, -20, 0, d=460, ry=-8, rx=-2), 'power2.out']],
   TX('d1-t', ['perché un 5', ('perfetto', YEL)], ts=['0', '«perfetto» - «perche»'.replace('«perfetto» - «perche»', '0.85')]),
   [('whoosh', 'perche', -0.05, 0.3), ('sparkle', 'perche', 0.85, 0.3)], fl=False,
   js='    tl.fromTo("#d1-r", { rotationX: -70, scale: 0.6 }, { rotationX: 0, scale: 1, duration: 0.45, ease: "back.out(1.6)" }, 0);\n')

SC('s21', 'finto', 'critica', obj('d2-r', 0, -20, 0, STARS(5.0, 150, 12)),
   [[0, C(0, -20, 0, d=460, ry=-8, rx=-2)], ['DUR', C(0, -20, 0, d=380, ry=6, rx=-2), 'power3.out']],
   TX('d2-t', ['sembra', ('finto', RED)]), [('glitch', 'finto', 0.0, 0.4), ('hit', 'finto', 0.12, 0.3)], ground='w3r', fl=False,
   js='    tl.to("#d2-r", { x: 22, skewX: 12, filter: "hue-rotate(160deg) saturate(2)", duration: 0.05, yoyo: true, repeat: 5 }, 0.1);\n')

SC('s22', 'critica', 'credibile', obj('d3-c', 0, 0, 0, CARD('Marco R.', 3, 'Buono, ma il sabato si aspetta un po\'.')),
   [[0, C(0, 0, 0, d=560, ry=16, rx=-4)], ['DUR', C(0, 0, 0, d=440, ry=-6, rx=-2), 'power2.out']],
   TX('d3-t', ['qualche', ('critica', LIL)]), [('notif', 'critica', 0.0, 0.35), ('pop', 'critica', 0.12, 0.3)], fl=False, js=SPIN('#d3-c', 0, 0.45))

SC('s23', 'credibile', 'ecce', obj('d4-r', 0, -40, 0, STARS(4.7, 140, 12)) + obj('d4-ck', 0, 200, 60, TAG('CREDIBILE ✓', GRN, INK, 60)),
   [[0, C(0, 40, 0, d=700, ry=-20, rx=-4)], ['DUR', C(0, 40, 0, d=480, ry=8, rx=-2), 'power2.out']],
   TX('d4-t', [('rende credibile', GRN), 'tutto il resto'], ts=['0', '«credibile» + 0.75 - «credibile»'.replace('«credibile» + ', '').replace(' - «credibile»', '')]),
   [('ding', 'credibile', 0.0, 0.35), ('pop', 'credibile', 0.75, 0.3)], ground='w3g', fl=False, js=POP('#d4-ck', 0.3))

# ================================================================ 270% 27.68 - 35.72
SC('s24', 'ecce', 'prodotto', obj('e1-s', 0, -20, 0, IMG('star', 380, glow='rgba(255,196,0,0.5)')),
   [[0, C(0, -20, 0, d=420, ry=-10, rx=-4)], ['DUR', C(0, -20, 0, d=700, ry=14, rx=-2), 'power2.in']],
   TX('e1-t', ["e c'è", ('di più', YEL)]), [('riser', 'ecce', 0.0, 0.3), ('hit', 'ecce', 0.3, 0.3)], fl=False,
   js='    tl.fromTo("#e1-s", { rotationZ: 0 }, { rotationZ: 180, duration: DUR, ease: "none" }, 0);\n')

MINI = lambda p, k, x, y, z: obj(f'{p}{k}', x, y, z, flat(230, 70, ''.join(f'<span style="color:{GOLD}">★</span>' for _ in range(5)),
                                                         f'background:#fff;border-radius:18px;font:400 44px/70px {SF};text-align:center;letter-spacing:2px;box-shadow:0 12px 30px rgba(0,0,0,0.5)'))
SC('s25', 'prodotto', 'cento', obj('e2-b', 0, 40, 0, IMG('bag', 360)) + ''.join(MINI('e2-m', k, x, y, z) for k, (x, y, z) in enumerate([(-300, -250, 60), (300, -200, 60), (-330, 60, 80), (330, 120, 80), (0, -330, 40)])),
   [[0, C(0, -40, 0, d=640, ry=18, rx=-4)], ['DUR', C(0, -40, 0, d=500, ry=-8, rx=-2), 'power2.out']],
   TX('e2-t', ['un prodotto con', ('5 recensioni', CYAN)], ts=['0', '«cinque3» - «prodotto»'.replace('«cinque3» - «prodotto»', '0.55')]),
   [('swoosh', 'prodotto', -0.05, 0.3)] + [('pop', 'cinque3', k * 0.1, 0.25) for k in range(5)], fl=False,
   js=''.join(f'    tl.fromTo("#e2-m{k}", {{ scale: 0, rotationZ: -30 }}, {{ scale: 1, rotationZ: 0, duration: 0.25, ease: "back.out(2.6)" }}, 0.55 + {k * 0.1:.2f});\n' for k in range(5)))

SC('s26', 'cento', 'prob2', obj('e3-n', 0, -10, 0, extrude('+270%', 230, GRN, '#0d5a26', layers=18, step=6)),
   [[0, C(0, -10, 0, d=1300, ry=-30, rx=-6)], [0.35, C(0, -10, 0, d=1000, ry=-4, rx=-2), 'expo.out'], ['DUR', C(0, -10, 0, d=900, ry=10, rx=-2), 'none']],
   None, [('impact-bass-1', 'cento', 0.0, 0.45), ('cash', 'cento', 0.3, 0.45)], ground='w3g', fl=False)

SC('s27', 'prob2', 'comprato', obj('e4-n', 0, 60, -200, extrude('+270%', 150, GRN, '#0d5a26', layers=10, step=5)),
   [[0, C(0, 60, 0, d=520, ry=12, rx=-4)], ['DUR', C(0, 60, 0, d=420, ry=-6, rx=-2), 'power2.out']],
   TX('e4-t', ['di probabilità', ('in più', GRN)]), [('swipe', 'prob2', -0.1, 0.3), ('hit', 'prob2', 0.12, 0.3)], ground='w3g', fl=False)

SC('s28', 'comprato', 'quindi', obj('e5-a', -220, 20, 0, IMG('bag', 300)) + obj('e5-b', 220, 20, 0, IMG('bag', 300)) + MINI('e5-m', 0, -220, -230, 60)
   + obj('e5-ca', -220, 250, 60, TAG('5 RECENSIONI', GRN, INK, 40)) + obj('e5-cb', 220, 250, 60, TAG('0', RED, '#fff', 48)),
   [[0, C(0, 0, 0, d=640, ry=-14, rx=-4)], ['DUR', C(0, 0, 0, d=520, ry=8, rx=-2), 'power2.inOut']],
   TX('e5-t', ['di essere', ('comprato', GRN), 'rispetto a uno senza'], ts=['0', '0.1', '«senza» - «comprato» - 0.4'.replace('«senza» - «comprato» - 0.4', '1.17')]),
   [('cash', 'comprato', 0.1, 0.35), ('pop', 'senza', -0.4, 0.3), ('tear', 'senza', 0.0, 0.25)], fl=False,
   js=POP('#e5-ca', 0.2) + POP('#e5-cb', 1.17) + '    tl.to("#e5-b", { filter: "grayscale(1) brightness(0.45)", duration: 0.25 }, 1.2);\n')

# ================================================================ what to do 35.72 - 47.64
SC('s29', 'quindi', 'paura', obj('f1-c', 0, 0, 0, CARD('Giulia T.', 3, 'Servizio gentile, ma prezzi un po\' alti.')),
   [[0, C(0, 0, 0, d=900, ry=-24, rx=-4)], ['DUR', C(0, 0, 0, d=620, ry=-8, rx=-2), 'power2.out']],
   TX('f1-t', [('quindi', '#fff')]), [('whoosh', 'quindi', -0.05, 0.3), ('click', 'quindi', 0.1, 0.3)], fl=False)

SC('s30', 'paura', 'tre', obj('f2-c', 0, 0, 0, CARD('Giulia T.', 3, 'Servizio gentile, ma prezzi un po\' alti.')),
   [[0, C(0, 0, 0, d=560, ry=-6, rx=-2)], ['DUR', C(0, 0, 0, d=440, ry=8, rx=-2), 'power2.out']],
   TX('f2-t', ['non avere', ('paura', RED)]), [('hit', 'paura', 0.0, 0.35), ('rev', 'paura', 0.1, 0.25)], ground='w3r', fl=False,
   js='    tl.fromTo("#f2-c", { x: -16 }, { x: 16, duration: 0.05, yoyo: true, repeat: 7, ease: "none" }, 0.1);\n')

SC('s31', 'tre', 'rispondi', obj('f3-r', 0, 0, 0, STARS(3.0, 150, 12)),
   [[0, C(0, 0, 0, d=640, ry=18, rx=-4)], ['DUR', C(0, 0, 0, d=470, ry=-6, rx=-2), 'power2.out']],
   TX('f3-t', ['della recensione', ('da 3 stelle', YEL)]), [('pop', 'tre', 0.0, 0.3), ('pop', 'tre', 0.1, 0.3), ('pop', 'tre', 0.2, 0.3)], fl=False,
   js='    tl.fromTo("#f3-r", { rotationX: 70, scale: 0.6 }, { rotationX: 0, scale: 1, duration: 0.35, ease: "back.out(1.8)" }, 0);\n')

RCARD = lambda p: obj(f'{p}-c', 0, -120, 0, CARD('Giulia T.', 3, 'Servizio gentile, ma prezzi un po\' alti.', w=720, h=300)) + obj(f'{p}-r', 60, 140, 60, REPLY('Grazie Giulia! Hai ragione: da lunedì c\'è il menù pranzo a 12 €.'))
SC('s32', 'rispondi', 'gentilezza', RCARD('f4'),
   [[0, C(0, 0, 0, d=700, ry=16, rx=-4)], ['DUR', C(0, 0, 0, d=540, ry=-6, rx=-2), 'power2.out']],
   TX('f4-t', ['rispondi', ('con calma', CYAN)], ts=['0', '«calma» - «rispondi» - 0.1'.replace('«calma» - «rispondi» - 0.1', '0.7')]),
   [('typing', 'rispondi', 0.0, 0.3), ('notif', 'rispondi', 0.3, 0.35)], fl=False,
   js='    tl.fromTo("#f4-r", { y: 300, opacity: 0, scale: 0.6 }, { y: 0, opacity: 1, scale: 1, duration: 0.35, ease: "back.out(1.8)" }, 0.3);\n')

SC('s33', 'gentilezza', 'legge', RCARD('f5'),
   [[0, C(40, 60, 0, d=480, ry=-8, rx=-2)], ['DUR', C(40, 60, 0, d=400, ry=6, rx=-2), 'power2.out']],
   TX('f5-t', ['e', ('gentilezza', GRN)]), [('ding', 'gentilezza', 0.0, 0.35), ('sparkle', 'gentilezza', 0.1, 0.3)], ground='w3g', fl=False)

EYES = ''.join(obj(f'f6-p{k}', x, 400, z, person(c, 130)) for k, (x, z, c) in enumerate([(-330, 120, '#8d7fa1'), (-110, 160, GOLD), (110, 160, '#5ec8ff'), (330, 120, PINK)]))
SC('s34', 'legge', 'chiedi', RCARD('f6') + EYES + obj('f6-m', 300, -230, 220, magnifier(200)),
   [[0, C(0, 40, 0, d=820, ry=-14, rx=-6)], ['DUR', C(0, 40, 0, d=640, ry=10, rx=-4), 'power2.inOut']],
   TX('f6-t', ['chi legge guarda', ('come rispondi', LIL)], ts=['0', '«rispondi2» - «legge» - 0.1'.replace('«rispondi2» - «legge» - 0.1', '1.03')]),
   [('scan', 'legge', 0.1, 0.35), ('pop', 'rispondi2', -0.1, 0.3)],
   js='    tl.fromTo("#f6-m", { x: -400, y: 100 }, { x: 0, y: 0, duration: 0.8, ease: "power2.out" }, 0.1);\n'
      + ''.join(f'    tl.fromTo("#f6-p{k}", {{ y: 200, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.25, ease: "back.out(2)" }}, {0.1 + k * 0.08:.2f});\n' for k in range(4)))

SC('s35', 'chiedi', 'contento', SHOP('g1-s', 0, -20, 0, 500),
   [[0, C(0, 0, 0, d=760, ry=24, rx=-6)], ['DUR', C(0, 0, 0, d=480, ry=-4, rx=-3), 'power2.out']],
   TX('g1-t', ['e chiedi la', ('recensione', YEL)], ts=['0', '0.5']), [('swoosh', 'chiedi', -0.05, 0.35), ('ping', 'chiedi', 0.5, 0.35)])

SC('s36', 'contento', 'qr', obj('g2-p', -60, 120, 0, person(GOLD, 300)) + obj('g2-r', 0, -250, 60, STARS(5.0, 80, 8)) + obj('g2-k', 230, 160, 120, TAG('SUBITO', RED, '#fff', 56)),
   [[0, C(0, 0, 0, d=640, ry=-18, rx=-4)], ['DUR', C(0, 0, 0, d=500, ry=8, rx=-2), 'power2.out']],
   TX('g2-t', ['a ogni cliente', ('contento', GRN)]), [('pop', 'contento', 0.0, 0.3), ('hit', 'subito', 0.0, 0.35)], ground='w3g',
   js=POP('#g2-r', 0.15) + POP('#g2-k', '«subito» - «contento»'.replace('«subito» - «contento»', '0.52')))

SC('s37', 'qr', 'nond', obj('g3-q', 0, 20, 0, IMG('qr', 560)),
   [[0, C(0, 0, 0, d=560, ry=22, rx=-10)], ['DUR', C(0, 0, 0, d=400, ry=-6, rx=-4), 'power2.out']],
   TX('g3-t', ['con un qr', ('sul bancone', CYAN)]), [('scan', 'qr', 0.0, 0.35), ('ping', 'qr', 0.3, 0.3)], js=DROP('#g3-q'))

# ================================================================ the line 47.64 - 50.44
X1, X2 = xmark(840, RED, 46)
SC('s38', 'nond', 'devi', obj('h7-r', 0, 0, 0, STARS(5.0, 150, 12)) + obj('h7-x', 0, 0, 40, X1),
   [[0, C(0, 0, 0, d=620, ry=-16, rx=-4)], ['DUR', C(0, 0, 0, d=460, ry=8, rx=-2), 'power2.out']],
   TX('h7-t', ['non devi essere', ('perfetto', RED)], ts=['0', '0.85']), [('whoosh', 'nond', -0.05, 0.3), ('stamp', 'perfetto', 0.0, 0.4)], ground='w3r', fl=False,
   js='    tl.fromTo("#h7-x", { scaleX: 0 }, { scaleX: 1, duration: 0.16, ease: "power3.out" }, 0.85);\n')

SC('s39', 'devi', 'quante', obj('h8-r', 0, 0, 0, STARS(4.7, 150, 12)),
   [[0, C(0, 0, 0, d=480, ry=10, rx=-2)], ['DUR', C(0, 0, 0, d=620, ry=-10, rx=-4), 'power2.out']],
   TX('h8-t', ['devi sembrare', ('vero', GRN)], ts=['0', '0.78']), [('swipe', 'devi', -0.1, 0.3), ('impact-bass-1', 'vero', 0.0, 0.45)], ground='w3g', fl=False,
   js='    tl.fromTo("#h8-r", { scale: 0.7 }, { scale: 1.08, duration: 0.3, ease: "back.out(2)" }, 0.78);\n')

# ================================================================ question + loop 50.44 - END
SC('s40', 'quante', 'scrivilo', SHOP('q1-s', 0, 40, 0, 400) + obj('q1-r', 0, 300, 60, STARS(4.7, 70, 6)),
   [[0, C(0, 60, 0, d=720, ry=20, rx=-4)], ['DUR', C(0, 60, 0, d=560, ry=-4, rx=-3), 'power2.out']],
   TX('q1-t', ['quante recensioni', ('hai su google?', YEL)], ts=['0', '1.0']),
   [('pop', 'quante', 0.0, 0.3), ('hit', 'google', -0.05, 0.35)])

S('s41', 'scrivilo', 'END', [
    WORLD('s41', HOOKW('q2'), [[0, C(0, 60, 0, d=640, ry=-16, rx=-4)], ['DUR', HOOKC, 'power2.inOut']]),
    ('<div id="q2-dim" style="position:absolute;inset:0;background:rgba(0,0,0,0.6)"></div>', '    tl.to("#q2-dim", { opacity: 0, duration: 0.25 }, DUR - 0.45);\n'),
    VIG(),
    TX('q2-t', ['scrivilo nei', ('commenti', YEL)]),
    (commentbar('q2', 'Ne ho 38', 700, dark=True), commentbar_js('q2', 0.5, 0.06)),
    J('    tl.to(["#q2-t", "#q2-bar"], { opacity: 0, duration: 0.15 }, DUR - 0.5);\n'),
    TX('q2-h', ['5 stelle perfette', ('vende meno', RED)], top=210, ts=['DUR - 0.4', 'DUR - 0.32'])],
    fx=[('swipe', 'scrivilo', -0.1, 0.3), ('typing', 'scrivilo', 0.5, 0.3), ('click', 'commenti', 0.2, 0.35)])

BED = 0.07; ROOT = '#000'
