# apex-ultimi: the scarcity study (Worchel, Lee & Adewole 1975) as 3D motion graphics.
# Two jars, same cookies: the one from the almost-empty jar tastes better, and even more when the jar empties in front of you.
# Then how to use it in a shop (only if it's true) and the CTA. A cut every ~1.2 s, a sound on every cut.
from head import *

JAR10 = lambda p, x=0, y=-150, z=0, w=300: obj(p, x, y, z, IMG('jar10', w))
JAR2 = lambda p, x=0, y=-150, z=0, w=300: obj(p, x, y, z, IMG('jar2', w))
COOK = lambda p, x=0, y=-150, z=0, w=380, rz=0: obj(p, x, y, z, IMG('cookie', w), rz=rz)

def CHIPS(i, text, x, y, bg=YEL, col=INK, rot=-4, size=72):
    """a chip already visible at the first frame of its scene (for the hook)"""
    return (f'<div class="chip" id="{i}" style="left:{x}px;top:{y}px;background:{bg};color:{col};transform:rotate({rot}deg);font-size:{size}px;opacity:1">{text}</div>',
            f'    tl.fromTo("#{i}", {{ scale: 1.15 }}, {{ scale: 1, duration: 0.35, ease: "expo.out" }}, 0);\n')

def POSTER(lines, bg='#fff', border=None, w=560, h=560):
    return poster(f'<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center;padding:0 30px">{lines}</div>', w, h, bg, border)

def CHAT(text, bg, col, i, who='Il tuo locale'):
    return (f'<div style="position:absolute;inset:0;background:linear-gradient(180deg,#1c1c22,#101014)"></div>'
            f'<div style="position:absolute;left:0;right:0;top:70px;text-align:center;font:600 28px/1 {SF};color:#bbb">{who}</div>'
            f'<div id="{i}" style="position:absolute;right:26px;left:60px;top:170px;padding:26px 30px;border-radius:34px 34px 8px 34px;background:{bg};font:700 40px/1.2 {SF};color:{col}">{text}</div>')

XA, XB = xmark(640, RED, 60)
EX = lambda p, y=-150, z=80: obj(p + 'x1', 0, y, z, XA, rz=40) + obj(p + 'x2', 0, y, z, XB, rz=-40)
def EXJS(p, t):
    return (f'    tl.fromTo("#{p}x1", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.14, ease: "power3.out" }}, {t});\n'
            f'    tl.fromTo("#{p}x2", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.14, ease: "power3.out" }}, {t} + 0.14);\n')
ESEMPIO = lambda i, t=0.0: CHIP(i, 'ESEMPIO', 70, 180, t, bg='#fff', col=INK, rot=-5, size=38)

OPEN = [0, C(0, -150, 0, d=780, ry=-14, rx=-6)]

# ================================================================ HOOK 0 - 6.12
S('u01', 'start', 'biscotti', [
    WORLD('u01', JAR10('a1-a', -210, -170, 0, 330) + JAR2('a1-b', 210, -170, 0, 330),
          [OPEN, ['DUR', C(0, -150, 0, d=700, ry=-4, rx=-4), 'power2.out']]),
    J('    tl.fromTo("#a1-b", { scale: 1.08 }, { scale: 1, duration: 0.5, ease: "back.out(2)" }, 0);\n'),
    VIG(), CHIPS('a1-c1', '10', 230, 860, bg='#fff', rot=-6, size=90), CHIPS('a1-c2', '2', 720, 860, bg=RED, col='#fff', rot=5, size=90),
    SM('a1-s', 'due barattoli', 1080, 0.0)],
    fx=[('whoosh-cinematic', 'start', 0.0, 0.5), ('impact-bass-1', 'start', 0.0, 0.5), ('pop', 'start', 0.25, 0.4)])

S('u02', 'biscotti', 'pieno', [
    WORLD('u02', COOK('a2-a', -200, -170, 0, 300, -12) + COOK('a2-b', 200, -170, 0, 300, 12),
          [[0, C(0, -170, 0, d=700, ry=20, rx=-4)], ['DUR', C(0, -170, 0, d=520, ry=-8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#a2-a", { rotationY: -180, scale: 0.4 }, { rotationY: 0, scale: 1, duration: 0.4, ease: "back.out(1.8)" }, 0.0);\n'
      '    tl.fromTo("#a2-b", { rotationY: 180, scale: 0.4 }, { rotationY: 0, scale: 1, duration: 0.4, ease: "back.out(1.8)" }, 0.15);\n'),
    VIG(), SM('a2-s', 'gli stessi', 1060, 0.0), BIG('a2-t', 'BISCOTTI', 1150, 0.1, box='#fff', col=INK)],
    fx=[('pop', 'biscotti', 0.0, 0.35), ('pop', 'biscotti', 0.15, 0.35), ('hit', 'biscotti', 0.1, 0.3)])

S('u03', 'pieno', 'dieci', [
    WORLD('u03', JAR10('a3-j', 0, -170, 0, 340),
          [[0, C(0, -170, 0, d=900, ry=-30, rx=-4)], ['DUR', C(0, -170, 0, d=560, ry=6, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#a3-j", { y: -900 }, { y: 0, duration: 0.4, ease: "bounce.out" }, 0);\n'),
    VIG(), SM('a3-s', 'uno è', 1060, 0.0), BIG('a3-t', 'PIENO', 1150, 0.05, box=GRN, col=INK)],
    fx=[('swoosh', 'pieno', -0.1, 0.35), ('clink', 'pieno', 0.3, 0.45)], ground='w3g')

S('u04', 'dieci', 'altro', [
    WORLD('u04', JAR10('a4-j', -170, -170, 0, 300) + obj('a4-n', 250, -230, 160, extrude('10', 300, '#fff', '#5e60ce', layers=14, step=6)),
          [[0, C(0, -170, 0, d=620, ry=18, rx=-4)], ['DUR', C(0, -170, 0, d=520, ry=-12, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#a4-n", { scale: 0.2, rotationZ: -30 }, { scale: 1, rotationZ: 0, duration: 0.35, ease: "back.out(2.6)" }, 0.0);\n'),
    VIG(), BIG('a4-t', '10 BISCOTTI', 1150, 0.1, box='#fff', col=INK, size=100)],
    fx=[('hit', 'dieci', 0.0, 0.4), ('counter', 'dieci', 0.05, 0.3)])

S('u05', 'altro', 'persone', [
    WORLD('u05', JAR2('a5-j', 0, -170, 0, 320),
          [[0, C(0, -170, 0, d=820, ry=26, rx=-4)], ['DUR', C(0, -170, 0, d=520, ry=-8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#a5-j", { rotationY: 180, scale: 0.5 }, { rotationY: 0, scale: 1, duration: 0.5, ease: "back.out(1.6)" }, 0.0);\n'),
    VIG(), SM('a5-s', "l'altro ne ha", 1060, 0.0), BIG('a5-t', 'SOLO 2', 1150, '«due» - 0.1', box=RED)],
    fx=[('whoosh', 'altro', -0.05, 0.35), ('stamp', 'due', -0.1, 0.45)], ground='w3r')

S('u06', 'persone', 'qual', [
    WORLD('u06', crowd('a6-p') + COOK('a6-c', 0, -420, 200, 200),
          [[0, C(0, -60, 0, d=560, ry=-14, rx=-4)], ['DUR', C(0, -60, 0, d=380, ry=8, rx=-2), 'power2.out']], fl=False),
    J(crowd_js('a6-p', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 0.2, 0.05)
      + '    tl.fromTo("#a6-c", { rotationZ: 0 }, { rotationZ: 360, duration: 1.4, ease: "none" }, 0);\n'),
    VIG(), SM('a6-s', 'le persone', 1060, 0.0), BIG('a6-t', 'ASSAGGIANO', 1150, 0.35, box=YEL, col=INK, size=96)],
    fx=[('swipe', 'persone', -0.1, 0.3), ('crowd', 'persone', 0.1, 0.25), ('hit', 'persone', 0.35, 0.3)])

S('u07', 'qual', 'quello', [
    WORLD('u07', COOK('a7-a', -220, -200, 0, 260) + COOK('a7-b', 220, -200, 0, 260) + obj('a7-q', 0, -460, 120, extrude('?', 260, YEL, '#7a5c00', layers=12, step=6)),
          [[0, C(0, -220, 0, d=760, ry=-20, rx=-4)], ['DUR', C(0, -220, 0, d=560, ry=12, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#a7-q", { scale: 0.2, rotationY: -180 }, { scale: 1, rotationY: 0, duration: 0.4, ease: "back.out(2.2)" }, 0.05);\n'
      '    tl.fromTo("#a7-a", { y: 0 }, { y: -40, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.0);\n'
      '    tl.fromTo("#a7-b", { y: -40 }, { y: 0, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.0);\n'),
    VIG(), SM('a7-s', 'qual è', 1060, 0.0), BIG('a7-t', 'PIÙ BUONO?', 1150, '«buono» - 0.1', box='#fff', col=INK, size=104)],
    fx=[('pop', 'qual', 0.05, 0.35), ('hit', 'buono', -0.1, 0.3)])

S('u08', 'quello', 'stesso', [
    WORLD('u08', obj('a8-j', 0, -170, 0, IMG('jar2', 320, glow='rgba(255,214,10,0.55)')),
          [[0, C(0, -170, 0, d=860, ry=24, rx=-4)], ['DUR', C(0, -170, 0, d=520, ry=-10, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#a8-j", { scale: 0.6 }, { scale: 1, duration: 0.5, ease: "back.out(2)" }, 0.1);\n'),
    VIG(), CHIP('a8-c', 'VINCE', 690, 330, '«vuoto» - 0.2', bg=GRN, rot=6, size=56),
    SM('a8-s', 'per loro, quello del barattolo', 1060, 0.0), BIG('a8-t', 'QUASI VUOTO', 1150, '«vuoto» - 0.15', box=GRN, col=INK, size=96)],
    fx=[('riser', 'quello', 0.0, 0.3), ('ding', 'vuoto', -0.2, 0.45), ('hit', 'vuoto', -0.15, 0.3)], ground='w3g')

S('u09', 'stesso', 'stephen', [
    WORLD('u09', COOK('a9-a', -230, -200, 0, 280) + COOK('a9-b', 230, -200, 0, 280) + obj('a9-eq', 0, -200, 120, extrude('=', 220, '#fff', '#5e60ce', layers=10, step=6)),
          [[0, C(0, -200, 0, d=600, ry=14, rx=-4)], ['DUR', C(0, -200, 0, d=480, ry=-10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#a9-a", { x: -500 }, { x: 0, duration: 0.35, ease: "power3.out" }, 0.0);\n'
      '    tl.fromTo("#a9-b", { x: 500 }, { x: 0, duration: 0.35, ease: "power3.out" }, 0.0);\n'
      '    tl.fromTo("#a9-eq", { scale: 0 }, { scale: 1, duration: 0.25, ease: "back.out(3)" }, 0.3);\n'),
    VIG(), SM('a9-s', 'eppure è lo', 1060, 0.0), BIG('a9-t', 'STESSO BISCOTTO', 1150, 0.3, box='#fff', col=INK, size=80)],
    fx=[('whoosh', 'stesso', -0.05, 0.3), ('clink', 'stesso', 0.3, 0.4)])

# ================================================================ the study 12.49 - 16.76
S('u10', 'stephen', 'psicologo', [
    WORLD('u10', obj('b1-id', 0, -170, 0, idcard('STEPHEN<br>WORCHEL', 'psicologo', 'STUDIO DEL 1975', col='#5e60ce')),
          [[0, C(0, -170, 0, d=700, ry=-26, rx=-4)], ['DUR', C(0, -170, 0, d=440, ry=8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#b1-id", { rotationY: -160, scale: 0.6 }, { rotationY: 0, scale: 1, duration: 0.5, ease: "back.out(1.5)" }, 0.0);\n'),
    VIG(), BIG('b1-t', 'WORCHEL', 1150, 0.3, box='#5e60ce')],
    fx=[('whoosh', 'stephen', -0.05, 0.3), ('cards', 'stephen', 0.1, 0.35), ('pop', 'stephen', 0.3, 0.3)])

S('u11', 'psicologo', 'anno', [
    WORLD('u11', obj('b2-id', 0, -170, 0, idcard('STEPHEN<br>WORCHEL', 'psicologo', 'STUDIO DEL 1975', col='#5e60ce')),
          [[0, C(0, -170, 0, d=440, ry=8, rx=-2)], ['DUR', C(120, -170, 0, d=380, ry=-14, rx=-2), 'power1.inOut']], fl=False),
    VIG(), SM('b2-s', 'psicologo', 1060, 0.0), BIG('b2-t', 'AMERICANO', 1150, '«psicologo» + 0.7', box='#fff', col=INK, size=100)],
    fx=[('swipe', 'psicologo', -0.1, 0.3), ('pop', 'psicologo', 0.7, 0.3)])

S('u12', 'anno', 'ece', [
    WORLD('u12', obj('b3-y', 0, -170, 0, extrude('1975', 300, '#fff', '#5e60ce', layers=16, step=6)),
          [[0, C(0, -170, 0, d=1300, ry=30, rx=-6)], [0.35, C(0, -170, 0, d=520, ry=-6, rx=-2), 'expo.out'], ['DUR', C(0, -170, 0, d=460, ry=-14, rx=-2), 'none']], fl=False),
    VIG(), SM('b3-s', 'nel', 1060, 0.0)],
    fx=[('whoosh-cinematic', 'anno', -0.1, 0.35), ('thud', 'anno', 0.3, 0.4)])

# ================================================================ the twist 16.76 - 26.32
S('u13', 'ece', 'barattolo', [
    WORLD('u13', obj('c1-p', 0, -170, 0, extrude('+', 420, YEL, '#7a5c00', layers=14, step=6)),
          [[0, C(0, -170, 0, d=900, ry=-36, rx=-4)], ['DUR', C(0, -170, 0, d=480, ry=14, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#c1-p", { rotationZ: -90, scale: 0.3 }, { rotationZ: 0, scale: 1, duration: 0.4, ease: "back.out(2.4)" }, 0);\n'),
    VIG(), SM('c1-s', "e c'è", 1060, 0.0), BIG('c1-t', 'DI PIÙ', 1150, '«ece» + 0.4', box=YEL, col=INK)],
    fx=[('glitch', 'ece', -0.1, 0.3), ('hit', 'ece', 0.4, 0.35)])

def NUM(i):
    return flat(420, 200, f'<div style="text-align:center;font:900 190px/200px {UB};color:#fff;letter-spacing:-0.04em;white-space:nowrap" id="{i}">10</div>')
S('u14', 'barattolo', 'occhi', [
    WORLD('u14', JAR10('c2-a', -60, -170, 0, 320) + JAR2('c2-b', -60, -170, 2, 320) + obj('c2-n', 250, -330, 160, NUM('c2-nn')),
          [[0, C(0, -170, 0, d=700, ry=-18, rx=-4)], ['DUR', C(0, -170, 0, d=520, ry=12, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#c2-b", { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power2.inOut" }, «dieci2» - 0.1);\n'
      '    tl.fromTo("#c2-a", { opacity: 1 }, { opacity: 0, duration: 0.45, ease: "power2.inOut" }, «dieci2» - 0.1);\n'
      '    count(tl, "#c2-nn", 10, 2, «dieci2» - 0.1, 0.5);\n'
      '    tl.fromTo("#c2-n", { scale: 1 }, { scale: 1.3, duration: 0.12, yoyo: true, repeat: 1, immediateRender: false }, «due2»);\n'),
    VIG(), SM('c2-s', 'se il barattolo passa', 1060, 0.0), BIG('c2-t', 'DA 10 A 2', 1150, '«due2» - 0.1', box=RED, size=110)],
    fx=[('whoosh', 'barattolo', -0.05, 0.3), ('counter', 'dieci2', -0.1, 0.4), ('stamp', 'due2', -0.1, 0.4)], ground='w3r')

S('u15', 'occhi', 'buoni', [
    WORLD('u15', JAR2('c3-j', 0, -170, 0, 320) + COOK('c3-c', 0, -150, 300, 200),
          [[0, C(0, -170, 0, d=760, ry=20, rx=-4)], ['DUR', C(0, -170, 0, d=420, ry=-6, rx=-2), 'power2.in']], fl=False),
    J('    tl.fromTo("#c3-c", { y: 0, scale: 0.3, opacity: 0 }, { y: -360, scale: 1, opacity: 1, duration: 0.6, ease: "back.out(1.6)" }, «quei» + 0.2);\n'
      '    tl.fromTo("#c3-c", { rotationZ: 0 }, { rotationZ: 200, duration: 2.0, ease: "none" }, «quei» + 0.2);\n'),
    VIG(), SM('c3-s', 'davanti ai tuoi occhi', 1060, 0.0), BIG('c3-t', 'QUEI BISCOTTI', 1150, '«quei» + 0.1', box='#fff', col=INK, size=96)],
    fx=[('swipe', 'occhi', -0.1, 0.3), ('swoosh', 'quei', 0.2, 0.35)])

S('u16', 'buoni', 'finendo', [
    WORLD('u16', obj('c4-c', 0, -180, 0, IMG('cookie', 460, glow='rgba(255,214,10,0.5)')),
          [[0, C(0, -180, 0, d=900, ry=-24, rx=-4)], ['DUR', C(0, -180, 0, d=560, ry=10, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#c4-c", { scale: 0.4, rotationZ: -40 }, { scale: 1, rotationZ: 0, duration: 0.45, ease: "back.out(2.2)" }, 0);\n'),
    VIG(), SM('c4-s', 'sembrano ancora', 1060, 0.0), BIG('c4-t', 'PIÙ BUONI', 1150, 0.05, box=GRN, col=INK)],
    fx=[('sparkle', 'buoni', 0.0, 0.4), ('hit', 'buoni', 0.05, 0.35)], ground='w3g')

S('u17', 'finendo', 'enel', [
    WORLD('u17', obj('c5-h', 0, -170, 0, IMG('hour', 300)),
          [[0, C(0, -170, 0, d=760, ry=26, rx=-4)], ['DUR', C(0, -170, 0, d=500, ry=-12, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#c5-h", { rotationZ: 180 }, { rotationZ: 0, duration: 0.6, ease: "back.out(1.4)" }, 0.0);\n'),
    VIG(), SM('c5-s', 'quello che sta finendo', 1060, 0.0), BIG('c5-t', 'LO VOGLIAMO', 1150, '«vogliamo» - 0.05', box=YEL, col=INK, size=98)],
    fx=[('rev', 'finendo', 0.0, 0.3), ('tick', 'finendo', 0.3, 0.3), ('hit', 'vogliamo', -0.05, 0.4)])

# ================================================================ in your shop 26.32 - 44.80
S('u18', 'enel', 'non', [
    WORLD('u18', obj('d1-sh', 0, 40, 0, shop('LOCALE', '#5e60ce')),
          [[0, C(0, 40, 0, d=760, ry=-20, rx=-6)], ['DUR', C(0, 40, 0, d=480, ry=-8, rx=-3), 'power3.out']]),
    VIG(), SM('d1-s', 'e nel tuo', 1060, 0.0), BIG('d1-t', 'LAVORO?', 1150, '«enel» + 0.5', box='#fff', col=INK)],
    fx=[('swipe', 'enel', -0.15, 0.3), ('ding', 'enel', 0.5, 0.3)])

P_OLD = POSTER(f'<div style="font:900 70px/1.08 {UB};color:#1b1420">ABBIAMO<br>LE TORTE</div>', '#e9e6ef', w=540, h=420)
S('u19', 'non', 'restano', [
    WORLD('u19', obj('d2-p', 0, -280, 0, P_OLD, ry=-6) + EX('d2-', -280, 60) + obj('d2-c', 0, 120, 120, IMG('cake', 300)),
          [[0, C(0, -140, 0, d=760, ry=18, rx=-4)], ['DUR', C(0, -140, 0, d=560, ry=-8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d2-p", { rotationY: 120, scale: 0.6 }, { rotationY: 0, scale: 1, duration: 0.42, ease: "back.out(1.6)" }, 0.0);\n' + EXJS('d2-', '«torte» + 0.2')),
    VIG(), ESEMPIO('d2-e', 0.1), SM('d2-s', 'non dire', 1060, 0.0)],
    fx=[('swoosh', 'non', 0.0, 0.35), ('stamp', 'torte', 0.2, 0.45), ('tear', 'torte', 0.35, 0.3)], ground='w3r')

P_NEW = POSTER(f'<div style="font:500 40px/1 {UB};letter-spacing:0.12em;color:#8a8094">OGGI</div><div style="font:900 74px/1.05 {UB};color:#1b1420">RESTANO<br><span style="color:{RED}">4 TORTE</span></div>', '#fff', GRN, w=560, h=440)
S('u20', 'restano', 'non2', [
    WORLD('u20', obj('d3-p', 0, -280, 0, P_NEW, ry=6) + ''.join(obj(f'd3-c{k}', -270 + k * 180, 150, 120 - abs(k - 1.5) * 40, IMG('cake', 190)) for k in range(4)),
          [[0, C(0, -140, 0, d=700, ry=-16, rx=-4)], ['DUR', C(0, -140, 0, d=540, ry=10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d3-p", { rotationY: -180 }, { rotationY: 0, duration: 0.45, ease: "back.out(1.5)" }, 0.0);\n'
      + ''.join(f'    tl.fromTo("#d3-c{k}", {{ y: -700, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: "bounce.out" }}, «quattro» - 0.3 + {k * 0.1:.2f});\n' for k in range(4))),
    VIG(), ESEMPIO('d3-e', 0.0), SM('d3-s', 'ma restano', 1060, 0.0), BIG('d3-t', '4 TORTE', 1150, '«quattro» - 0.1', box=GRN, col=INK)],
    fx=[('flutter', 'restano', 0.0, 0.35)] + [('thud', 'quattro', -0.3 + k * 0.1, 0.25) for k in range(4)] + [('hit', 'quattro', -0.1, 0.3)], ground='w3g')

S('u21', 'non2', 'sabato2', [
    WORLD('u21', obj('d4-ph', 0, -140, 0, phone(440, 860, CHAT('Prenota per sabato.', '#3a3a40', '#fff', 'd4-m'))) + EX('d4-', -250, 80),
          [[0, C(0, -150, 0, d=760, ry=-20, rx=-4)], ['DUR', C(0, -150, 0, d=560, ry=6, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d4-m", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" }, 0.2);\n' + EXJS('d4-', '«sabato» + 0.4')),
    VIG(), ESEMPIO('d4-e', 0.0), SM('d4-s', 'non dire', 1060, 0.0)],
    fx=[('notif', 'non2', 0.2, 0.35), ('stamp', 'sabato', 0.4, 0.4)], ground='w3r')

S('u22', 'sabato2', 'storie', [
    WORLD('u22', obj('d5-c', 0, -170, 0, slots_cal('SAB', 0, GRN)) + obj('d5-f', 0, -170, 2, slots_cal('SAB', 13, GRN)),
          [[0, C(0, -170, 0, d=660, ry=-18, rx=-4)], ['DUR', C(0, -170, 0, d=460, ry=10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d5-f .slot", { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.14, ease: "back.out(2)", stagger: 0.05 }, 0.1);\n'),
    VIG(), ESEMPIO('d5-e', 0.0), SM('d5-s', 'sabato restano', 1060, 0.0), BIG('d5-t', '3 POSTI', 1150, '«tre» - 0.1', box=GRN, col=INK)],
    fx=[('cards', 'sabato2', 0.1, 0.35), ('tick', 'sabato2', 0.4, 0.25), ('tick', 'sabato2', 0.7, 0.25), ('ding', 'tre', -0.1, 0.4)], ground='w3g')

STORY = (f'<div style="position:absolute;inset:0;background:linear-gradient(160deg,#ff8fab,#5e60ce)"></div>'
         f'<div style="position:absolute;left:20px;right:20px;top:24px;height:6px;border-radius:3px;background:rgba(255,255,255,0.5)"></div>'
         f'<div style="position:absolute;left:24px;top:52px;display:flex;align-items:center;gap:12px"><i style="width:50px;height:50px;border-radius:50%;background:#fff"></i><b style="font:700 26px/1 {SF};color:#fff">il_tuo_locale</b></div>'
         f'<div id="d6-st" style="position:absolute;left:40px;right:40px;top:300px;padding:28px 10px;border-radius:24px;background:#fff;transform:rotate(-4deg);text-align:center;font:900 46px/1.1 {UB};color:#1b1420">SABATO<br><span style="color:{RED}">ULTIMI 3 POSTI</span></div>')
S('u23', 'storie', 'ma', [
    WORLD('u23', obj('d6-ph', 0, -140, 0, phone(440, 860, STORY)),
          [[0, C(0, -140, 0, d=680, ry=20, rx=-4)], ['DUR', C(0, -140, 0, d=480, ry=-8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d6-ph", { y: 800, rotationX: 40 }, { y: 0, rotationX: 0, duration: 0.45, ease: "back.out(1.4)" }, 0.0);\n'
      '    tl.fromTo("#d6-st", { scale: 0, rotation: -30 }, { scale: 1, rotation: -4, duration: 0.3, ease: "back.out(2.6)" }, 0.5);\n'),
    VIG(), SM('d6-s', 'e aggiornalo nelle', 1060, 0.0), BIG('d6-t', 'STORIE', 1150, '«storie» + 1.0', box=PINK, col=INK)],
    fx=[('swoosh', 'storie', -0.05, 0.35), ('pop', 'storie', 0.5, 0.35), ('hit', 'storie', 1.0, 0.3)])

# ================================================================ the limit 37.68 - 44.80
S('u24', 'ma', 'scrivi', [
    WORLD('u24', obj('e1-w', 0, -170, 0, warn(460)),
          [[0, C(0, -170, 0, d=900, ry=-34, rx=-4)], ['DUR', C(0, -170, 0, d=500, ry=10, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#e1-w", { rotationZ: -14 }, { rotationZ: 0, duration: 0.6, ease: "elastic.out(1, 0.35)" }, 0);\n'),
    VIG(), SM('e1-s', 'ma solo se è', 1060, 0.0), BIG('e1-t', 'VERO', 1150, '«vero» - 0.1', box=YEL, col=INK, size=140)],
    fx=[('riser', 'ma', -0.1, 0.25), ('hit', 'vero', -0.1, 0.4)])

TSIGN = POSTER(f'<div style="font:900 62px/1.05 {UB};color:{RED}">ULTIMI<br>POSTI!</div>', '#fff', RED, w=380, h=300)
S('u25', 'scrivi', 'vuoto2', [
    WORLD('u25', obj('e2-s', 0, -330, 0, TSIGN, rz=-4) + obj('e2-t', 0, 120, 60, IMG('table', 520)),
          [[0, C(0, -120, 0, d=760, ry=16, rx=-6)], ['DUR', C(0, -120, 0, d=560, ry=-10, rx=-4), 'power2.out']], fl=False),
    J('    tl.fromTo("#e2-s", { y: -600, rotationZ: -30 }, { y: 0, rotationZ: 0, duration: 0.45, ease: "back.out(1.6)" }, 0.1);\n'),
    VIG(), SM('e2-s0', 'se scrivi', 1060, 0.0), BIG('e2-tt', 'ULTIMI POSTI', 1150, '«scrivi» + 0.5', box='#fff', col=INK, size=96)],
    fx=[('swipe', 'scrivi', -0.1, 0.3), ('thud', 'scrivi', 0.5, 0.4)])

S('u26', 'vuoto2', 'cliente', [
    WORLD('u26', ''.join(obj(f'e3-t{k}', x, 140, z, IMG('table', 360)) for k, (x, z) in enumerate([(-300, -300), (300, -300), (0, 0)])),
          [[0, C(0, 0, 0, d=900, ry=-14, rx=-10)], ['DUR', C(0, 0, 0, d=760, ry=6, rx=-8), 'power1.out']]),
    VIG(), SM('e3-s', 'e il locale è', 1060, 0.0), BIG('e3-t', 'VUOTO', 1150, 0.0, box=RED)],
    fx=[('glitch', 'vuoto2', -0.05, 0.35), ('hit', 'vuoto2', 0.0, 0.35)], ground='w3r')

S('u27', 'cliente', 'crede', [
    WORLD('u27', obj('e4-p', -150, 60, 0, person('#8d7fa1', 300)) + obj('e4-m', 170, -180, 160, magnifier(300)) + obj('e4-t', 170, -180, 120, IMG('table', 200)),
          [[0, C(0, -40, 0, d=700, ry=16, rx=-4)], ['DUR', C(0, -40, 0, d=520, ry=-12, rx=-2), 'power2.inOut']]),
    J('    tl.fromTo("#e4-m", { x: -260, rotationZ: -20 }, { x: 0, rotationZ: 0, duration: 0.5, ease: "power2.out" }, 0.1);\n'),
    VIG(), SM('e4-s', 'il cliente', 1060, 0.0), BIG('e4-t', 'SE NE ACCORGE', 1150, '«cliente» + 0.6', box='#fff', col=INK, size=86)],
    fx=[('scan', 'cliente', 0.1, 0.35), ('pop', 'cliente', 0.6, 0.3)])

S('u28', 'crede', 'tu', [
    WORLD('u28', obj('e5-h', 0, -170, 0, extrude('?!', 380, RED, '#6e0f18', layers=14, step=6)),
          [[0, C(0, -170, 0, d=820, ry=-36, rx=-4)], ['DUR', C(0, -170, 0, d=460, ry=14, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#e5-h", { scale: 0.3, rotationZ: 30 }, { scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(2.8)" }, 0);\n'),
    VIG(), SM('e5-s', 'e non ti crede', 1060, 0.0), BIG('e5-t', 'PIÙ', 1150, '«crede» + 0.3', box=RED, size=140)],
    fx=[('stamp', 'crede', 0.0, 0.4), ('hit', 'crede', 0.3, 0.35)], ground='w3r')

# ================================================================ CTA 44.80 - END
S('u29', 'tu', 'scrivi2', [
    WORLD('u29', obj('f1-h', -170, -170, 0, IMG('hour', 230)) + JAR2('f1-j', 170, -170, 0, 260),
          [[0, C(0, -170, 0, d=680, ry=20, rx=-4)], ['DUR', C(0, -170, 0, d=500, ry=-8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#f1-h", { y: -700 }, { y: 0, duration: 0.4, ease: "bounce.out" }, 0.0);\n'
      '    tl.fromTo("#f1-j", { y: -700 }, { y: 0, duration: 0.4, ease: "bounce.out" }, 0.15);\n'),
    VIG(), SM('f1-s', 'tu lo dici quando', 1060, 0.0), BIG('f1-t', 'STAI FINENDO?', 1150, '«finendo2» - 0.1', box=YEL, col=INK, size=96)],
    fx=[('swoosh', 'tu', -0.05, 0.35), ('thud', 'tu', 0.3, 0.3), ('thud', 'tu', 0.45, 0.3), ('pop', 'finendo2', -0.1, 0.3)])

S('u30', 'scrivi2', 'mando', [
    WORLD('u30', ''.join(obj(f'f2-c{k}', x, y, z, IMG('cookie', 170), rz=r) for k, (x, y, z, r) in enumerate([(-360, -520, -400, -12), (380, -380, -600, 10), (-300, 340, -800, 8), (400, 440, -500, -10)])),
          [[0, C(0, 0, 0, d=600, ry=-10, rx=0)], ['DUR', C(0, 0, 0, d=900, ry=10, rx=0), 'none']], fl=False),
    ('<div style="position:absolute;inset:0;background:rgba(0,0,0,0.35)"></div><div style="position:absolute;left:0;right:0;top:250px;text-align:center;font:italic 400 90px/1 ' + SER + ';color:#fff">scrivi nei commenti</div>', ''),
    BIG('f2-w', 'ULTIMI', 370, '«ultimi» - 0.2', box=YEL, col=INK, size=170),
    (commentbar('f2', 'ULTIMI', 760, dark=False).replace('border:4px solid #d2d2d7', 'border:4px solid #d2d2d7;background:#fff'), commentbar_js('f2', '«ultimi» - 0.2', 0.08)),
    (keyboard('f2', 1230, dark=False), '    tl.fromTo("#f2-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);\n' + keys_js('f2', 'ULTIMI', '«ultimi» - 0.2', 0.08)
     + '    tl.fromTo("#f2-pub", { scale: 1 }, { scale: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, «ultimi» + 0.5);\n')],
    css=KBCSS, fx=[('swipe', 'scrivi2', -0.15, 0.3), ('typing', 'ultimi', -0.2, 0.3), ('click', 'ultimi', 0.5, 0.4)])

S('u31', 'mando', 'END', [
    WORLD('u31', JAR10('f3-a', -210, -170, 0, 330) + JAR2('f3-b', 210, -170, 0, 330),
          [[0, C(0, -150, 0, d=600, ry=0, rx=-3)], ['DUR', C(0, -150, 0, d=780, ry=-14, rx=-6), 'power2.inOut']]),
    ('<div id="f3-ov" style="position:absolute;inset:0;background:rgba(0,0,0,0.45)"></div>', '    tl.to("#f3-ov", { opacity: 0, duration: 0.3 }, DUR - 0.5);\n'),
    (dmcard('f3', 420, 'Frasi "ultimi"', 'pronte da copiare', dark=False, icon=RED),
     '    tl.fromTo("#f3-dm", { y: -900, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: "back.out(1.4)" }, 0.0);\n'
     '    tl.fromTo("#f3-doc", { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.4)" }, 0.4);\n'
     '    tl.to("#f3-dm", { y: -1400, opacity: 0, duration: 0.3, ease: "power3.in" }, DUR - 0.5);\n'),
    BIG('f3-t', 'FRASI PRONTE', 1110, '«frasi» - 0.15', box=GRN, col=INK, size=96), J('    tl.to("#f3-t", { opacity: 0, duration: 0.25 }, DUR - 0.45);\n')],
    fx=[('notif', 'mando', 0.0, 0.35), ('pop', 'mando', 0.4, 0.25), ('register', 'pronte', 0.2, 0.4)])

BED = 0.07; ROOT = '#08060d'
