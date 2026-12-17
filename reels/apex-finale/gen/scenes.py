# apex-finale: the peak-end rule (Kahneman, Fredrickson, Schreiber & Redelmeier 1993, cold-water study) as 3D motion graphics.
# Trial 1: 60 s in 14 °C water. Trial 2: the same 60 s plus 30 s while the water warms to about 15 °C. 22 of 32 chose to repeat the longer one.
# Then: what the customer remembers of your venue is the peak and the end. A cut every ~1-1.5 s, a sound on every cut.
from head import *

ICE = lambda p, x=0, y=-60, z=0, w=560, ry=0: obj(p, x, y, z, IMG('ice', w), ry=ry)
WATCH = lambda p, x=0, y=-120, z=0, w=440, ry=0: obj(p, x, y, z, IMG('watch', w), ry=ry)
BLUEP = 'rgba(160,220,255,0.6)'

def TIMER(i, w=760, col='#fff', size=200, suffix='s'):
    return flat(w, size + 20, f'<div style="text-align:center;font:900 {size}px/{size + 20}px {UB};color:{col};letter-spacing:-0.04em;white-space:nowrap;text-shadow:0 10px 40px rgba(0,0,0,0.5)"><span id="{i}">0</span>{suffix}</div>')

def CURVE(p, w=860, h=520, upto=1.0):
    """discomfort over time: rises to a peak, then a gentle tail that ends low; peak and end dots"""
    d = 'M20 440 C120 420 160 120 300 90 C380 70 420 200 520 260 C620 320 700 330 800 350'
    return flat(w, h, f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
                f'<path d="M20 480 L840 480" stroke="rgba(255,255,255,0.35)" stroke-width="6"/>'
                f'<path id="{p}-ln" d="{d}" fill="none" stroke="#5ec8ff" stroke-width="18" stroke-linecap="round" stroke-dasharray="1400" stroke-dashoffset="0"/>'
                f'<circle id="{p}-pk" cx="300" cy="90" r="34" fill="{RED}" stroke="#fff" stroke-width="8"/>'
                f'<circle id="{p}-en" cx="800" cy="350" r="34" fill="{GRN}" stroke="#fff" stroke-width="8"/></svg>')

STARS = f'<div style="font:900 120px/1 {UB};color:{YEL};letter-spacing:0.02em;white-space:nowrap;text-shadow:0 10px 40px rgba(0,0,0,0.5)">★★★★★</div>'

# ================================================================ HOOK 0 - 9.95
S('r01', 'start', 'prima', [
    WORLD('r01', ICE('a1-i', 0, -40, 0, 640), [[0, C(0, -40, 0, d=700, ry=-20, rx=-6)], ['DUR', C(0, -40, 0, d=480, ry=-4, rx=-4), 'power2.out']], pcol=BLUEP),
    J('    tl.fromTo("#a1-i", { y: 0 }, { y: -20, duration: 0.4, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);\n'),
    VIG(),
    ('<div class="chip" style="left:120px;top:250px;background:#5ec8ff;color:#111;font-size:84px;transform:rotate(-5deg);opacity:1">60 s</div>'
     '<div class="chip" style="left:470px;top:300px;background:#fff;color:#111;font-size:50px;transform:rotate(2deg);opacity:1">VS</div>'
     '<div class="chip" style="left:660px;top:250px;background:#ffd60a;color:#111;font-size:84px;transform:rotate(5deg);opacity:1">90 s</div>', ''),
    SM('a1-s', "mano nell'acqua", 1030, 0.0), BIG('a1-t', 'GELATA', 1130, 0.0, box='#5ec8ff', col=INK)],
    fx=[('whoosh-cinematic', 'start', 0.0, 0.5), ('impact-bass-1', 'start', 0.0, 0.5), ('clink', 'start', 0.3, 0.4)])

S('r02', 'prima', 'seconda', [
    WORLD('r02', WATCH('a2-w', -40, -260, 0, 380) + obj('a2-n', 0, 120, 200, TIMER('a2-c', col='#5ec8ff')),
          [[0, C(0, -80, 0, d=760, ry=20, rx=-4)], ['DUR', C(0, -80, 0, d=520, ry=-8, rx=-2), 'power2.out']], fl=False, pcol=BLUEP),
    J('    tl.fromTo("#a2-w", { rotationY: -180, scale: 0.5 }, { rotationY: 0, scale: 1, duration: 0.45, ease: "back.out(1.6)" }, 0.0);\n'
      '    count(tl, "#a2-c", 0, 60, 0.1, «sessanta» - 0.1);\n'),
    VIG(), SM('a2-s', 'prima prova', 1060, 0.0), BIG('a2-t', '60 SECONDI', 1150, '«sessanta» - 0.1', box='#5ec8ff', col=INK, size=104)],
    fx=[('swipe', 'prima', -0.1, 0.3), ('tick', 'prima', 0.3, 0.3), ('tick', 'prima', 0.6, 0.3), ('ding', 'sessanta', -0.05, 0.35)])

S('r03', 'seconda', 'sessanta2', [
    WORLD('r03', WATCH('a3-w', 0, -150, 0, 460, ry=-10),
          [[0, C(0, -150, 0, d=600, ry=-24, rx=-4)], ['DUR', C(0, -150, 0, d=440, ry=12, rx=-2), 'power2.inOut']], fl=False, pcol=BLUEP),
    J('    tl.fromTo("#a3-w", { rotationZ: -30, scale: 0.4 }, { rotationZ: 0, scale: 1, duration: 0.4, ease: "back.out(2)" }, 0.0);\n'),
    VIG(), SM('a3-s', 'seconda prova', 1060, 0.0), BIG('a3-t', 'STESSI 60', 1150, 0.5, box='#fff', col=INK)],
    fx=[('whoosh', 'seconda', -0.05, 0.3), ('pop', 'seconda', 0.5, 0.35)])

S('r04', 'sessanta2', 'trenta', [
    WORLD('r04', obj('a4-b1', -210, 430, 0, bar(300, 480, 260, '#5ec8ff', '#2a7aa8', '#a8e2ff', '60 s')) + obj('a4-b2', 210, 430, 0, bar(300, 480, 260, '#5ec8ff', '#2a7aa8', '#a8e2ff', '60 s')),
          [[0, C(0, 120, 0, d=1000, ry=-22, rx=-8)], ['DUR', C(0, 120, 0, d=760, ry=10, rx=-6), 'power2.out']], pcol=BLUEP),
    J('    tl.fromTo("#a4-b1", { scaleY: 0.02 }, { scaleY: 1, duration: 0.5, ease: "back.out(1.4)" }, 0.0);\n'
      '    tl.fromTo("#a4-b2", { scaleY: 0.02 }, { scaleY: 1, duration: 0.5, ease: "back.out(1.4)" }, 0.15);\n'),
    VIG(), SM('a4-s', 'gli stessi 60 secondi', 1060, 0.0), BIG('a4-t', 'PIÙ…', 1150, '«trenta» - 0.35', box=YEL, col=INK)],
    fx=[('thud', 'sessanta2', 0.0, 0.35), ('thud', 'sessanta2', 0.15, 0.35), ('swoosh', 'trenta', -0.35, 0.3)])

S('r05', 'trenta', 'appena', [
    WORLD('r05', obj('a5-b1', -210, 430, 0, bar(300, 480, 260, '#5ec8ff', '#2a7aa8', '#a8e2ff', '60 s')) + obj('a5-b2', 210, 430, 0, bar(300, 720, 260, YEL, '#9a7d00', '#ffe46b', '90 s'))
          + obj('a5-p', 210, -420, 120, extrude('+30', 170, YEL, '#7a5c00', layers=12, step=5)),
          [[0, C(0, 60, 0, d=1100, ry=18, rx=-8)], ['DUR', C(0, 30, 0, d=860, ry=-12, rx=-6), 'power2.out']], pcol=BLUEP),
    J('    tl.fromTo("#a5-b2", { scaleY: 0.67 }, { scaleY: 1, duration: 0.5, ease: "back.out(1.6)" }, 0.0);\n'
      '    tl.fromTo("#a5-p", { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2.6)" }, 0.1);\n'),
    VIG(), BIG('a5-t', '+30 SECONDI', 1150, 0.1, box=YEL, col=INK, size=100)],
    fx=[('riser', 'trenta', -0.1, 0.3), ('pop', 'trenta', 0.1, 0.4), ('counter', 'trenta', 0.0, 0.3)])

S('r06', 'appena', 'chiedo', [
    WORLD('r06', ICE('a6-i', 0, -60, 0, 560, ry=10), [[0, C(0, -60, 0, d=520, ry=20, rx=-8)], ['DUR', C(0, -60, 0, d=420, ry=-8, rx=-4), 'power2.inOut']], pcol=BLUEP),
    VIG(), CHIP('a6-c', '14° → 15°', 230, 330, 0.2, bg='#fff', col=INK, rot=-3, size=88),
    SM('a6-s', 'acqua appena', 1060, 0.0), BIG('a6-t', 'MENO FREDDA', 1150, 0.5, box='#5ec8ff', col=INK, size=84)],
    fx=[('swoosh', 'appena', -0.05, 0.3), ('pop', 'appena', 0.2, 0.35), ('steam', 'appena', 0.4, 0.3)])

S('r07', 'chiedo', 'seconda2', [
    WORLD('r07', obj('a7-q', 0, -150, 0, extrude('?', 520, YEL, '#7a5c00', layers=16, step=6)),
          [[0, C(0, -150, 0, d=900, ry=-40, rx=-4)], ['DUR', C(0, -150, 0, d=520, ry=14, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#a7-q", { rotationY: -180 }, { rotationY: 0, duration: 0.6, ease: "back.out(1.4)" }, 0.0);\n'),
    VIG(), SM('a7-s', 'quale vuoi', 1060, 0.0), BIG('a7-t', 'RIPETERE?', 1150, '«ripetere» - 0.1', box='#fff', col=INK)],
    fx=[('whoosh', 'chiedo', -0.05, 0.3), ('hit', 'ripetere', -0.1, 0.35)])

S('r08', 'seconda2', 'male', [
    WORLD('r08', obj('a8-b1', -210, 430, 0, bar(300, 480, 260, '#5ec8ff', '#2a7aa8', '#a8e2ff', '60 s')) + obj('a8-b2', 210, 430, 0, bar(300, 720, 260, RED, '#7a1620', '#ff8a92', '90 s')),
          [[0, C(0, 40, 0, d=1000, ry=-16, rx=-8)], ['DUR', C(80, 0, 0, d=760, ry=14, rx=-6), 'power2.inOut']]),
    J('    tl.fromTo("#a8-b2", { scaleY: 0.9 }, { scaleY: 1, duration: 0.4, ease: "back.out(2)" }, 0.3);\n'),
    VIG(), SM('a8-s', 'la seconda', 1060, 0.0), BIG('a8-t', 'DURA DI PIÙ', 1150, '«seconda2» + 0.55', box='#fff', col=INK, size=104)],
    fx=[('swipe', 'seconda2', -0.1, 0.3), ('thud', 'seconda2', 0.3, 0.35), ('hit', 'seconda2', 0.55, 0.3)], ground='w3r')

S('r09', 'male', 'eppure', [
    WORLD('r09', ICE('a9-i', 0, -60, 0, 520), [[0, C(0, -60, 0, d=420, ry=-10, rx=-6)], ['DUR', C(0, -60, 0, d=320, ry=8, rx=-4), 'expo.out']], fl=False),
    J('    tl.fromTo("#a9-i", { x: -14 }, { x: 14, duration: 0.05, yoyo: true, repeat: 9, ease: "none" }, 0.05);\n'),
    VIG(), SM('a9-s', 'e fa', 1060, 0.0), BIG('a9-t', 'PIÙ MALE', 1150, 0.0, box=RED)],
    fx=[('glitch', 'male', -0.05, 0.35), ('hit', 'male', 0.0, 0.35)], ground='w3r')

# ================================================================ result 14.65 - 22.38
S('r10', 'eppure', 'scelgono', [
    WORLD('r10', crowd('b1-p', n=10, cols=5) , [[0, C(0, 0, 0, d=560, ry=-14, rx=-4)], ['DUR', C(0, 0, 0, d=360, ry=8, rx=-2), 'power2.out']], fl=False),
    J(crowd_js('b1-p', [0, 1, 2, 3, 5, 6, 8], '«ventidue» - 0.2', 0.06)),
    VIG(), SM('b1-s', 'eppure', 1060, 0.0), BIG('b1-t', '22 SU 32', 1150, '«trentadue» - 0.3', box=GRN, col=INK)],
    fx=[('riser', 'eppure', -0.1, 0.3)] + [('pop', 'ventidue', -0.2 + k * 0.12, 0.2) for k in range(4)] + [('hit', 'trentadue', -0.3, 0.35)], ground='w3g')

S('r11', 'scelgono', 'kahneman', [
    WORLD('r11', obj('b2-w', 0, -150, 0, extrude('90 s', 260, GRN, '#0d5a26', layers=14, step=6)) + obj('b2-c', 330, 120, 160, flat(170, 170, CHECK.replace('width="64" height="64"', 'width="170" height="170"'))),
          [[0, C(0, -120, 0, d=900, ry=-36, rx=-4)], ['DUR', C(0, -120, 0, d=520, ry=12, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#b2-c", { scale: 0, rotationZ: -40 }, { scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(3)" }, «seconda3» - 0.1);\n'),
    VIG(), SM('b2-s', 'scelgono', 1060, 0.0), BIG('b2-t', 'LA SECONDA', 1150, '«seconda3» - 0.1', box=GRN, col=INK, size=104)],
    fx=[('whoosh', 'scelgono', -0.05, 0.3), ('ding', 'seconda3', -0.1, 0.4)], ground='w3g')

S('r12', 'kahneman', 'anno', [
    WORLD('r12', obj('b3-id', 0, -150, 0, idcard('DANIEL<br>KAHNEMAN', 'psicologo', 'PREMIO NOBEL 2002').replace('font:900 64px', 'font:900 50px'), s=1.25),
          [[0, C(0, -150, 0, d=720, ry=-24, rx=-4)], ['DUR', C(0, -150, 0, d=440, ry=8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#b3-id", { rotationY: -160, scale: 0.6 }, { rotationY: 0, scale: 1, duration: 0.5, ease: "back.out(1.5)" }, 0.0);\n'),
    VIG(), BIG('b3-t', 'NOBEL', 1150, '«nobel» - 0.1', box=GOLD, col=INK)],
    fx=[('whoosh', 'kahneman', -0.05, 0.3), ('cards', 'kahneman', 0.1, 0.35), ('sparkle', 'nobel', -0.1, 0.35)])

S('r13', 'anno', 'cervello', [
    WORLD('r13', obj('b4-y', 0, -140, 0, extrude('1993', 300, '#fff', '#2a7aa8', layers=16, step=6)),
          [[0, C(0, -140, 0, d=1300, ry=30, rx=-6)], [0.35, C(0, -140, 0, d=520, ry=-6, rx=-2), 'expo.out'], ['DUR', C(0, -140, 0, d=440, ry=-14, rx=-2), 'none']], fl=False, pcol=BLUEP),
    VIG(), SM('b4-s', 'lo studio è del', 1060, 0.0), CHIP('b4-c', 'PSYCHOLOGICAL SCIENCE', 190, 1200, 0.5, bg='#fff', col=INK, rot=-2, size=40)],
    fx=[('whoosh-cinematic', 'anno', -0.1, 0.35), ('thud', 'anno', 0.3, 0.4)])

# ================================================================ why: peak and end 22.38 - 27.30
S('r14', 'cervello', 'ricorda', [
    WORLD('r14', obj('c1-br', 0, -130, 0, IMG('brain', 560)), [[0, C(0, -130, 0, d=700, ry=-22, rx=-4)], ['DUR', C(0, -130, 0, d=480, ry=14, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#c1-br", { scale: 0.4, rotationY: -90 }, { scale: 1, rotationY: 0, duration: 0.45, ease: "back.out(1.6)" }, 0.0);\n'),
    VIG(), SM('c1-s', 'il cervello', 1060, 0.0), BIG('c1-t', 'NON FA LA MEDIA', 1150, '«media» - 0.25', box=RED, size=74)],
    fx=[('whoosh', 'cervello', -0.05, 0.3), ('pop', 'cervello', 0.2, 0.3), ('stamp', 'media', -0.25, 0.4)])

S('r15', 'ricorda', 'come', [
    WORLD('r15', obj('c2-cv', 0, -160, 0, CURVE('c2')), [[0, C(0, -160, 0, d=760, ry=-16, rx=-4)], ['DUR', C(0, -160, 0, d=560, ry=10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#c2-ln", { attr: { "stroke-dashoffset": 1400 } }, { attr: { "stroke-dashoffset": 0 }, duration: 1.1, ease: "power1.inOut" }, 0.0);\n'
      '    tl.fromTo("#c2-pk", { scale: 0, transformOrigin: "50% 50%" }, { scale: 1.3, duration: 0.25, ease: "back.out(3)" }, «forte» - 0.2);\n'
      '    tl.set("#c2-en", { opacity: 0 }, 0);\n'),
    VIG(), SM('c2-s', 'ricorda il momento', 1060, 0.0), BIG('c2-t', 'PIÙ FORTE', 1150, '«forte» - 0.15', box=RED)],
    fx=[('scan', 'ricorda', 0.0, 0.3), ('hit', 'forte', -0.15, 0.4)])

S('r16', 'come', 'locale', [
    WORLD('r16', obj('c3-cv', 0, -160, 0, CURVE('c3')), [[0, C(120, -160, 0, d=560, ry=10, rx=-4)], ['DUR', C(240, -100, 0, d=420, ry=-14, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#c3-en", { scale: 0, transformOrigin: "50% 50%" }, { scale: 1.4, duration: 0.3, ease: "back.out(3)" }, 0.15);\n'),
    VIG(), SM('c3-s', 'e come', 1060, 0.0), BIG('c3-t', 'FINISCE', 1150, '«finisce» - 0.05', box=GRN, col=INK)],
    fx=[('swoosh', 'come', -0.05, 0.3), ('ding', 'finisce', 0.0, 0.4)], ground='w3g')

# ================================================================ your venue 27.30 - 33.83
SHOPX = lambda p: obj(p, 0, 40, 0, shop('LOCALE', '#c1121f'))
S('r17', 'locale', 'cena', [
    WORLD('r17', SHOPX('d1-sh'), [[0, C(0, 40, 0, d=760, ry=-22, rx=-6)], ['DUR', C(0, 40, 0, d=480, ry=-8, rx=-3), 'power3.out']]),
    VIG(), CHIP('d1-c', 'ESEMPIO', 70, 190, 0.1, bg='#fff', col=INK, rot=-4, size=40), SM('d1-s', 'nel tuo', 1060, 0.0), BIG('d1-t', 'LOCALE', 1150, 0.05, box='#fff', col=INK)],
    fx=[('swipe', 'locale', -0.15, 0.3), ('ding', 'locale', 0.05, 0.3)])

S('r18', 'cena', 'fine', [
    WORLD('r18', obj('d2-st', 0, -150, 0, flat(900, 200, STARS.replace('120px', '170px'))),
          [[0, C(0, -120, 0, d=760, ry=18, rx=-4)], ['DUR', C(0, -120, 0, d=520, ry=-8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d2-st", { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2.2)" }, 0.05);\n'),
    VIG(), SM('d2-s', 'servi la cena', 1060, 0.0), BIG('d2-t', 'PERFETTA', 1150, 0.25, box=YEL, col=INK)],
    fx=[('sparkle', 'cena', 0.05, 0.35), ('pop', 'cena', 0.25, 0.3)], ground='w3g')

S('r19', 'fine', 'venti', [
    WORLD('r19', WATCH('d3-w', 0, -150, 0, 440), [[0, C(0, -150, 0, d=640, ry=22, rx=-4)], ['DUR', C(0, -150, 0, d=420, ry=-10, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#d3-w", { rotationZ: -8 }, { rotationZ: 8, duration: 0.12, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0.0);\n'),
    VIG(), SM('d3-s', 'ma alla fine il cliente', 1060, 0.0), BIG('d3-t', 'ASPETTA', 1150, '«aspetta» - 0.1', box=RED)],
    fx=[('tick', 'fine', 0.1, 0.3), ('tick', 'fine', 0.4, 0.3), ('tick', 'fine', 0.7, 0.3), ('hit', 'aspetta', -0.1, 0.35)], ground='w3r')

S('r20', 'venti', 'ricorda2', [
    WORLD('r20', obj('d4-b', 0, 60, 0, IMG('bill', 600), rx=-10) + obj('d4-n', 0, -330, 120, TIMER('d4-c', 700, RED, 190, "'")),
          [[0, C(0, -60, 0, d=820, ry=-18, rx=-8)], ['DUR', C(0, -60, 0, d=600, ry=10, rx=-4), 'power2.out']], fl=False),
    J('    count(tl, "#d4-c", 0, 20, 0.0, 0.6);\n'
      '    tl.fromTo("#d4-b", { y: -500, rotationZ: -20 }, { y: 0, rotationZ: 0, duration: 0.4, ease: "bounce.out" }, 0.1);\n'),
    VIG(), SM('d4-s', 'il conto dopo', 1060, 0.0), BIG('d4-t', '20 MINUTI', 1150, 0.2, box=RED)],
    fx=[('counter', 'venti', 0.0, 0.4), ('thud', 'venti', 0.4, 0.4), ('hit', 'venti', 0.2, 0.3)], ground='w3r')

S('r21', 'ricorda2', 'cura', [
    WORLD('r21', obj('d5-br', 0, -130, 0, IMG('brain', 480)) + obj('d5-b', 0, -130, 500, IMG('bill', 320)),
          [[0, C(0, -130, 0, d=700, ry=16, rx=-4)], ['DUR', C(0, -130, 0, d=480, ry=-10, rx=-2), 'power2.in']], fl=False),
    J('    tl.fromTo("#d5-b", { x: 700, y: 300, scale: 1.3, opacity: 1 }, { x: 0, y: 0, scale: 0.2, opacity: 0, duration: 0.5, ease: "power2.in" }, 0.05);\n'
      '    tl.fromTo("#d5-br", { scale: 1 }, { scale: 1.12, duration: 0.1, yoyo: true, repeat: 1, ease: "power2.out", immediateRender: false }, 0.55);\n'),
    VIG(), SM('d5-s', 'e si ricorda', 1060, 0.0), BIG('d5-t', 'QUELLO', 1150, '«quello» - 0.1', box=RED)],
    fx=[('swoosh', 'ricorda2', 0.05, 0.4), ('pop', 'ricorda2', 0.55, 0.3), ('stamp', 'quello', -0.1, 0.4)], ground='w3r')

# ================================================================ take care of the end 33.83 - 41.90
S('r22', 'cura', 'conto2', [
    WORLD('r22', obj('e1-a', -310, -100, 0, IMG('bill', 380)) + obj('e1-b', 0, -190, -60, IMG('door', 300)) + obj('e1-c', 320, -100, 0, IMG('card', 270)),
          [[0, C(0, -150, 0, d=1000, ry=36, rx=-6)], ['DUR', C(0, -150, 0, d=620, ry=-12, rx=-2), 'expo.out']], fl=False),
    J(''.join(f'    tl.fromTo("#e1-{c}", {{ scale: 0, rotationY: -120 }}, {{ scale: 1, rotationY: 0, duration: 0.35, ease: "back.out(2)" }}, {0.05 + k * 0.12:.2f});\n' for k, c in enumerate('abc'))),
    VIG(), SM('e1-s', 'cura la', 1060, 0.0), BIG('e1-t', 'FINE', 1150, '«fine2» - 0.1', box=GRN, col=INK)],
    fx=[('whoosh-cinematic', 'cura', -0.05, 0.35), ('pop', 'cura', 0.05, 0.3), ('pop', 'cura', 0.29, 0.3), ('hit', 'fine2', -0.1, 0.35)], ground='w3g')

S('r23', 'conto2', 'saluto', [
    WORLD('r23', obj('e2-b', 0, -60, 0, IMG('bill', 640), rx=-8) + obj('e2-c', 290, -330, 140, flat(190, 190, CHECK.replace('width="64" height="64"', 'width="190" height="190"'))),
          [[0, C(0, -100, 0, d=820, ry=18, rx=-8)], ['DUR', C(0, -100, 0, d=560, ry=-10, rx=-4), 'power2.out']], fl=False),
    J('    tl.fromTo("#e2-b", { x: 900 }, { x: 0, duration: 0.35, ease: "expo.out" }, 0.0);\n'
      '    tl.fromTo("#e2-c", { scale: 0, rotationZ: -40 }, { scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(3)" }, «subito» - 0.15);\n'),
    VIG(), CHIP('e2-k', '1', 70, 190, 0.0, bg=GRN, col=INK, rot=-4, size=64), SM('e2-s', 'il conto portato', 1060, 0.0), BIG('e2-t', 'SUBITO', 1150, '«subito» - 0.1', box=GRN, col=INK)],
    fx=[('swipe', 'conto2', -0.1, 0.3), ('ding', 'subito', -0.15, 0.4)], ground='w3g')

S('r24', 'saluto', 'grazie', [
    WORLD('r24', obj('e3-d', 0, -40, 0, IMG('door', 420)), [[0, C(0, -40, 0, d=820, ry=-22, rx=-6)], ['DUR', C(0, -40, 0, d=520, ry=8, rx=-3), 'power2.out']]),
    J('    tl.fromTo("#e3-d", { rotationY: 90 }, { rotationY: 0, duration: 0.45, ease: "back.out(1.4)" }, 0.0);\n'),
    VIG(), CHIP('e3-k', '2', 70, 190, 0.0, bg=GRN, col=INK, rot=-4, size=64), SM('e3-s', 'sulla porta', 1060, 0.0), BIG('e3-t', 'IL SALUTO', 1150, 0.1, box='#fff', col=INK)],
    fx=[('hinge', 'saluto', 0.0, 0.35), ('ding', 'porta', 0.0, 0.3)], ground='w3g')

S('r25', 'grazie', 'pesa', [
    WORLD('r25', obj('e4-c', 0, -120, 0, IMG('card', 440)), [[0, C(0, -120, 0, d=720, ry=20, rx=-4)], ['DUR', C(0, -120, 0, d=480, ry=-12, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#e4-c", { y: 900, rotationZ: 20 }, { y: 0, rotationZ: 0, duration: 0.45, ease: "back.out(1.4)" }, 0.0);\n'),
    VIG(), CHIP('e4-k', '3', 70, 190, 0.0, bg=GRN, col=INK, rot=-4, size=64), SM('e4-s', 'il giorno dopo', 1060, '«dopo» - 0.6'), BIG('e4-t', 'GRAZIE', 1150, 0.05, box=PINK, col=INK)],
    fx=[('flutter', 'grazie', 0.0, 0.35), ('sparkle', 'grazie', 0.2, 0.3), ('pop', 'dopo', -0.6, 0.3)], ground='w3g')

S('r26', 'pesa', 'come2', [
    WORLD('r26', obj('e5-w', 0, 260, 0, extrude('FINE', 240, YEL, '#7a5c00', layers=16, step=6)),
          [[0, C(0, 40, 0, d=1000, ry=-22, rx=-10)], ['DUR', C(0, 40, 0, d=720, ry=12, rx=-8), 'power2.out']]),
    J('    tl.fromTo("#e5-w", { y: -1100 }, { y: 0, duration: 0.45, ease: "bounce.out" }, 0.0);\n'
      '    tl.fromTo("#r26-w", { y: 0 }, { y: 18, duration: 0.06, yoyo: true, repeat: 3, ease: "none" }, 0.32);\n'),
    VIG(), SM('e5-s', 'la fine pesa più di quanto', 1060, 0.0), BIG('e5-t', 'PENSI', 1150, '«pensi» - 0.15', box=YEL, col=INK)],
    fx=[('whoosh', 'pesa', -0.1, 0.3), ('boom', 'pesa', 0.3, 0.45), ('hit', 'pensi', -0.15, 0.3)])

S('r27', 'come2', 'scrivi', [
    WORLD('r27', obj('f0-d', 0, -40, 0, IMG('door', 440)), [[0, C(0, -40, 0, d=900, ry=16, rx=-6)], ['DUR', C(0, -40, 0, d=480, ry=-6, rx=-3), 'power2.inOut']]),
    VIG(), SM('f0-s', "come finisce l'esperienza", 1060, 0.0), BIG('f0-t', 'DA TE?', 1150, 1.3, box='#fff', col=INK)],
    fx=[('swoosh', 'come2', -0.05, 0.3), ('pop', 'come2', 1.3, 0.35)])

# ================================================================ CTA 43.90 - END
S('r28', 'scrivi', 'mando', [
    WORLD('r28', ''.join(obj(f'f1-w{k}', x, y, z, extrude('FINALE', 80, GRN, '#0d5a26', layers=6, step=4), rz=r) for k, (x, y, z, r) in enumerate([(-360, -520, -400, -12), (380, -380, -600, 10), (-300, 340, -800, 8), (400, 440, -500, -10)])),
          [[0, C(0, 0, 0, d=600, ry=-10, rx=0)], ['DUR', C(0, 0, 0, d=900, ry=10, rx=0), 'none']], fl=False),
    ('<div style="position:absolute;inset:0;background:rgba(0,0,0,0.35)"></div><div style="position:absolute;left:0;right:0;top:250px;text-align:center;font:italic 400 90px/1 ' + SER + ';color:#fff">scrivi nei commenti</div>', ''),
    BIG('f1-w', 'FINALE', 370, '«finale» - 0.2', box=GRN, col=INK, size=170),
    (commentbar('f1', 'FINALE', 760, dark=False).replace('border:4px solid #d2d2d7', 'border:4px solid #d2d2d7;background:#fff'), commentbar_js('f1', '«finale» - 0.2', 0.08)),
    (keyboard('f1', 1230, dark=False), '    tl.fromTo("#f1-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);\n' + keys_js('f1', 'FINALE', '«finale» - 0.2', 0.08)
     + '    tl.fromTo("#f1-pub", { scale: 1 }, { scale: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, «finale» + 0.6);\n')],
    css=KBCSS, fx=[('swipe', 'scrivi', -0.15, 0.3), ('typing', 'finale', -0.2, 0.3), ('click', 'finale', 0.6, 0.4)])

S('r29', 'mando', 'END', [
    WORLD('r29', ICE('f2-i', 0, -40, 0, 640), [[0, C(0, -40, 0, d=380, ry=0, rx=-3)], ['DUR', C(0, -40, 0, d=700, ry=-20, rx=-6), 'power2.inOut']], pcol=BLUEP),
    ('<div id="f2-ov" style="position:absolute;inset:0;background:rgba(0,0,0,0.45)"></div>', '    tl.to("#f2-ov", { opacity: 0, duration: 0.3 }, DUR - 0.8);\n'),
    (dmcard('f2', 420, '5 idee per il finale', 'per chiudere in bellezza', dark=False, icon=GRN),
     '    tl.fromTo("#f2-dm", { y: -900, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: "back.out(1.4)" }, 0.0);\n'
     '    tl.fromTo("#f2-doc", { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.4)" }, 0.45);\n'
     '    tl.to("#f2-dm", { y: -1400, opacity: 0, duration: 0.3, ease: "power3.in" }, DUR - 0.8);\n'),
    BIG('f2-t', '5 IDEE', 1110, '«cinque» - 0.15', box=GRN, col=INK), SM('f2-s', 'per chiudere in bellezza', 1260, '«chiudere» - 0.3')],
    fx=[('notif', 'mando', 0.0, 0.35), ('pop', 'mando', 0.45, 0.25), ('register', 'bellezza', 0.1, 0.4)])

BED = 0.07; ROOT = '#08060d'
