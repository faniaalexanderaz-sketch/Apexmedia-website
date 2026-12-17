# apex-passo: the foot-in-the-door study (Freedman & Fraser 1966, Palo Alto, California) as 3D motion graphics.
# Asked cold, 17% accept an enormous ugly "Guida con prudenza" sign in the garden; after a tiny sign two weeks earlier, 76% accept.
# Then how to use it on Instagram (ask a small yes first) and the CTA. A cut every ~1-1.5 s, a sound on every cut.
from head import *

SIGN_AR = 719 / 720
def SIGN(w=600, txt='GUIDA CON<br>PRUDENZA'):
    """the wooden yard sign with the slogan painted on the white board"""
    h = w * SIGN_AR
    over = (f'<div class="g3" style="transform:translate3d({-0.005 * w:.0f}px,{-0.2 * h:.0f}px,3px)">'
            + flat(w * 0.7, h * 0.3, f'<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;'
                   f'font:900 {w * 0.083:.0f}px/1.04 {UB};color:#b3202c;letter-spacing:-0.02em">{txt}</div>') + '</div>')
    return IMG('sign', w) + over

def STICK(w=300):
    """the small blue sticker with the slogan"""
    over = ('<div class="g3" style="transform:translate3d(-4px,-6px,3px)">'
            + flat(w * 0.8, w * 0.6, f'<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;'
                   f'font:900 {w * 0.105:.0f}px/1.1 {UB};color:#fff">GUIDA<br>SICURO</div>') + '</div>')
    return IMG('sticker', w) + over

def PCT(i, w=820, size=150):
    return flat(w, size + 20, f'<div style="text-align:center;font:900 {size}px/{size + 20}px {UB};color:#fff;letter-spacing:-0.04em;white-space:nowrap"><span id="{i}">0</span>%</div>')

def DROP(i, t, y=-900, d=0.45):
    return f'    tl.fromTo("#{i}", {{ y: {y}, rotationZ: -10 }}, {{ y: 0, rotationZ: 0, duration: {d}, ease: "bounce.out" }}, {t});\n'

# ================================================================ HOOK 0 - 7.16
S('p01', 'start', 'cartello', [
    WORLD('p01', obj('a1-h', -80, 230, -120, IMG('house', 980)) + obj('a1-s', 300, 90, 220, SIGN(600), ry=-14),
          [[0, C(0, 40, 0, d=760, ry=-18, rx=-8)], ['DUR', C(40, 60, 0, d=560, ry=-6, rx=-6), 'power2.out']]),
    J('    tl.fromTo("#a1-s", { rotationZ: -6 }, { rotationZ: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" }, 0);\n'),
    VIG(),
    ('<div class="chip" id="a1-c" style="left:200px;top:1200px;background:#ffd60a;color:#111;font-size:84px;transform:rotate(-3deg);opacity:1">17% → 76%</div>',
     '    tl.fromTo("#a1-c", { scale: 1.15 }, { scale: 1, duration: 0.35, ease: "expo.out" }, 0);\n'),
    SM('a1-s0', 'nel tuo giardino', 1070, '«piantare»')],
    fx=[('whoosh-cinematic', 'start', 0.0, 0.5), ('impact-bass-1', 'start', 0.0, 0.5), ('thud', 'piantare', 0.1, 0.35)])

S('p02', 'cartello', 'brutto', [
    WORLD('p02', obj('a2-s', 0, 60, 0, SIGN(640)),
          [[0, C(0, 0, 0, d=1500, ry=20, rx=-6)], ['DUR', C(0, -40, 0, d=700, ry=-6, rx=-3), 'power3.out']], fl=True),
    J('    tl.fromTo("#a2-s", { scale: 0.3 }, { scale: 1.25, duration: 0.5, ease: "back.out(1.6)" }, 0.2);\n'),
    VIG(), SM('a2-sm', 'un cartello', 1060, 0.0), BIG('a2-t', 'ENORME', 1150, '«cartello» + 0.5', box=YEL, col=INK)],
    fx=[('swoosh', 'cartello', 0.1, 0.35), ('boom', 'cartello', 0.5, 0.4)])

S('p03', 'brutto', 'guida', [
    WORLD('p03', obj('a3-s', 0, -60, 0, SIGN(560)),
          [[0, C(0, -80, 0, d=640, ry=-30, rx=-4)], ['DUR', C(0, -80, 0, d=500, ry=10, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#a3-s", { rotationZ: 0 }, { rotationZ: -8, duration: 0.12, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.1);\n'),
    VIG(), BIG('a3-t', 'BRUTTO', 1150, 0.0, box=RED)],
    fx=[('glitch', 'brutto', -0.05, 0.35), ('hit', 'brutto', 0.0, 0.3)], ground='w3r')

S('p04', 'guida', 'accetti', [
    WORLD('p04', obj('a4-s', 0, -40, 0, SIGN(820)),
          [[0, C(0, -110, 0, d=560, ry=14, rx=-2)], ['DUR', C(0, -110, 0, d=480, ry=-8, rx=-2), 'power2.inOut']], fl=False),
    VIG(), SM('a4-sm', 'con scritto', 1100, -0.4)],
    fx=[('swipe', 'guida', -0.15, 0.3), ('stamp', 'guida', 0.1, 0.35)])

S('p05', 'accetti', 'diciassette', [
    WORLD('p05', obj('a5-q', 0, -140, 0, extrude('?', 520, YEL, '#7a5c00', layers=16, step=6)),
          [[0, C(0, -140, 0, d=900, ry=-40, rx=-4)], ['DUR', C(0, -140, 0, d=520, ry=14, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#a5-q", { scale: 0.3, rotationZ: 30 }, { scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(2.8)" }, 0);\n'),
    VIG(), BIG('a5-t', 'ACCETTI?', 1150, 0.05, box='#fff', col=INK)],
    fx=[('pop', 'accetti', 0.0, 0.35), ('hit', 'accetti', 0.05, 0.3)])

S('p06', 'diciassette', 'dicono', [
    WORLD('p06', obj('a6-bar', 0, 430, 0, bar(380, 120, 300, RED, '#6e0f18', '#ff7a85', '')) + obj('a6-l', 0, -170, 0, PCT('a6-n')),
          [[0, C(0, 120, 0, d=900, ry=24, rx=-8)], ['DUR', C(0, 120, 0, d=660, ry=-12, rx=-6), 'power2.out']]),
    J('    tl.fromTo("#a6-bar", { scaleY: 0.02 }, { scaleY: 1, duration: 0.5, ease: "back.out(1.3)" }, 0.0);\n'
      '    count(tl, "#a6-n", 0, 17, 0.0, 0.5);\n'),
    VIG(), BIG('a6-t', '17 SU 100', 1150, 0.1, box=RED)],
    fx=[('counter', 'diciassette', 0.0, 0.4), ('hit', 'diciassette', 0.1, 0.3)], ground='w3r')

S('p07', 'dicono', 'altre', [
    WORLD('p07', crowd('a7-p'), [[0, C(0, 0, 0, d=520, ry=-14, rx=-4)], ['DUR', C(0, 0, 0, d=340, ry=8, rx=-2), 'power2.out']], fl=False),
    J(crowd_js('a7-p', [3], '«dicono» + 0.3', 0.08)),
    VIG(), SM('a7-s', 'quasi tutti dicono', 1060, 0.0), BIG('a7-t', 'NO', 1150, 0.25, box=RED)],
    fx=[('swipe', 'dicono', -0.1, 0.3), ('pop', 'dicono', 0.3, 0.3), ('stamp', 'dicono', 0.25, 0.35)], ground='w3r')

# ================================================================ the small request 9.92 - 15.42
S('p08', 'altre', 'settimane', [
    WORLD('p08', crowd('a8-p'), [[0, C(0, 0, 0, d=380, ry=16, rx=-2)], ['DUR', C(0, 0, 0, d=560, ry=-8, rx=-4), 'power2.inOut']], fl=False),
    VIG(), BIG('a8-t', 'ALTRE PERSONE', 1150, 0.0, box='#fff', col=INK, size=92)],
    fx=[('whoosh', 'altre', -0.05, 0.35), ('pop', 'altre', 0.1, 0.3)])

S('p09', 'settimane', 'piccola', [
    WORLD('p09', obj('a9-c', 0, -150, 0, calendar('SETT.', '2', BLUE)),
          [[0, C(0, -150, 0, d=760, ry=-26, rx=-4)], ['DUR', C(0, -150, 0, d=500, ry=12, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#a9-c", { rotationX: -90 }, { rotationX: 0, duration: 0.45, ease: "back.out(1.6)" }, 0);\n'),
    VIG(), SM('a9-s', 'due settimane', 1060, 0.0), BIG('a9-t', 'PRIMA', 1150, '«settimane» + 0.5', box=BLUE)],
    fx=[('cards', 'settimane', 0.0, 0.35), ('tick', 'settimane', 0.3, 0.3), ('hit', 'settimane', 0.5, 0.3)])

S('p10', 'piccola', 'centimetri', [
    WORLD('p10', obj('b1-k', 0, -120, 0, STICK(340)),
          [[0, C(0, -120, 0, d=900, ry=24, rx=-4)], ['DUR', C(0, -120, 0, d=560, ry=-12, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#b1-k", { scale: 0, rotationZ: -40 }, { scale: 1, rotationZ: 0, duration: 0.4, ease: "back.out(2.4)" }, 0.0);\n'),
    VIG(), SM('b1-s', 'una cosa', 1060, 0.0), BIG('b1-t', 'PICCOLA', 1150, 0.1, box=GRN, col=INK)],
    fx=[('pop', 'piccola', 0.0, 0.35), ('sparkle', 'piccola', 0.1, 0.3)], ground='w3g')

S('p11', 'centimetri', 'poi', [
    WORLD('p11', obj('b2-k', 0, -120, 0, STICK(260)) + obj('b2-r', 0, 90, 20, flat(300, 40, '', f'background:repeating-linear-gradient(90deg,#fff 0 3px,transparent 3px 30px);border-top:6px solid #fff')),
          [[0, C(0, -60, 0, d=500, ry=-16, rx=-4)], ['DUR', C(0, -60, 0, d=420, ry=8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#b2-r", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: "power3.out" }, 0.0);\n'),
    VIG(), BIG('b2-t', 'POCHI CM', 1150, 0.0, box=GRN, col=INK)],
    fx=[('snip', 'centimetri', 0.0, 0.35), ('tick', 'centimetri', 0.3, 0.3)], ground='w3g')

# ================================================================ then the big one: 76% 15.42 - 20.29
S('p12', 'poi', 'enorme', [
    WORLD('p12', obj('b3-h', 0, 250, -100, IMG('house', 820)) + obj('b3-k', 140, 40, 160, STICK(120)),
          [[0, C(0, 60, 0, d=900, ry=20, rx=-8)], ['DUR', C(0, 60, 0, d=720, ry=-6, rx=-6), 'power1.inOut']]),
    VIG(), SM('b3-s', 'poi arrivo con il cartello', 1080, 0.0)],
    fx=[('whoosh', 'poi', -0.05, 0.3), ('tick', 'poi', 0.4, 0.3), ('tick', 'poi', 0.8, 0.3)])

S('p13', 'enorme', 'dice', [
    WORLD('p13', obj('b4-s', 0, 40, 0, SIGN(760)),
          [[0, C(0, -20, 0, d=1000, ry=-20, rx=-6)], ['DUR', C(0, -20, 0, d=760, ry=8, rx=-4), 'power2.out']]),
    J(DROP('b4-s', 0.0, -1200, 0.55)),
    VIG(), BIG('b4-t', 'ENORME', 1150, 0.3, box=YEL, col=INK)],
    fx=[('swoosh', 'enorme', -0.05, 0.35), ('boom', 'enorme', 0.3, 0.45)])

S('p14', 'dice', 'settanta', [
    WORLD('p14', crowd('b5-p'), [[0, C(0, 0, 0, d=520, ry=12, rx=-2)], ['DUR', C(0, 0, 0, d=380, ry=-10, rx=-4), 'power2.inOut']], fl=False),
    J(crowd_js('b5-p', [0, 1, 2, 4, 5, 6, 8], 0.2, 0.1)),
    VIG(), SM('b5-s', 'e dice sì il', 1060, 0.0)],
    fx=[('swipe', 'dice', -0.1, 0.3)] + [('pop', 'dice', 0.2 + k * 0.2, 0.22) for k in range(4)])

S('p15', 'settanta', 'california', [
    WORLD('p15', obj('b6-a', -230, 430, 0, bar(320, 120, 280, '#8a8094', '#5a5264', '#b4acbe', '17%')) + obj('b6-b', 230, 430, 0, bar(320, 540, 280, GRN, '#1a8a3a', '#7dffa4', '76%'))
          + obj('b6-l', 230, -300, 0, PCT('b6-n', 600)),
          [[0, C(0, 80, 0, d=1000, ry=-24, rx=-8)], ['DUR', C(0, 80, 0, d=740, ry=12, rx=-6), 'power2.out']]),
    J('    tl.fromTo("#b6-b", { scaleY: 0.22 }, { scaleY: 1, duration: 0.6, ease: "back.out(1.6)" }, 0.0);\n'
      '    count(tl, "#b6-n", 17, 76, 0.0, 0.6);\n'),
    VIG(), BIG('b6-t', '76%', 1150, 0.15, box=GRN, col=INK, size=150)],
    fx=[('counter', 'settanta', 0.0, 0.4), ('cash', 'settanta', 0.15, 0.45)], ground='w3g')

# ================================================================ the source 20.29 - 26.21
S('p16', 'california', 'anno', [
    WORLD('p16', obj('c1-w', 0, -140, 0, extrude('CALIFORNIA', 130, GOLD, '#7a5a10', layers=14, step=5)),
          [[0, C(0, -140, 0, d=1100, ry=30, rx=-6)], ['DUR', C(0, -140, 0, d=560, ry=-10, rx=-2), 'expo.out']], fl=False, pcol='rgba(255,200,120,0.6)'),
    VIG()],
    fx=[('whoosh-cinematic', 'california', -0.1, 0.35), ('thud', 'california', 0.25, 0.35)])

S('p17', 'anno', 'psicologi', [
    WORLD('p17', obj('c2-y', 0, -140, 0, extrude('1966', 300, '#fff', '#5e60ce', layers=16, step=6)),
          [[0, C(0, -140, 0, d=1300, ry=-30, rx=-6)], [0.35, C(0, -140, 0, d=520, ry=6, rx=-2), 'expo.out'], ['DUR', C(0, -140, 0, d=440, ry=14, rx=-2), 'none']], fl=False),
    VIG(), SM('c2-s', 'nel', 1060, 0.0)],
    fx=[('whoosh', 'anno', -0.1, 0.35), ('stamp', 'anno', 0.3, 0.4)])

S('p18', 'psicologi', 'chiamano', [
    WORLD('p18', obj('c3-id', 0, -150, 0, idcard('FREEDMAN<br>&amp; FRASER', 'psicologi', 'STUDIO DEL 1966', col=GRN)),
          [[0, C(0, -150, 0, d=760, ry=-26, rx=-4)], ['DUR', C(0, -150, 0, d=440, ry=8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#c3-id", { rotationY: -160, scale: 0.6 }, { rotationY: 0, scale: 1, duration: 0.5, ease: "back.out(1.5)" }, 0.0);\n'),
    VIG(), SM('c3-s', 'due psicologi', 1060, 0.0), BIG('c3-t', 'FREEDMAN<br>&amp; FRASER', 1150, '«fraser» - 0.6', box=GRN, col=INK, size=84)],
    fx=[('whoosh', 'psicologi', -0.05, 0.3), ('cards', 'psicologi', 0.1, 0.35), ('pop', 'fraser', -0.6, 0.3)])

S('p19', 'chiamano', 'piede', [
    WORLD('p19', obj('c4-f', 0, -100, 0, IMG('foot', 560)),
          [[0, C(0, -100, 0, d=1200, ry=30, rx=-4)], ['DUR', C(0, -100, 0, d=700, ry=-10, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#c4-f", { opacity: 0, filter: "blur(30px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.4, ease: "power2.out" }, 0.1);\n'),
    VIG(), SM('c4-s', 'lo chiamano', 1060, 0.0)],
    fx=[('riser', 'chiamano', 0.0, 0.35), ('sparkle', 'chiamano', 0.4, 0.3)])

S('p20', 'piede', 'dopo', [
    WORLD('p20', obj('c5-f', 0, -100, 0, IMG('foot', 640)),
          [[0, C(0, -100, 0, d=700, ry=-10, rx=-2)], ['DUR', C(0, -100, 0, d=520, ry=8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#c5-f", { x: -500, rotationZ: -20 }, { x: 0, rotationZ: 0, duration: 0.35, ease: "back.out(2)" }, 0.0);\n'),
    VIG(), SM('c5-s', 'il piede', 1060, 0.0), BIG('c5-t', 'NELLA PORTA', 1150, '«piede» + 0.35', box=YEL, col=INK, size=104)],
    fx=[('swoosh', 'piede', 0.0, 0.35), ('thud', 'piede', 0.3, 0.45), ('hit', 'piede', 0.35, 0.3)])

# ================================================================ why it works 27.52 - 31.44
S('p21', 'dopo', 'persona', [
    WORLD('p21', obj('c6-st', 0, 60, 0, IMG('steps', 600)) + obj('c6-ck', -150, -80, 120, flat(150, 150, CHECK.replace('width="64" height="64"', 'width="150" height="150"'))),
          [[0, C(0, 0, 0, d=900, ry=-24, rx=-8)], ['DUR', C(0, 0, 0, d=620, ry=10, rx=-4), 'power2.out']]),
    J('    tl.fromTo("#c6-ck", { scale: 0, rotationZ: -40 }, { scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(3)" }, «piccolo» - 0.1);\n'),
    VIG(), SM('c6-s', 'dopo un sì', 1060, 0.0), BIG('c6-t', 'PICCOLO', 1150, '«piccolo» - 0.05', box=GRN, col=INK)],
    fx=[('whoosh', 'dopo', -0.05, 0.3), ('ding', 'piccolo', -0.1, 0.35)], ground='w3g')

S('p22', 'persona', 'enel', [
    WORLD('p22', obj('c7-p', -200, 150, 0, person(GRN, 300)) + obj('c7-w', 170, -170, 100, extrude('SÌ', 300, GRN, '#0d5a26', layers=14, step=6)),
          [[0, C(0, 0, 0, d=820, ry=24, rx=-6)], ['DUR', C(0, 0, 0, d=560, ry=-10, rx=-3), 'expo.out']], fl=True),
    J('    tl.fromTo("#c7-w", { scale: 0.2, rotationZ: -30 }, { scale: 1, rotationZ: 0, duration: 0.35, ease: "back.out(2.6)" }, «si3» - 0.25);\n'),
    VIG(), SM('c7-s', 'ti vedi come una persona', 1060, 0.0), BIG('c7-t', 'CHE DICE SÌ', 1150, '«si3» - 0.3', box=GRN, col=INK, size=104)],
    fx=[('swipe', 'persona', -0.1, 0.3), ('ding', 'si3', -0.25, 0.4)], ground='w3g')

# ================================================================ in your work 31.44 - 48.52
S('p23', 'enel', 'instagram', [
    WORLD('p23', obj('d1-ph', 0, -110, 0, IMG('phone', 430)),
          [[0, C(0, -110, 0, d=900, ry=-24, rx=-4)], ['DUR', C(0, -110, 0, d=600, ry=8, rx=-2), 'power3.out']], fl=False),
    J('    tl.fromTo("#d1-ph", { y: 900, rotationX: 40 }, { y: 0, rotationX: 0, duration: 0.45, ease: "back.out(1.4)" }, 0.0);\n'),
    VIG(), SM('d1-s', 'e nel tuo', 1060, 0.0), BIG('d1-t', 'LAVORO?', 1150, '«enel» + 0.45', box='#fff', col=INK)],
    fx=[('swoosh', 'enel', -0.05, 0.35), ('pop', 'enel', 0.45, 0.3)])

IG = 'linear-gradient(135deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)'
S('p24', 'instagram', 'comprare', [
    WORLD('p24', obj('d2-ph', 0, -110, 0, IMG('phone', 470)),
          [[0, C(0, -110, 0, d=560, ry=18, rx=-4)], ['DUR', C(0, -110, 0, d=480, ry=-8, rx=-2), 'power2.inOut']], fl=False),
    VIG(), SM('d2-s', 'chi ti scopre su', 1060, 0.0), BIG('d2-t', 'INSTAGRAM', 1150, 0.05, box=IG, size=104)],
    fx=[('notif', 'instagram', 0.0, 0.35), ('pop', 'instagram', 0.1, 0.3)])

XA, XB = xmark(620, RED, 60)
S('p25', 'comprare', 'non', [
    WORLD('p25', obj('d3-w', 0, -130, 0, extrude('€', 360, GOLD, '#7a5a10', layers=14, step=6)) + obj('d3-x1', 0, -130, 80, XA, rz=45) + obj('d3-x2', 0, -130, 80, XB, rz=-45),
          [[0, C(0, -130, 0, d=760, ry=-26, rx=-4)], ['DUR', C(0, -130, 0, d=520, ry=12, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d3-x1", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, 0.4);\n'
      '    tl.fromTo("#d3-x2", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, 0.55);\n'),
    VIG(), SM('d3-s', 'non è pronto a', 1060, -0.6), BIG('d3-t', 'COMPRARE', 1150, 0.0, box=RED)],
    fx=[('cash', 'comprare', 0.0, 0.35), ('stamp', 'comprare', 0.4, 0.4)], ground='w3r')

S('p26', 'non', 'chiedi', [
    WORLD('p26', obj('d4-ph', -60, -110, 0, IMG('phone', 420), rz=-6) + obj('d4-w', 200, 140, 200, extrude('€€€', 150, GOLD, '#7a5a10', layers=10, step=5)),
          [[0, C(0, -60, 0, d=620, ry=16, rx=-4)], ['DUR', C(0, -60, 0, d=460, ry=-10, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#d4-w", { scale: 0.2, y: 300 }, { scale: 1, y: 0, duration: 0.35, ease: "back.out(2)" }, 0.1);\n'),
    VIG(), SM('d4-s', 'non chiedergli subito', 1060, 0.0), BIG('d4-t', 'I SOLDI', 1150, '«soldi» - 0.1', box=RED)],
    fx=[('swipe', 'non', -0.1, 0.3), ('register', 'soldi', -0.1, 0.35)], ground='w3r')

S('p27', 'chiedi', 'salva', [
    WORLD('p27', obj('d5-st', 0, 60, 0, IMG('steps', 560)),
          [[0, C(0, 20, 0, d=900, ry=24, rx=-10)], ['DUR', C(0, 20, 0, d=640, ry=-10, rx=-6), 'power2.out']]),
    J('    tl.fromTo("#d5-st", { scale: 0.4, rotationY: -90 }, { scale: 1, rotationY: 0, duration: 0.45, ease: "back.out(1.6)" }, 0.0);\n'),
    VIG(), SM('d5-s', 'chiedi un sì', 1060, 0.0), BIG('d5-t', 'PICCOLO', 1150, 0.55, box=GRN, col=INK),
    CHIP('d5-e', 'ESEMPIO', 60, 140, 0.1, bg='#fff', col=INK, rot=-4, size=38)],
    fx=[('whoosh', 'chiedi', -0.05, 0.3), ('ding', 'chiedi', 0.55, 0.35)], ground='w3g')

SAVE = (f'<svg viewBox="0 0 64 80" width="150" height="188"><path d="M8 6 H56 V74 L32 56 L8 74 Z" fill="{YEL}" stroke="#111" stroke-width="5" stroke-linejoin="round"/></svg>')
S('p28', 'salva', 'rispondi', [
    WORLD('p28', obj('d6-ph', -60, -110, 0, IMG('phone', 440)) + obj('d6-b', 190, 60, 160, flat(150, 188, SAVE)),
          [[0, C(0, -80, 0, d=640, ry=-18, rx=-4)], ['DUR', C(0, -80, 0, d=480, ry=8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d6-b", { scale: 0, rotationZ: -30 }, { scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(3)" }, 0.15);\n'),
    VIG(), BIG('d6-t', 'SALVA IL POST', 1150, 0.05, box=YEL, col=INK, size=96), CHIP('d6-e', 'ESEMPIO', 60, 140, 0.0, bg='#fff', col=INK, rot=-4, size=38)],
    fx=[('click', 'salva', 0.15, 0.4), ('pop', 'salva', 0.05, 0.3)])

STORY = (f'<div style="position:absolute;inset:0;border-radius:44px;background:linear-gradient(160deg,#ff8fab,#5e60ce)"></div>'
         f'<div style="position:absolute;left:30px;right:30px;top:24px;height:8px;border-radius:4px;background:rgba(255,255,255,0.5)"></div>'
         f'<div style="position:absolute;left:40px;right:40px;top:200px;text-align:center;font:900 54px/1.1 {UB};color:#fff">Qual è il tuo<br>preferito?</div>'
         f'<div id="d7-r" style="position:absolute;left:30px;right:30px;bottom:40px;height:90px;border-radius:45px;border:4px solid #fff;font:600 34px/82px {SF};color:#fff;padding-left:34px">Rispondi…</div>')
S('p29', 'rispondi', 'vieni', [
    WORLD('p29', obj('d7-ph', 0, -110, 0, phone(440, 820, STORY)),
          [[0, C(0, -110, 0, d=640, ry=18, rx=-4)], ['DUR', C(0, -110, 0, d=480, ry=-8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d7-r", { scale: 1 }, { scale: 1.08, duration: 0.12, yoyo: true, repeat: 1 }, 0.4);\n'),
    VIG(), BIG('d7-t', 'RISPONDI', 1150, 0.05, box=PINK, col=INK), CHIP('d7-e', 'ESEMPIO', 60, 140, 0.0, bg='#fff', col=INK, rot=-4, size=38)],
    fx=[('swipe', 'rispondi', -0.1, 0.3), ('typing', 'rispondi', 0.3, 0.3)])

S('p30', 'vieni', 'poi2', [
    WORLD('p30', obj('d8-h', 0, 200, 0, IMG('house', 760)),
          [[0, C(0, 60, 0, d=900, ry=-22, rx=-10)], ['DUR', C(0, 60, 0, d=620, ry=10, rx=-6), 'power2.out']]),
    VIG(), BIG('d8-t', 'VIENI A PROVARE', 1150, 0.05, box=GRN, col=INK, size=88), CHIP('d8-e', 'ESEMPIO', 60, 140, 0.0, bg='#fff', col=INK, rot=-4, size=38)],
    fx=[('ding', 'vieni', 0.05, 0.35), ('whoosh', 'vieni', -0.05, 0.3)], ground='w3g')

S('p31', 'poi2', 'ma', [
    WORLD('p31', obj('e1-st', 0, 80, 0, IMG('steps', 620)) + obj('e1-p', -230, -40, 280, IMG('foot', 220)),
          [[0, C(0, 0, 0, d=900, ry=24, rx=-8)], ['DUR', C(0, 0, 0, d=640, ry=-14, rx=-4), 'power2.inOut']]),
    J('    tl.fromTo("#e1-p", { x: -120, y: 200 }, { x: 0, y: 0, duration: 0.5, ease: "power2.out" }, 0.0);\n'
      '    tl.to("#e1-p", { x: 300, y: -130, duration: 0.6, ease: "power2.inOut" }, «grande» - 0.2);\n'),
    VIG(), SM('e1-s', 'poi la richiesta grande è', 1060, 0.0), BIG('e1-t', 'PIÙ FACILE', 1150, '«facile» - 0.1', box=GRN, col=INK)],
    fx=[('whoosh', 'poi2', -0.05, 0.3), ('tick', 'grande', -0.2, 0.3), ('tick', 'grande', 0.2, 0.3), ('ding', 'facile', -0.1, 0.35)], ground='w3g')

S('p32', 'ma', 'passo', [
    WORLD('p32', obj('e2-ph', 0, -110, 0, IMG('phone', 420)) + obj('e2-ck', 200, 60, 120, flat(150, 150, CHECK.replace('width="64" height="64"', 'width="150" height="150"'))),
          [[0, C(0, -110, 0, d=700, ry=-14, rx=-4)], ['DUR', C(0, -110, 0, d=520, ry=10, rx=-2), 'power2.inOut']], fl=False),
    VIG(), SM('e2-s', 'ma resta sullo', 1060, 0.0), BIG('e2-t', 'STESSO TEMA', 1150, '«tema» - 0.5', box=YEL, col=INK, size=104)],
    fx=[('swipe', 'ma', -0.1, 0.3), ('hit', 'tema', -0.5, 0.3)])

S('p33', 'passo', 'tu', [
    WORLD('p33', obj('e3-st', 0, 60, 0, IMG('steps', 640)) + obj('e3-f', -200, -60, 140, IMG('foot', 240)),
          [[0, C(0, 0, 0, d=820, ry=-20, rx=-8)], ['DUR', C(0, 0, 0, d=600, ry=10, rx=-4), 'power2.out']]),
    J('    tl.fromTo("#e3-f", { x: -160, y: 160 }, { x: 0, y: 0, duration: 0.25, ease: "power2.out" }, 0.0);\n'
      '    tl.to("#e3-f", { x: 180, y: -110, duration: 0.25, ease: "power2.out" }, 0.45);\n'
      '    tl.to("#e3-f", { x: 360, y: -230, duration: 0.25, ease: "power2.out" }, 0.8);\n'),
    VIG(), BIG('e3-t', 'UN PASSO', 1100, -0.3, box=YEL, col=INK), SM('e3-s', 'alla volta', 1250, 0.25)],
    fx=[('thud', 'passo', 0.0, 0.3), ('thud', 'passo', 0.45, 0.3), ('thud', 'passo', 0.8, 0.3)])

# ================================================================ CTA 48.52 - END
S('p34', 'tu', 'scrivi', [
    WORLD('p34', obj('f1-s', -220, 60, 0, SIGN(400)) + obj('f1-st', 230, 90, 0, IMG('steps', 400)),
          [[0, C(0, 0, 0, d=900, ry=16, rx=-6)], ['DUR', C(0, 0, 0, d=700, ry=-12, rx=-4), 'power2.inOut']]),
    VIG(), SM('f1-s0', 'tu chiedi', 1020, 0.0),
    CHIP('f1-a', 'TUTTO SUBITO', 120, 1130, '«tutto»', bg=RED, col='#fff', rot=-3, size=54),
    CHIP('f1-b', 'UN PASSO ALLA VOLTA', 140, 1260, '«passox» - 0.2', bg=GRN, col=INK, rot=2, size=54)],
    fx=[('swoosh', 'tu', -0.05, 0.35), ('pop', 'tutto', 0.0, 0.3), ('pop', 'passox', -0.2, 0.3)])

S('p35', 'scrivi', 'scaletta', [
    WORLD('p35', ''.join(obj(f'f2-w{k}', x, y, z, extrude('PASSO', 90, YEL, '#7a5c00', layers=6, step=4), rz=r) for k, (x, y, z, r) in enumerate([(-360, -520, -400, -12), (380, -380, -600, 10), (-300, 340, -800, 8), (400, 440, -500, -10)])),
          [[0, C(0, 0, 0, d=600, ry=-10, rx=0)], ['DUR', C(0, 0, 0, d=900, ry=10, rx=0), 'none']], fl=False),
    ('<div style="position:absolute;inset:0;background:rgba(0,0,0,0.35)"></div><div style="position:absolute;left:0;right:0;top:250px;text-align:center;font:italic 400 90px/1 ' + SER + ';color:#fff">scrivi nei commenti</div>', ''),
    BIG('f2-w', 'PASSO', 370, '«passo2» - 0.2', box=YEL, col=INK, size=170),
    (commentbar('f2', 'PASSO', 760, dark=False).replace('border:4px solid #d2d2d7', 'border:4px solid #d2d2d7;background:#fff'), commentbar_js('f2', '«passo2» - 0.2', 0.08)),
    (keyboard('f2', 1230, dark=False), '    tl.fromTo("#f2-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);\n' + keys_js('f2', 'PASSO', '«passo2» - 0.2', 0.08)
     + '    tl.fromTo("#f2-pub", { scale: 1 }, { scale: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, «passo2» + 0.6);\n')],
    css=KBCSS, fx=[('swipe', 'scrivi', -0.15, 0.3), ('typing', 'passo2', -0.2, 0.3), ('click', 'passo2', 0.6, 0.4)])

S('p36', 'scaletta', 'END', [
    WORLD('p36', obj('f3-h', -80, 230, -120, IMG('house', 980)) + obj('f3-s', 300, 90, 220, SIGN(600), ry=-14),
          [[0, C(40, 60, 0, d=460, ry=-2, rx=-4)], ['DUR', C(0, 40, 0, d=760, ry=-18, rx=-8), 'power2.inOut']]),
    ('<div id="f3-ov" style="position:absolute;inset:0;background:rgba(0,0,0,0.45)"></div>', '    tl.to("#f3-ov", { opacity: 0, duration: 0.3 }, DUR - 0.6);\n'),
    (dmcard('f3', 380, 'La scaletta dei 3 sì', 'da usare nei tuoi post', dark=False, icon=GRN),
     '    tl.fromTo("#f3-dm", { y: -900, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: "back.out(1.4)" }, 0.0);\n'
     '    tl.fromTo("#f3-doc", { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.4)" }, 0.45);\n'
     '    tl.to("#f3-dm", { y: -1400, opacity: 0, duration: 0.3, ease: "power3.in" }, DUR - 0.6);\n'),
    BIG('f3-t', '3 SÌ', 1110, '«tre» - 0.4', box=GRN, col=INK)],
    fx=[('notif', 'scaletta', 0.0, 0.35), ('pop', 'scaletta', 0.45, 0.25), ('register', 'tre', -0.4, 0.4)])

BED = 0.07; ROOT = '#08060d'
