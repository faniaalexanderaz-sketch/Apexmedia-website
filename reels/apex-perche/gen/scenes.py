# apex-perche: the "because" study (Langer, Blank & Chanowitz 1978) as 3D motion graphics.
# Same request, two phrasings: 60% say yes to the plain one, 93% when it carries a "perché" (even a reason that says nothing).
# Then how to use it in a shop's posters and messages, and the limit (small requests only). A cut every ~1.5 s, a sound on every cut.
from head import *

COP = lambda p, x=0, z=0: obj(p, x, 250, z, copier())
BA = lambda p, x, y, z, ry=0, w=520: obj(p, x, y, z, bubble('Posso<br>passare?', w=w, h=200, bg='#e9e6ef', size=48), ry=ry)
BB = lambda p, x, y, z, ry=0, w=560: obj(p, x, y, z, bubble('Posso passare,<br><span style="background:#111;color:#ffd60a;padding:0 10px;border-radius:10px">perché</span>…?', w=w, h=210, bg=YEL, size=46, tail='r'), ry=ry)

# ================================================================ HOOK 0 - 1.16
S('r01', 'start', 'due', [
    WORLD('r01', COP('a1-cp') + BA('a1-a', -240, -150, 140, 12) + BB('a1-b', 240, -340, 180, -12),
          [[0, C(0, 40, 0, d=900, ry=-20, rx=-8)], ['DUR', C(0, 20, 0, d=640, ry=-6, rx=-5), 'power2.out']]),
    J('    tl.fromTo("#a1-b", { scale: 0.6, rotationY: -40 }, { scale: 1, rotationY: 0, duration: 0.45, ease: "back.out(2)" }, 0);\n'),
    VIG(),
    ('<div class="chip" id="a1-c" style="left:250px;top:1150px;background:#ffd60a;color:#111;font-size:76px;transform:rotate(-3deg);opacity:1">60% → 93%</div>',
     '    tl.fromTo("#a1-c", { scale: 1.15 }, { scale: 1, duration: 0.35, ease: "expo.out" }, 0);\n'),
    SM('a1-s', 'stessa richiesta', 1030, 0.0)],
    fx=[('whoosh-cinematic', 'start', 0.0, 0.5), ('impact-bass-1', 'start', 0.0, 0.5), ('pop', 'start', 0.2, 0.4)])

S('r02', 'due', 'prima', [
    WORLD('r02', BA('a2-a', -230, -280, 0, 10) + BB('a2-b', 230, -40, 0, -10),
          [[0, C(0, -160, 0, d=700, ry=24, rx=-4)], ['DUR', C(0, -160, 0, d=460, ry=-10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#a2-a", { rotationY: -180, scale: 0.5 }, { rotationY: 0, scale: 1, duration: 0.4, ease: "back.out(1.8)" }, 0.0);\n'
      '    tl.fromTo("#a2-b", { rotationY: 180, scale: 0.5 }, { rotationY: 0, scale: 1, duration: 0.4, ease: "back.out(1.8)" }, 0.25);\n'),
    VIG(), BIG('a2-t', 'DUE FRASI', 1150, 0.1, box='#fff', col=INK)],
    fx=[('pop', 'due', 0.0, 0.35), ('pop', 'due', 0.25, 0.35), ('hit', 'due', 0.1, 0.3)])

S('r03', 'prima', 'si', [
    WORLD('r03', crowd('a3-p'), [[0, C(0, 0, 0, d=520, ry=-14, rx=-4)], ['DUR', C(0, 0, 0, d=330, ry=8, rx=-2), 'power2.out']], fl=False),
    J(crowd_js('a3-p', [0, 2, 3, 5, 7, 9], '«sei»', 0.08)),
    VIG(), SM('a3-s', 'con la prima', 1060, 0.0), BIG('a3-t', '6 SU 10', 1150, '«sei» - 0.05', box=YEL, col=INK)],
    fx=[('swipe', 'prima', -0.1, 0.3)] + [('pop', 'sei', k * 0.08, 0.2) for k in range(0, 6, 2)] + [('hit', 'sei', -0.05, 0.3)])

S('r04', 'si', 'seconda', [
    WORLD('r04', obj('a4-w', 0, -120, 0, extrude('SÌ', 380, GRN, '#0d5a26', layers=14, step=6)),
          [[0, C(0, -120, 0, d=900, ry=-40, rx=-4)], ['DUR', C(0, -120, 0, d=420, ry=12, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#a4-w", { rotationZ: -30, scale: 0.4 }, { rotationZ: 0, scale: 1, duration: 0.35, ease: "back.out(2.6)" }, 0);\n'),
    VIG()],
    fx=[('ding', 'si', 0.0, 0.4)], ground='w3g')

S('r05', 'seconda', 'differenza', [
    WORLD('r05', crowd('a5-p'), [[0, C(0, 0, 0, d=330, ry=10, rx=-2)], ['DUR', C(0, 0, 0, d=420, ry=-10, rx=-4), 'power2.inOut']], fl=False),
    J(crowd_js('a5-p', [0, 1, 2, 3, 4, 5, 6, 7, 8], '«nove» - 0.3', 0.05)
      + '    tl.to("#a5-p9-on", { opacity: 0.35, duration: 0.2 }, «nove» + 0.3);\n'),
    VIG(), SM('a5-s', 'con la seconda, più di', 1060, 0.0), BIG('a5-t', '9 SU 10', 1150, '«nove» - 0.05', box=GRN, col=INK)],
    fx=[('swipe', 'seconda', -0.1, 0.3)] + [('pop', 'nove', -0.3 + k * 0.1, 0.2) for k in range(5)] + [('cash', 'nove', 0.1, 0.4)])

S('r06', 'differenza', 'psicologa', [
    WORLD('r06', obj('a6-w', 0, -160, 0, extrude('PERCHÉ', 210, YEL, '#7a5c00', layers=16, step=5)),
          [[0, C(0, -160, 0, d=1000, ry=40, rx=-6)], ['DUR', C(0, -160, 0, d=520, ry=-16, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#a6-w", { opacity: 0, filter: "blur(30px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.4, ease: "power2.out" }, «parola» - 0.3);\n'),
    VIG(), SM('a6-s', 'e la differenza è', 1060, 0.0), BIG('a6-t', 'UNA PAROLA', 1150, '«parola» - 0.1', box='#fff', col=INK)],
    fx=[('riser', 'differenza', 0.0, 0.35), ('sparkle', 'parola', -0.3, 0.35), ('hit', 'parola', -0.1, 0.3)])

# ================================================================ the experiment 9.52 - 22.56
S('r07', 'psicologa', 'anno', [
    WORLD('r07', obj('b1-id', 0, -150, 0, idcard('ELLEN<br>LANGER', 'psicologa', 'STUDIO DEL 1978')),
          [[0, C(0, -150, 0, d=700, ry=-26, rx=-4)], ['DUR', C(0, -150, 0, d=420, ry=8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#b1-id", { rotationY: -160, scale: 0.6 }, { rotationY: 0, scale: 1, duration: 0.5, ease: "back.out(1.5)" }, 0.0);\n'),
    VIG(), SM('b1-s', 'la psicologa', 1060, 0.0), BIG('b1-t', 'ELLEN LANGER', 1150, '«langer» - 0.2', box=BLUE, size=96)],
    fx=[('whoosh', 'psicologa', -0.05, 0.3), ('cards', 'psicologa', 0.1, 0.35), ('pop', 'langer', -0.2, 0.3)])

S('r08', 'anno', 'esperimento', [
    WORLD('r08', obj('b2-y', 0, -140, 0, extrude('1978', 300, '#fff', '#5e60ce', layers=16, step=6)),
          [[0, C(0, -140, 0, d=1300, ry=30, rx=-6)], [0.35, C(0, -140, 0, d=520, ry=-6, rx=-2), 'expo.out'], ['DUR', C(0, -140, 0, d=440, ry=-14, rx=-2), 'none']], fl=False),
    VIG(), SM('b2-s', 'nel', 1060, 0.0)],
    fx=[('whoosh-cinematic', 'anno', -0.1, 0.35), ('thud', 'anno', 0.3, 0.4)])

S('r09', 'esperimento', 'persona', [
    WORLD('r09', obj('b3-cb', 0, -130, 0, clipboard()),
          [[0, C(0, -130, 0, d=640, ry=22, rx=6)], ['DUR', C(0, -130, 0, d=400, ry=-10, rx=2), 'power2.out']], fl=False),
    J('    tl.fromTo("#b3-cb", { y: 900, rotationX: 60 }, { y: 0, rotationX: 0, duration: 0.42, ease: "back.out(1.5)" }, 0.0);\n'),
    VIG(), BIG('b3-t', "L'ESPERIMENTO", 1150, 0.15, box=YEL, col=INK, size=92)],
    fx=[('swoosh', 'esperimento', -0.05, 0.35), ('stamp', 'esperimento', 0.15, 0.35)])

S('r10', 'persona', 'fotocopie', [
    WORLD('r10', COP('b4-cp', 180) + obj('b4-a', 180, 70, 260, person('#8d7fa1', 280)) + obj('b4-b', -320, 70, 200, person(GOLD, 280)),
          [[0, C(-80, 90, 0, d=820, ry=18, rx=-6)], ['DUR', C(-20, 90, 0, d=600, ry=-6, rx=-4), 'power1.inOut']]),
    J('    tl.fromTo("#b4-b", { x: -700 }, { x: 0, duration: 1.1, ease: "power2.out" }, 0.0);\n'
      '    tl.fromTo("#b4-b", { y: 0 }, { y: -26, duration: 0.14, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0.0);\n'),
    VIG(), SM('b4-s', 'una persona si avvicina', 1060, 0.0)],
    fx=[('whoosh', 'persona', -0.05, 0.3), ('tick', 'persona', 0.2, 0.3), ('tick', 'persona', 0.5, 0.3), ('tick', 'persona', 0.8, 0.3)])

SHEETS = ''.join(obj(f'b5-s{k}', 0, -60, 0, sheet(240, 330), rz=0) for k in range(5))
S('r11', 'fotocopie', 'chiede', [
    WORLD('r11', COP('b5-cp') + SHEETS, [[0, C(0, 120, 0, d=520, ry=-24, rx=-8)], ['DUR', C(0, 100, 0, d=380, ry=-8, rx=-4), 'power2.out']]),
    J(''.join(f'    tl.fromTo("#b5-s{k}", {{ x: 0, y: 0, rotationZ: 0, opacity: 0 }}, {{ x: {[-380, 380, -260, 300, 0][k]}, y: {[-240, -300, -470, -480, -560][k]}, rotationZ: {[-24, 20, -10, 14, 4][k]}, opacity: 1, duration: 0.4, ease: "power3.out" }}, {0.05 + k * 0.08:.2f});\n' for k in range(5))),
    VIG(), BIG('b5-t', 'FOTOCOPIE', 1150, 0.05, box=YEL, col=INK)],
    fx=[('scan', 'fotocopie', 0.0, 0.4), ('flutter', 'fotocopie', 0.1, 0.35)])

FAN = ''.join(obj(f'b6-f{k}', -60 + k * 50, 120, -20 * k, sheet(220, 300), rz=-24 + k * 12) for k in range(5))
S('r12', 'chiede', 'posso', [
    WORLD('r12', obj('b6-b', 0, -300, 60, bubble('Scusi,<br>ho 5 pagine.', w=620, h=220, size=54)) + FAN,
          [[0, C(0, -80, 0, d=640, ry=-16, rx=-4)], ['DUR', C(0, -80, 0, d=420, ry=10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#b6-b", { scale: 0, rotationZ: -12 }, { scale: 1, rotationZ: 0, duration: 0.34, ease: "back.out(2.4)" }, 0.2);\n'
      + ''.join(f'    tl.fromTo("#b6-f{k}", {{ opacity: 0, y: 200 }}, {{ opacity: 1, y: 0, duration: 0.25, ease: "back.out(2)" }}, «pagine» - 0.4 + {k * 0.06:.2f});\n' for k in range(5))),
    VIG(), BIG('b6-t', '5 PAGINE', 1150, '«pagine» - 0.1', box='#fff', col=INK)],
    fx=[('pop', 'chiede', 0.2, 0.35), ('cards', 'pagine', -0.4, 0.35), ('hit', 'pagine', -0.1, 0.3)])

S('r13', 'posso', 'dice', [
    WORLD('r13', obj('b7-b', 0, -180, 0, bubble('Posso passare<br>prima io?', w=760, h=250, bg='#e9e6ef', size=60)) + obj('b7-p', -330, 250, -200, person(GOLD, 240)),
          [[0, C(0, -120, 0, d=700, ry=18, rx=-4)], ['DUR', C(0, -120, 0, d=460, ry=-12, rx=-2), 'power2.inOut']]),
    J('    tl.fromTo("#b7-b", { scale: 0.2, rotationY: -60 }, { scale: 1, rotationY: 0, duration: 0.4, ease: "back.out(2)" }, 0.0);\n'),
    VIG(), BIG('b7-t', 'PRIMA IO?', 1150, '«prima2» - 0.1', box='#fff', col=INK)],
    fx=[('swipe', 'posso', -0.1, 0.3), ('pop', 'posso', 0.05, 0.35), ('hit', 'prima2', -0.1, 0.3)])

def PCT(i, w=820):
    return flat(w, 170, f'<div style="text-align:center;font:900 150px/170px {UB};color:#fff;letter-spacing:-0.04em;white-space:nowrap"><span id="{i}">0</span>%</div>')
S('r14', 'dice', 'cambia', [
    WORLD('r14', obj('b8-bar', 0, 430, 0, bar(360, 390, 300, YEL, '#9a7d00', '#ffe46b', 'SÌ')) + obj('b8-l', 0, -170, 0, PCT('b8-n')),
          [[0, C(0, 120, 0, d=900, ry=24, rx=-8)], ['DUR', C(0, 120, 0, d=640, ry=-14, rx=-6), 'power2.out']]),
    J('    tl.fromTo("#b8-bar", { scaleY: 0.02 }, { scaleY: 1, duration: 0.6, ease: "back.out(1.3)" }, «sessanta» - 0.4);\n'
      '    count(tl, "#b8-n", 0, 60, «sessanta» - 0.4, 0.6);\n'),
    VIG(), SM('b8-s', 'dice sì il', 1060, 0.0), BIG('b8-t', '60%', 1150, '«sessanta» + 0.2', box=YEL, col=INK)],
    fx=[('counter', 'sessanta', -0.4, 0.4), ('hit', 'sessanta', 0.2, 0.3)])

# ================================================================ the new phrase 22.56 - 31.28
S('r15', 'cambia', 'posso2', [
    WORLD('r15', obj('c1-b', 0, -180, 0, bubble('Posso passare<br>prima io?', w=760, h=250, bg='#e9e6ef', size=60)),
          [[0, C(0, -180, 0, d=620, ry=-14, rx=-4)], ['DUR', C(0, -180, 0, d=480, ry=10, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#c1-b", { rotationY: 0 }, { rotationY: 360, duration: 0.6, ease: "power3.inOut" }, 0.1);\n'),
    VIG(), SM('c1-s', 'poi cambia', 1060, 0.0), BIG('c1-t', 'FRASE', 1150, '«cambia» + 0.3', box='#fff', col=INK)],
    fx=[('whoosh', 'cambia', 0.05, 0.35), ('flutter', 'cambia', 0.2, 0.3), ('pop', 'cambia', 0.3, 0.3)])

NEWB = bubble('Posso passare prima io, <span style="background:#111;color:#ffd60a;padding:0 12px;border-radius:12px">perché</span> devo fare delle fotocopie?', w=900, h=360, bg=YEL, size=58, tail='r')
S('r16', 'posso2', 'ovvio', [
    WORLD('r16', obj('c2-b', 0, -170, 0, NEWB), [[0, C(0, -170, 0, d=560, ry=16, rx=-4)], ['DUR', C(0, -170, 0, d=380, ry=-8, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#c2-b", { scale: 0.3, rotationY: -60 }, { scale: 1, rotationY: 0, duration: 0.4, ease: "back.out(1.8)" }, 0.0);\n'),
    VIG(), BIG('c2-t', 'PERCHÉ', 1180, '«perche» - 0.1', box='#111', col=YEL)],
    fx=[('pop', 'posso2', 0.0, 0.35), ('typing', 'posso2', 0.2, 0.3), ('hit', 'perche', -0.1, 0.45), ('sparkle', 'perche', 0.0, 0.3)])

S('r17', 'ovvio', 'altro', [
    WORLD('r17', obj('c3-q', 0, -140, 0, extrude('?!', 380, RED, '#6e0f18', layers=14, step=6)),
          [[0, C(0, -140, 0, d=820, ry=-36, rx=-4)], ['DUR', C(0, -140, 0, d=420, ry=14, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#c3-q", { scale: 0.3, rotationZ: 30 }, { scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(2.8)" }, 0);\n'),
    VIG(), SM('c3-s', 'ma è', 1060, 0.0), BIG('c3-t', 'OVVIO!', 1150, 0.0, box=RED)],
    fx=[('glitch', 'ovvio', -0.1, 0.35), ('hit', 'ovvio', 0.0, 0.35)], ground='w3r')

PILE = lambda p, x, n: obj(p, x, 160, 180, f'<div class="g3" style="transform:translate3d(0px,0px,0px)">{stack(n, 200, 280, 8)}</div>', rx=-12)
S('r18', 'altro', 'eppure', [
    WORLD('r18', COP('c4-cp', 0, -160) + ''.join(obj(f'c4-p{k}', x, 70, 240, person(c, 250)) + PILE(f'c4-s{k}', x, 6 + k * 4) for k, (x, c) in enumerate([(-360, '#8d7fa1'), (0, GOLD), (360, '#5ec8ff')])),
          [[0, C(0, 60, 0, d=900, ry=20, rx=-8)], ['DUR', C(0, 60, 0, d=640, ry=-14, rx=-6), 'sine.inOut']]),
    J(''.join(f'    tl.fromTo("#c4-s{k}", {{ y: -600, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: "bounce.out" }}, {0.1 + k * 0.22:.2f});\n' for k in range(3))),
    VIG(), SM('c4-s', "anche l'altro deve fare", 1060, 0.0), BIG('c4-t', 'FOTOCOPIE!', 1150, '«altro» + 0.95', box=RED)],
    fx=[('thud', 'altro', 0.35, 0.35), ('thud', 'altro', 0.57, 0.35), ('thud', 'altro', 0.79, 0.35), ('hit', 'altro', 0.95, 0.3)], ground='w3r')

S('r19', 'eppure', 'cervello', [
    WORLD('r19', obj('c5-a', -230, 430, 0, bar(320, 390, 280, '#8a8094', '#5a5264', '#b4acbe', '60%')) + obj('c5-b', 230, 430, 0, bar(320, 605, 280, GRN, '#1a8a3a', '#7dffa4', '93%'))
          + obj('c5-l', 230, -290, 0, PCT('c5-n', 600)),
          [[0, C(0, 80, 0, d=1000, ry=-24, rx=-8)], ['DUR', C(0, 80, 0, d=720, ry=12, rx=-6), 'power2.out']]),
    J('    tl.fromTo("#c5-b", { scaleY: 0.64 }, { scaleY: 1, duration: 0.6, ease: "back.out(1.6)" }, «novanta» - 0.5);\n'
      '    count(tl, "#c5-n", 60, 93, «novanta» - 0.5, 0.6);\n'),
    VIG(), SM('c5-s', 'eppure', 1060, 0.0), BIG('c5-t', '93%', 1150, '«novanta» + 0.1', box=GRN, col=INK)],
    fx=[('riser', 'eppure', 0.0, 0.3), ('counter', 'novanta', -0.5, 0.4), ('cash', 'novanta', 0.1, 0.45)], ground='w3g')

# ================================================================ why: the brain hears "perché" 31.07 - 35.20
S('r20', 'cervello', 'controlla', [
    WORLD('r20', obj('c6-br', 0, -120, 0, brain(460)) + obj('c6-w', 0, -120, 600, extrude('PERCHÉ', 120, YEL, '#7a5c00', layers=8, step=4)),
          [[0, C(0, -120, 0, d=700, ry=-22, rx=-4)], ['DUR', C(0, -120, 0, d=480, ry=14, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#c6-w", { x: -900, y: -300, scale: 1.4, opacity: 1 }, { x: 0, y: 0, scale: 0.3, opacity: 0, duration: 0.55, ease: "power2.in" }, «perche2» - 0.2);\n'
      '    tl.fromTo("#c6-br", { scale: 1 }, { scale: 1.12, duration: 0.12, yoyo: true, repeat: 1, ease: "power2.out", immediateRender: false }, «perche2» + 0.35);\n'),
    VIG(), SM('c6-s', 'il cervello sente', 1060, 0.0), BIG('c6-t', 'PERCHÉ', 1150, '«perche2» - 0.1', box=YEL, col=INK)],
    fx=[('whoosh', 'cervello', -0.05, 0.3), ('swoosh', 'perche2', -0.2, 0.4), ('pop', 'perche2', 0.35, 0.3)])

X1, X2 = xmark(520, RED, 50)
S('r21', 'controlla', 'locale', [
    WORLD('r21', obj('c7-br', -120, -120, 0, brain(380)) + obj('c7-m', 220, -60, 160, magnifier(300)) + obj('c7-x1', 220, -60, 220, X1, rz=40) + obj('c7-x2', 220, -60, 220, X2, rz=-40),
          [[0, C(0, -100, 0, d=620, ry=16, rx=-4)], ['DUR', C(0, -100, 0, d=460, ry=-12, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#c7-m", { x: -200, rotationZ: -20 }, { x: 0, rotationZ: 0, duration: 0.5, ease: "power2.out" }, 0.0);\n'
      '    tl.fromTo("#c7-x1", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, «motivo» - 0.2);\n'
      '    tl.fromTo("#c7-x2", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, «motivo» - 0.05);\n'),
    VIG(), SM('c7-s', 'e non controlla', 1060, 0.0), BIG('c7-t', 'IL MOTIVO', 1150, '«motivo» - 0.15', box=RED)],
    fx=[('scan', 'controlla', 0.0, 0.35), ('stamp', 'motivo', -0.2, 0.4)])

# ================================================================ in your shop 34.52 - 46.84
SHOPX = lambda p, extra='': obj(p, 0, 40, 0, shop('LOCALE', '#5e60ce', banner=extra))
S('r22', 'locale', 'non', [
    WORLD('r22', SHOPX('d1-sh'), [[0, C(0, 40, 0, d=700, ry=-20, rx=-6)], ['DUR', C(0, 40, 0, d=460, ry=-8, rx=-3), 'power3.out']]),
    VIG(), SM('d1-s', 'e nel tuo', 1060, 0.0), BIG('d1-t', 'LOCALE?', 1150, 0.0, box='#fff', col=INK)],
    fx=[('swipe', 'locale', -0.15, 0.3), ('ding', 'locale', 0.05, 0.3)])

def POSTER(lines, bg='#fff', border=None):
    return poster(f'<div style="position:absolute;left:0;right:0;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center">{lines}</div>', 560, 640, bg, border)
P_OLD = POSTER(f'<div style="font:900 74px/1.05 {UB};color:#1b1420">SCONTO<br>DEL 10%</div>', '#e9e6ef')
P_NEW = POSTER(f'<div style="font:900 74px/1.05 {UB};color:#1b1420">SCONTO<br>DEL 10%</div><div id="d4-why" style="font:900 46px/1.15 {UB};color:{RED};padding:0 30px">PERCHÉ<br>COMPIAMO<br>5 ANNI!</div>', '#fff', GRN)
XA, XB = xmark(700, RED, 64)
S('r23', 'non', 'scrivi', [
    WORLD('r23', obj('d2-p', 0, -140, 0, P_OLD, ry=-8) + obj('d2-x1', 0, -140, 60, XA, rz=45) + obj('d2-x2', 0, -140, 60, XB, rz=-45),
          [[0, C(0, -140, 0, d=640, ry=18, rx=-4)], ['DUR', C(0, -140, 0, d=420, ry=-8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d2-p", { rotationY: 120, scale: 0.6 }, { rotationY: 0, scale: 1, duration: 0.42, ease: "back.out(1.6)" }, 0.0);\n'
      '    tl.fromTo("#d2-x1", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, «sconto» + 0.7);\n'
      '    tl.fromTo("#d2-x2", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, «sconto» + 0.85);\n'),
    VIG(), SM('d2-s', 'non scrivere', 1060, 0.0)],
    fx=[('swoosh', 'non', 0.0, 0.35), ('stamp', 'sconto', 0.7, 0.45), ('tear', 'sconto', 0.85, 0.3)], ground='w3r')

S('r24', 'scrivi', 'perche3', [
    WORLD('r24', obj('d3-p', 0, -140, 0, POSTER(f'<div style="font:900 74px/1.05 {UB};color:#1b1420">SCONTO<br>DEL 10%</div>', '#fff', GRN), ry=8),
          [[0, C(0, -140, 0, d=560, ry=-16, rx=-4)], ['DUR', C(0, -140, 0, d=440, ry=8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d3-p", { rotationY: -180 }, { rotationY: 0, duration: 0.45, ease: "back.out(1.5)" }, 0.0);\n'),
    VIG(), SM('d3-s', 'scrivi', 1060, 0.0)],
    fx=[('flutter', 'scrivi', 0.0, 0.35), ('pop', 'scrivi', 0.3, 0.3)], ground='w3g')

S('r25', 'perche3', 'dire', [
    WORLD('r25', obj('d4-p', -120, -180, 0, P_NEW, ry=8) + obj('d4-c', 300, 180, 180, cake(320)),
          [[0, C(0, -60, 0, d=640, ry=-14, rx=-4)], ['DUR', C(40, -60, 0, d=480, ry=10, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#d4-why", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.4)" }, 0.0);\n'
      '    tl.fromTo("#d4-c", { y: 700, rotationY: -90 }, { y: 0, rotationY: 0, duration: 0.45, ease: "back.out(1.6)" }, «anni» - 0.5);\n'),
    VIG(), SM('d4-s', 'perché compiamo', 1060, 0.0), BIG('d4-t', '5 ANNI', 1150, '«anni» - 0.15', box=GRN, col=INK)],
    fx=[('hit', 'perche3', 0.0, 0.35), ('sparkle', 'anni', -0.5, 0.35), ('pop', 'anni', -0.15, 0.3)], ground='w3g')

def CHAT(text, bg, col, i):
    return (f'<div style="position:absolute;inset:0;background:linear-gradient(180deg,#1c1c22,#101014)"></div>'
            f'<div style="position:absolute;left:0;right:0;top:70px;text-align:center;font:600 28px/1 {SF};color:#bbb">Il tuo locale</div>'
            f'<div id="{i}" style="position:absolute;right:26px;left:60px;top:170px;padding:26px 30px;border-radius:34px 34px 8px 34px;background:{bg};font:700 40px/1.2 {SF};color:{col}">{text}</div>')
S('r26', 'dire', 'di', [
    WORLD('r26', obj('d5-ph', 0, -120, 0, phone(440, 860, CHAT('Prenota ora.', '#3a3a40', '#fff', 'd5-m'))) + obj('d5-x1', 0, -230, 80, XA, rz=30) + obj('d5-x2', 0, -230, 80, XB, rz=-30),
          [[0, C(0, -140, 0, d=720, ry=-20, rx=-4)], ['DUR', C(0, -140, 0, d=520, ry=6, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d5-m", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" }, «prenota» - 0.1);\n'
      '    tl.fromTo("#d5-x1", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, «prenota» + 0.6);\n'
      '    tl.fromTo("#d5-x2", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, «prenota» + 0.72);\n'),
    VIG(), SM('d5-s', 'non dire', 1060, 0.0)],
    fx=[('notif', 'prenota', -0.1, 0.35), ('stamp', 'prenota', 0.6, 0.4)], ground='w3r')

S('r27', 'di', 'sabato', [
    WORLD('r27', obj('d6-ph', 0, -120, 0, phone(440, 860, CHAT('Prenota ora, <b style="color:#111;background:#ffd60a;padding:0 6px;border-radius:6px">perché</b> sabato siamo quasi pieni!', GRN, '#06210f', 'd6-m'))),
          [[0, C(0, -140, 0, d=560, ry=18, rx=-4)], ['DUR', C(0, -140, 0, d=420, ry=-6, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d6-m", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.2)" }, 0.05);\n'),
    VIG(), SM('d6-s', 'prenota ora, perché', 1060, 0.0)],
    fx=[('notif', 'di', 0.05, 0.35), ('pop', 'perche4', -0.05, 0.3)], ground='w3g')

S('r28', 'sabato', 'attenzione', [
    WORLD('r28', obj('d7-c', 0, -150, 0, slots_cal('SAB', 0, GRN)) + obj('d7-f', 0, -150, 2, slots_cal('SAB', 14, GRN)),
          [[0, C(0, -150, 0, d=620, ry=-18, rx=-4)], ['DUR', C(0, -150, 0, d=430, ry=10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d7-f .slot", { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.14, ease: "back.out(2)", stagger: 0.04 }, 0.1);\n'),
    VIG(), SM('d7-s', 'sabato siamo', 1060, 0.0), BIG('d7-t', 'QUASI PIENI', 1150, '«pieni» - 0.3', box=GRN, col=INK)],
    fx=[('cards', 'sabato', 0.1, 0.35), ('tick', 'sabato', 0.3, 0.25), ('tick', 'sabato', 0.5, 0.25), ('ding', 'pieni', -0.3, 0.35)], ground='w3g')

# ================================================================ the limit 46.84 - 51.85
S('r29', 'attenzione', 'funziona', [
    WORLD('r29', obj('e1-w', 0, -150, 0, warn(500)),
          [[0, C(0, -150, 0, d=900, ry=-34, rx=-4)], ['DUR', C(0, -150, 0, d=480, ry=10, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#e1-w", { rotationZ: -14 }, { rotationZ: 0, duration: 0.6, ease: "elastic.out(1, 0.35)" }, 0);\n'),
    VIG(), BIG('e1-t', 'ATTENZIONE', 1150, 0.05, box=YEL, col=INK)],
    fx=[('riser', 'attenzione', -0.1, 0.25), ('hit', 'attenzione', 0.05, 0.35)])

S('r30', 'funziona', 'grandi', [
    WORLD('r30', obj('e2-s', 0, 430, 0, stack(5, 420, 560, 10)) + obj('e2-ck', 0, 260, 120, flat(150, 150, CHECK.replace('width="64" height="64"', 'width="150" height="150"'))),
          [[0, C(0, 220, 0, d=820, ry=-20, rx=-22)], ['DUR', C(0, 220, 0, d=600, ry=12, rx=-16), 'power2.out']]),
    J('    tl.fromTo("#e2-ck", { scale: 0, rotationZ: -40 }, { scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(3)" }, «piccole» - 0.15);\n'),
    VIG(), SM('e2-s', 'funziona con le richieste', 1060, 0.0), BIG('e2-t', 'PICCOLE', 1150, '«piccole» - 0.1', box=GRN, col=INK)],
    fx=[('whoosh', 'funziona', -0.05, 0.3), ('ding', 'piccole', -0.15, 0.35)])

S('r31', 'grandi', 'tu', [
    WORLD('r31', obj('e3-s', 0, 430, 0, stack(70, 420, 560, 9)),
          [[0, C(0, 120, 0, d=900, ry=24, rx=-14)], ['DUR', C(0, -10, 0, d=780, ry=-10, rx=-8), 'power2.inOut']]),
    J('    tl.fromTo("#e3-s", { scaleY: 0.05 }, { scaleY: 1, duration: 0.6, ease: "back.out(1.2)" }, 0.0);\n'),
    VIG(), SM('e3-s0', 'per quelle grandi serve un', 1060, 0.0), BIG('e3-t', 'MOTIVO VERO', 1150, '«vero» - 0.2', box=RED)],
    fx=[('rev', 'grandi', 0.0, 0.3), ('stamp', 'vero', -0.2, 0.4)])

# ================================================================ CTA 51.85 - END
POST = (f'<div style="position:absolute;inset:0;background:#fff"></div>'
        f'<div style="position:absolute;left:24px;top:70px;display:flex;align-items:center;gap:14px"><i style="width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#feda75,#d62976,#4f5bd5)"></i><b style="font:700 28px/1 {SF};color:#111">il_tuo_locale</b></div>'
        f'<div style="position:absolute;left:0;right:0;top:150px;height:380px;background:linear-gradient(135deg,#ffd60a,#ff8fab)"></div>'
        f'<div style="position:absolute;left:24px;right:24px;top:560px;font:500 30px/1.35 {SF};color:#111">Nuovo menù da lunedì, <b style="background:#ffd60a;padding:0 6px;border-radius:6px">perché</b> ce l\'avete chiesto voi.</div>')
S('r32', 'tu', 'scrivi2', [
    WORLD('r32', obj('f1-ph', 0, -130, 0, phone(440, 860, POST)), [[0, C(0, -130, 0, d=680, ry=20, rx=-4)], ['DUR', C(0, -130, 0, d=460, ry=-8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#f1-ph", { y: 800, rotationX: 40 }, { y: 0, rotationX: 0, duration: 0.45, ease: "back.out(1.4)" }, 0.0);\n'),
    VIG(), SM('f1-s', 'tu nei tuoi post lo usi', 1060, 0.0), BIG('f1-t', 'IL PERCHÉ?', 1150, '«perchex» - 0.1', box=YEL, col=INK)],
    fx=[('swoosh', 'tu', -0.05, 0.35), ('pop', 'perchex', -0.1, 0.3)])

S('r33', 'scrivi2', 'mando', [
    WORLD('r33', ''.join(obj(f'f2-w{k}', x, y, z, extrude('PERCHÉ', 90, YEL, '#7a5c00', layers=6, step=4), rz=r) for k, (x, y, z, r) in enumerate([(-360, -520, -400, -12), (380, -380, -600, 10), (-300, 340, -800, 8), (400, 440, -500, -10)])),
          [[0, C(0, 0, 0, d=600, ry=-10, rx=0)], ['DUR', C(0, 0, 0, d=900, ry=10, rx=0), 'none']], fl=False),
    ('<div style="position:absolute;inset:0;background:rgba(0,0,0,0.35)"></div><div style="position:absolute;left:0;right:0;top:250px;text-align:center;font:italic 400 90px/1 ' + SER + ';color:#fff">scrivi nei commenti</div>', ''),
    BIG('f2-w', 'PERCHÉ', 370, '«perche5» - 0.2', box=YEL, col=INK, size=170),
    (commentbar('f2', 'PERCHÉ', 760, dark=False).replace('border:4px solid #d2d2d7', 'border:4px solid #d2d2d7;background:#fff'), commentbar_js('f2', '«perche5» - 0.2', 0.08)),
    (keyboard('f2', 1230, dark=False), '    tl.fromTo("#f2-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);\n' + keys_js('f2', 'PERCHE', '«perche5» - 0.2', 0.08)
     + '    tl.fromTo("#f2-pub", { scale: 1 }, { scale: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, «perche5» + 0.6);\n')],
    css=KBCSS, fx=[('swipe', 'scrivi2', -0.15, 0.3), ('typing', 'perche5', -0.2, 0.3), ('click', 'perche5', 0.6, 0.4)])

S('r34', 'mando', 'END', [
    WORLD('r34', COP('f3-cp') + BA('f3-a', -240, -150, 140, 12) + BB('f3-b', 240, -340, 180, -12),
          [[0, C(0, 40, 0, d=300, ry=0, rx=-3)], ['DUR', C(0, 40, 0, d=900, ry=-20, rx=-8), 'power2.inOut']]),
    ('<div id="f3-ov" style="position:absolute;inset:0;background:rgba(0,0,0,0.45)"></div>', '    tl.to("#f3-ov", { opacity: 0, duration: 0.3 }, DUR - 0.8);\n'),
    (dmcard('f3', 420, '5 frasi col perché', 'pronte da copiare', dark=False, icon=YEL),
     '    tl.fromTo("#f3-dm", { y: -900, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: "back.out(1.4)" }, 0.0);\n'
     '    tl.fromTo("#f3-doc", { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.4)" }, 0.45);\n'
     '    tl.to("#f3-dm", { y: -1400, opacity: 0, duration: 0.3, ease: "power3.in" }, DUR - 0.8);\n'),
    BIG('f3-t', '5 FRASI', 1110, '«frasi» - 0.15', box=GRN, col=INK), SM('f3-s', 'pronte da copiare', 1260, '«copiare» - 0.3')],
    fx=[('notif', 'mando', 0.0, 0.35), ('pop', 'mando', 0.45, 0.25), ('register', 'copiare', 0.3, 0.4)])

BED = 0.10; ROOT = '#08060d'
