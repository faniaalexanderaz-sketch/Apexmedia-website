# apex-scelta: the default effect (Johnson & Goldstein, Science 2003) as 3D motion graphics.
# Germany 12% organ donors (opt-in), Austria 99,98% (opt-out): the difference is the form. People keep what they find already chosen.
# Then how a shop uses it (barber, menu), the limit (pre-ticked extras are forbidden in the EU) and the CTA. A cut every ~1.5 s, a sound on every cut.
from head import *

def BARS(p, de_h=80, at_h=620, labels=True):
    """Germany vs Austria bars on the floor with flags under them"""
    de = obj(f'{p}-de', -230, 430, 0, bar(300, de_h, 260, '#8a8094', '#5a5264', '#b4acbe'))
    at = obj(f'{p}-at', 230, 430, 0, bar(300, at_h, 260, GRN, '#1a8a3a', '#7dffa4'))
    lab = ''
    if labels:
        lab = (obj(f'{p}-l1', -230, 520, 140, flat(320, 70, f'<div style="text-align:center;font:900 44px/70px {UB};color:#fff">GERMANIA</div>'))
               + obj(f'{p}-l2', 230, 520, 140, flat(320, 70, f'<div style="text-align:center;font:900 44px/70px {UB};color:#fff">AUSTRIA</div>')))
    return de + at + lab

def NUM(text, size, col, side, layers=14, step=5):
    return extrude(text, size, col, side, layers=layers, step=step)

def FORM(checked, label, col=GRN, w=640):
    """a big form row: a checkbox (empty or ticked) and a label"""
    tick = (f'<svg viewBox="0 0 64 64" width="120" height="120" style="position:absolute;left:0;top:0"><path d="M14 34 L27 47 L51 18" fill="none" stroke="{col}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>') if checked else ''
    return flat(w, 200, f'<div style="position:absolute;left:40px;top:40px;width:120px;height:120px;border-radius:18px;box-shadow:inset 0 0 0 9px #1b1420;background:#fff">{tick}</div>'
                f'<div style="position:absolute;left:200px;top:0;height:200px;display:flex;align-items:center;font:900 50px/1.1 {UB};color:#1b1420;letter-spacing:-0.02em"><span>{label}</span></div>',
                'background:#fbf7f0;border-radius:36px;box-shadow:0 30px 60px rgba(0,0,0,0.4)')

ESEMPIO = lambda i, t=0.0: CHIP(i, 'ESEMPIO', 60, 150, t, bg='#fff', col=INK, rot=-3, size=38)

# ================================================================ HOOK 0 - 11.62
S('r01', 'start', 'stessa', [
    WORLD('r01', BARS('a1') + obj('a1-h', 0, -330, 60, IMG('heart', 300, depth=0)),
          [[0, C(0, 40, 0, d=1050, ry=-22, rx=-8)], ['DUR', C(0, 40, 0, d=860, ry=-8, rx=-6), 'power2.out']]),
    J('    tl.fromTo("#a1-h", { rotationY: -35 }, { rotationY: 0, duration: 0.6, ease: "back.out(1.6)" }, 0);\n'
      '    tl.fromTo("#a1-at", { scaleY: 0.8 }, { scaleY: 1, duration: 0.5, ease: "back.out(1.6)" }, 0);\n'),
    VIG(),
    ('<div class="chip" style="left:90px;top:1290px;background:#8a8094;color:#fff;font-size:70px;transform:rotate(-4deg);opacity:1">12%</div>'
     '<div class="chip" id="a1-c2" style="left:520px;top:1280px;background:#30d158;color:#111;font-size:70px;transform:rotate(3deg);opacity:1">99,98%</div>',
     '    tl.fromTo("#a1-c2", { scale: 1.2 }, { scale: 1, duration: 0.35, ease: "expo.out" }, 0);\n'),
    SM('a1-s', 'donatori di organi', 1160, 0.0)],
    fx=[('whoosh-cinematic', 'start', 0.0, 0.5), ('impact-bass-1', 'start', 0.0, 0.5), ('pop', 'start', 0.25, 0.4)])

S('r02', 'stessa', 'germania2', [
    WORLD('r02', obj('a2-de', -260, -160, 0, NUM('DE', 260, '#fff', '#5a5264')) + obj('a2-at', 260, -160, 0, NUM('AT', 260, '#fff', '#1a8a3a')),
          [[0, C(0, -160, 0, d=900, ry=26, rx=-4)], ['DUR', C(0, -160, 0, d=640, ry=-10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#a2-de", { x: -500, rotationY: 60 }, { x: 0, rotationY: 0, duration: 0.45, ease: "back.out(1.6)" }, 0);\n'
      '    tl.fromTo("#a2-at", { x: 500, rotationY: -60 }, { x: 0, rotationY: 0, duration: 0.45, ease: "back.out(1.6)" }, 0.1);\n'),
    VIG(), BIG('a2-t', 'STESSA LINGUA', 1060, 0.05, box='#fff', col=INK, size=86),
    CHIP('a2-c', 'VICINI DI CASA', 250, 1260, '«stessa» + 1.0', bg=YEL, rot=-3)],
    fx=[('swipe', 'stessa', -0.1, 0.3), ('hit', 'stessa', 0.05, 0.3), ('pop', 'stessa', 1.0, 0.3)])

S('r03', 'germania2', 'dodici', [
    WORLD('r03', crowd('a3-p'), [[0, C(0, 0, 0, d=520, ry=-14, rx=-4)], ['DUR', C(0, 0, 0, d=380, ry=8, rx=-2), 'power2.out']], fl=False),
    VIG(), SM('a3-s', 'in Germania', 1060, 0.0), BIG('a3-t', 'SOLO IL…', 1150, 0.6, box='#fff', col=INK)],
    fx=[('whoosh', 'germania2', -0.05, 0.3), ('tick', 'germania2', 0.6, 0.3)])

S('r04', 'dodici', 'austria2', [
    WORLD('r04', obj('a4-n', 0, -260, 0, NUM('12%', 280, '#fff', '#5a5264', layers=16, step=6)) + obj('a4-h', 0, 170, 80, IMG('heart', 280)),
          [[0, C(0, -60, 0, d=1100, ry=30, rx=-6)], [0.4, C(0, -60, 0, d=760, ry=-4, rx=-3), 'expo.out'], ['DUR', C(0, -60, 0, d=700, ry=-14, rx=-3), 'none']], fl=False),
    J('    tl.fromTo("#a4-h", { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2)" }, «donatore» - 0.3);\n'
      '    tl.to("#a4-h", { scale: 1.1, duration: 0.14, yoyo: true, repeat: 3, ease: "sine.inOut" }, «donatore» + 0.2);\n'),
    VIG(), BIG('a4-t', 'DONATORI', 1150, '«donatore» - 0.1', box='#8a8094')],
    fx=[('thud', 'dodici', 0.0, 0.45), ('pop', 'donatore', -0.3, 0.3), ('hit', 'donatore', -0.1, 0.3)])

S('r05', 'austria2', 'cento', [
    WORLD('r05', crowd('a5-p'), [[0, C(0, 0, 0, d=340, ry=10, rx=-2)], ['DUR', C(0, 0, 0, d=440, ry=-10, rx=-4), 'power2.inOut']], fl=False),
    J(crowd_js('a5-p', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 0.35, 0.08)),
    VIG(), SM('a5-s', 'in Austria, quasi', 1060, 0.0)],
    fx=[('swipe', 'austria2', -0.1, 0.3)] + [('pop', 'austria2', 0.35 + k * 0.16, 0.2) for k in range(5)])

S('r06', 'cento', 'come', [
    WORLD('r06', obj('a6-n', 0, -150, 0, NUM('99,98%', 170, GRN, '#0d5a26', layers=16, step=5)),
          [[0, C(0, -150, 0, d=1000, ry=-36, rx=-4)], ['DUR', C(0, -150, 0, d=560, ry=12, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#a6-n", { scale: 0.4, rotationZ: -20 }, { scale: 1, rotationZ: 0, duration: 0.35, ease: "back.out(2.6)" }, 0);\n'),
    VIG(), BIG('a6-t', 'IL 100%', 1150, 0.05, box=GRN, col=INK)],
    fx=[('cash', 'cento', 0.0, 0.45), ('sparkle', 'cento', 0.1, 0.3)], ground='w3g')

S('r07', 'come', 'differenza', [
    WORLD('r07', obj('a7-q', 0, -140, 0, NUM('?!', 380, YEL, '#7a5c00', layers=14, step=6)),
          [[0, C(0, -140, 0, d=820, ry=36, rx=-4)], ['DUR', C(0, -140, 0, d=440, ry=-14, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#a7-q", { scale: 0.3, rotationZ: -30 }, { scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(2.8)" }, 0);\n'),
    VIG(), BIG('a7-t', 'COME?', 1150, 0.0, box=YEL, col=INK)],
    fx=[('glitch', 'come', -0.1, 0.35), ('hit', 'come', 0.0, 0.35)])

# ================================================================ the form 11.62 - 21.21
S('r08', 'differenza', 'germania3', [
    WORLD('r08', obj('b1-f', 0, -150, 0, IMG('form', 470)),
          [[0, C(0, -150, 0, d=760, ry=-24, rx=-4)], ['DUR', C(0, -150, 0, d=520, ry=10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#b1-f", { y: 900, rotationX: 50 }, { y: 0, rotationX: 0, duration: 0.45, ease: "back.out(1.5)" }, 0.0);\n'
      '    tl.to("#b1-f", { rotationZ: -4, duration: 0.6, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.5);\n'),
    VIG(), SM('b1-s', 'la differenza è', 1060, 0.0), BIG('b1-t', 'UN MODULO', 1150, '«modulo» - 0.1', box='#fff', col=INK)],
    fx=[('swoosh', 'differenza', -0.05, 0.35), ('flutter', 'differenza', 0.1, 0.3), ('stamp', 'modulo', -0.1, 0.4)])

S('r09', 'germania3', 'crocetta', [
    WORLD('r09', obj('b2-f', 0, -170, 0, FORM(False, 'Voglio essere<br>donatore')),
          [[0, C(0, -170, 0, d=760, ry=20, rx=-4)], ['DUR', C(0, -170, 0, d=520, ry=-8, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#b2-f", { rotationY: -120, scale: 0.6 }, { rotationY: 0, scale: 1, duration: 0.45, ease: "back.out(1.5)" }, 0.0);\n'),
    VIG(), CHIP('b2-c', 'GERMANIA', 330, 300, 0.1, bg='#8a8094', col='#fff', rot=-3, size=50),
    SM('b2-s', 'per diventare donatore devi', 1060, 0.7), BIG('b2-t', 'SPUNTARE', 1150, '«crocetta» - 0.6', box='#fff', col=INK)],
    fx=[('cards', 'germania3', 0.0, 0.35), ('pop', 'germania3', 0.1, 0.3), ('click', 'crocetta', -0.6, 0.35)])

S('r10', 'crocetta', 'austria3', [
    WORLD('r10', obj('b3-ck', 0, -150, 0, IMG('check', 520)),
          [[0, C(0, -150, 0, d=900, ry=-30, rx=-4)], ['DUR', C(0, -150, 0, d=600, ry=10, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#b3-ck", { scale: 0.2, rotationZ: -40 }, { scale: 1, rotationZ: 0, duration: 0.32, ease: "back.out(2.8)" }, 0);\n'),
    VIG(), BIG('b3-t', 'LA CROCETTA', 1150, 0.0, box=YEL, col=INK, size=96)],
    fx=[('ding', 'crocetta', 0.0, 0.4)], ground='w3g')

S('r11', 'austria3', 'crocetta2', [
    WORLD('r11', obj('b4-h', 0, -170, 0, IMG('heart', 430)),
          [[0, C(0, -170, 0, d=820, ry=26, rx=-4)], ['DUR', C(0, -170, 0, d=560, ry=-12, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#b4-h", { rotationY: 180, scale: 0.5 }, { rotationY: 0, scale: 1, duration: 0.5, ease: "back.out(1.6)" }, 0.0);\n'
      '    tl.to("#b4-h", { scale: 1.1, duration: 0.13, yoyo: true, repeat: 3, ease: "sine.inOut" }, «gia» + 0.1);\n'),
    VIG(), CHIP('b4-c', 'AUSTRIA', 360, 300, 0.05, bg=GRN, col=INK, rot=3, size=50),
    SM('b4-s', 'sei', 1060, 0.4), BIG('b4-t', 'GIÀ DONATORE', 1150, '«gia» - 0.1', box=GRN, col=INK, size=92)],
    fx=[('whoosh', 'austria3', -0.05, 0.35), ('pop', 'austria3', 0.05, 0.3), ('sparkle', 'gia', -0.1, 0.35)], ground='w3g')

XA, XB = xmark(260, RED, 34)
S('r12', 'crocetta2', 'mostrato', [
    WORLD('r12', obj('b5-f', 0, -170, 0, FORM(False, 'NON voglio<br>essere donatore')) + obj('b5-x1', -235, -170, 20, XA, rz=45) + obj('b5-x2', -235, -170, 20, XB, rz=-45),
          [[0, C(0, -170, 0, d=700, ry=-18, rx=-4)], ['DUR', C(0, -170, 0, d=520, ry=8, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#b5-f", { y: -800 }, { y: 0, duration: 0.4, ease: "back.out(1.4)" }, 0.0);\n'
      '    tl.fromTo("#b5-x1", { scaleX: 0 }, { scaleX: 1, duration: 0.12, ease: "power3.out" }, «no» - 0.3);\n'
      '    tl.fromTo("#b5-x2", { scaleX: 0 }, { scaleX: 1, duration: 0.12, ease: "power3.out" }, «no» - 0.15);\n'),
    VIG(), SM('b5-s', 'la crocetta serve per dire', 1060, 0.1), BIG('b5-t', 'NO', 1150, '«no» - 0.1', box=RED, size=150)],
    fx=[('swoosh', 'crocetta2', -0.05, 0.35), ('stamp', 'no', -0.3, 0.4), ('hit', 'no', -0.1, 0.3)], ground='w3r')

# ================================================================ the source 21.21 - 30.02
S('r13', 'mostrato', 'goldstein', [
    WORLD('r13', obj('c1-id', 0, -150, 0, idcard('ERIC<br>JOHNSON', 'ricercatore', 'COLUMBIA UNIVERSITY', col=BLUE)),
          [[0, C(0, -150, 0, d=760, ry=-26, rx=-4)], ['DUR', C(0, -150, 0, d=480, ry=8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#c1-id", { rotationY: -160, scale: 0.6 }, { rotationY: 0, scale: 1, duration: 0.5, ease: "back.out(1.5)" }, 0.0);\n'),
    VIG(), SM('c1-s', 'lo hanno mostrato', 1060, 0.0)],
    fx=[('whoosh', 'mostrato', -0.05, 0.3), ('cards', 'mostrato', 0.1, 0.35)])

S('r14', 'goldstein', 'science', [
    WORLD('r14', obj('c2-id', 0, -150, 0, idcard('DANIEL<br>GOLDSTEIN', 'ricercatore', 'STUDIO DEL 2003', col=PINK)),
          [[0, C(0, -150, 0, d=760, ry=24, rx=-4)], ['DUR', C(0, -150, 0, d=480, ry=-8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#c2-id", { rotationY: 160, scale: 0.6 }, { rotationY: 0, scale: 1, duration: 0.5, ease: "back.out(1.5)" }, 0.0);\n'),
    VIG(), SM('c2-s', 'Johnson e Goldstein', 1060, 0.0)],
    fx=[('whoosh', 'goldstein', -0.05, 0.3), ('cards', 'goldstein', 0.1, 0.35)])

S('r15', 'science', 'persone', [
    WORLD('r15', obj('c3-w', 0, -260, 0, NUM('SCIENCE', 150, '#fff', '#5e60ce', layers=12, step=5)) + obj('c3-y', 0, -40, 0, NUM('2003', 200, YEL, '#7a5c00', layers=14, step=5)),
          [[0, C(0, -150, 0, d=1200, ry=30, rx=-6)], [0.35, C(0, -150, 0, d=640, ry=-6, rx=-2), 'expo.out'], ['DUR', C(0, -150, 0, d=560, ry=-14, rx=-2), 'none']], fl=False),
    J('    tl.fromTo("#c3-y", { scale: 0, rotationX: -90 }, { scale: 1, rotationX: 0, duration: 0.35, ease: "back.out(2)" }, «anno» - 0.2);\n'),
    VIG(), SM('c3-s', 'sulla rivista', 1060, 0.0)],
    fx=[('whoosh-cinematic', 'science', -0.1, 0.35), ('thud', 'anno', -0.2, 0.4)])

S('r16', 'persone', 'tengono', [
    WORLD('r16', crowd('c4-p') + obj('c4-x1', 0, -60, 60, xmark(900, RED, 60)[0], rz=30) + obj('c4-x2', 0, -60, 60, xmark(900, RED, 60)[1], rz=-30),
          [[0, C(0, 0, 0, d=420, ry=-12, rx=-4)], ['DUR', C(0, 0, 0, d=520, ry=10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#c4-x1", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, «scelgono» - 0.1);\n'
      '    tl.fromTo("#c4-x2", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, «scelgono» + 0.05);\n'),
    VIG(), SM('c4-s', 'le persone', 1060, 0.0), BIG('c4-t', 'NON SCELGONO', 1150, '«scelgono» - 0.1', box=RED, size=78)],
    fx=[('swipe', 'persone', -0.1, 0.3), ('stamp', 'scelgono', -0.1, 0.4)], ground='w3r')

S('r17', 'tengono', 'lavoro', [
    WORLD('r17', obj('c5-f', -40, -170, 0, IMG('form', 420)) + obj('c5-ck', 170, -40, 120, IMG('check', 260)),
          [[0, C(0, -140, 0, d=760, ry=18, rx=-4)], ['DUR', C(0, -140, 0, d=560, ry=-12, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#c5-ck", { scale: 0, rotationZ: -40 }, { scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(3)" }, «trovano» + 0.4);\n'),
    VIG(), SM('c5-s', 'tengono quello che trovano', 1060, 0.0), BIG('c5-t', 'GIÀ SCELTO', 1150, '«trovano» + 0.45', box=GRN, col=INK)],
    fx=[('swoosh', 'tengono', 0.0, 0.3), ('ding', 'trovano', 0.4, 0.4)], ground='w3g')

# ================================================================ your shop 30.02 - 40.60 (examples)
S('r18', 'lavoro', 'taglio', [
    WORLD('r18', obj('d1-sh', 0, 40, 0, shop('NEGOZIO', '#5e60ce')),
          [[0, C(0, 40, 0, d=760, ry=-22, rx=-6)], ['DUR', C(0, 40, 0, d=500, ry=-8, rx=-3), 'power3.out']]),
    VIG(), BIG('d1-t', 'E TU?', 1150, 0.0, box='#fff', col=INK)],
    fx=[('swipe', 'lavoro', -0.15, 0.3), ('ding', 'lavoro', 0.05, 0.3)])

S('r19', 'taglio', 'prenotare', [
    WORLD('r19', obj('d2-c', 0, -60, 0, IMG('chair', 460)),
          [[0, C(0, -100, 0, d=820, ry=28, rx=-6)], ['DUR', C(0, -100, 0, d=600, ry=-14, rx=-3), 'power2.inOut']]),
    J('    tl.fromTo("#d2-c", { rotationY: -200 }, { rotationY: 0, duration: 0.7, ease: "power3.out" }, 0.0);\n'),
    VIG(), ESEMPIO('d2-e', 0.1), SM('d2-s', 'a fine taglio', 1060, 0.0), BIG('d2-t', 'NON CHIEDERE', 1150, '«taglio» + 0.45', box=RED, size=96)],
    fx=[('whoosh', 'taglio', -0.05, 0.3), ('snip', 'taglio', 0.1, 0.4), ('pop', 'taglio', 0.1, 0.25), ('hit', 'taglio', 0.45, 0.3)])

YA, YB = xmark(760, RED, 56)
S('r20', 'prenotare', 'martedi', [
    WORLD('r20', obj('d3-b', 0, -170, 0, bubble('Vuoi prenotare<br>il prossimo?', w=760, h=250, bg='#e9e6ef', size=60)) + obj('d3-x1', 0, -200, 60, YA, rz=20) + obj('d3-x2', 0, -200, 60, YB, rz=-20),
          [[0, C(0, -150, 0, d=700, ry=-16, rx=-4)], ['DUR', C(0, -150, 0, d=500, ry=10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d3-b", { scale: 0.2, rotationY: -60 }, { scale: 1, rotationY: 0, duration: 0.4, ease: "back.out(2)" }, 0.0);\n'
      '    tl.fromTo("#d3-x1", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, 1.25);\n'
      '    tl.fromTo("#d3-x2", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, 1.4);\n'),
    VIG(), ESEMPIO('d3-e', 0.05)],
    fx=[('pop', 'prenotare', 0.0, 0.35), ('stamp', 'prenotare', 1.25, 0.4), ('tear', 'prenotare', 1.4, 0.3)], ground='w3r')

S('r21', 'martedi', 'menu', [
    WORLD('r21', obj('d4-cal', -220, -40, -80, IMG('cal', 470)) + obj('d4-b', 130, -330, 120, bubble('Ti ho tenuto <span style="background:#111;color:#ffd60a;padding:0 10px;border-radius:10px">martedì alle 18</span>. Ti va bene?', w=700, h=300, bg=YEL, size=50, tail='r')),
          [[0, C(0, -120, 0, d=820, ry=18, rx=-4)], ['DUR', C(0, -120, 0, d=600, ry=-10, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#d4-b", { scale: 0.3, rotationY: 60 }, { scale: 1, rotationY: 0, duration: 0.4, ease: "back.out(1.8)" }, 0.0);\n'
      '    tl.fromTo("#d4-cal", { y: 700 }, { y: 0, duration: 0.45, ease: "back.out(1.5)" }, 0.15);\n'),
    VIG(), ESEMPIO('d4-e', 0.05), BIG('d4-t', 'TI VA BENE?', 1150, '«bene» - 0.2', box=GRN, col=INK)],
    fx=[('notif', 'martedi', 0.0, 0.35), ('cards', 'martedi', 0.15, 0.3), ('ding', 'bene', -0.2, 0.35)], ground='w3g')

BADGE = flat(380, 110, f'<div style="text-align:center;font:900 40px/110px {UB};color:#111;letter-spacing:0.02em">★ SCELTA<br></div>', f'background:{YEL};border-radius:55px;box-shadow:0 20px 40px rgba(0,0,0,0.4)')
S('r22', 'menu', 'scelta', [
    WORLD('r22', obj('d5-p', 0, -110, 0, IMG('pasta', 640), rx=10),
          [[0, C(0, -110, 0, d=900, ry=-20, rx=-14)], ['DUR', C(0, -110, 0, d=620, ry=10, rx=-6), 'power2.out']], fl=False),
    J('    tl.fromTo("#d5-p", { y: -900, rotationZ: -20 }, { y: 0, rotationZ: 0, duration: 0.5, ease: "bounce.out" }, 0.0);\n'),
    VIG(), ESEMPIO('d5-e', 0.05), SM('d5-s', 'nel menù segna un piatto come', 1060, 0.0)],
    fx=[('whoosh', 'menu', -0.05, 0.3), ('clink', 'menu', 0.35, 0.4)])

S('r23', 'scelta', 'attenzione', [
    WORLD('r23', obj('d6-p', 0, -60, 0, IMG('pasta', 600), rx=10) + obj('d6-b', 170, -310, 120, flat(440, 120, f'<div style="text-align:center;font:900 42px/120px {UB};color:#111;white-space:nowrap">★ DELLA CASA</div>', f'background:{YEL};border-radius:60px;box-shadow:0 20px 40px rgba(0,0,0,0.4)'), rz=-6),
          [[0, C(0, -100, 0, d=640, ry=14, rx=-8)], ['DUR', C(0, -100, 0, d=500, ry=-10, rx=-5), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#d6-b", { scale: 0, rotationZ: -30 }, { scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(3)" }, 0.05);\n'),
    VIG(), ESEMPIO('d6-e', 0.05), BIG('d6-t', 'LA SCELTA', 1150, 0.05, box=YEL, col=INK)],
    fx=[('sparkle', 'scelta', 0.0, 0.35), ('pop', 'scelta', 0.05, 0.3)])

# ================================================================ the limit 40.60 - 48.15
S('r24', 'attenzione', 'caselle', [
    WORLD('r24', obj('e1-w', 0, -150, 0, warn(500)),
          [[0, C(0, -150, 0, d=900, ry=-34, rx=-4)], ['DUR', C(0, -150, 0, d=500, ry=10, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#e1-w", { rotationZ: -14 }, { rotationZ: 0, duration: 0.6, ease: "elastic.out(1, 0.35)" }, 0);\n'),
    VIG(), BIG('e1-t', 'ATTENZIONE', 1150, 0.05, box=YEL, col=INK)],
    fx=[('riser', 'attenzione', -0.1, 0.25), ('hit', 'attenzione', 0.05, 0.35)])

def CHECKOUT(i):
    row = lambda t, p, on: (f'<div style="display:flex;align-items:center;gap:18px;padding:22px 24px;border-bottom:2px solid #eee"><i style="flex:none;width:54px;height:54px;border-radius:12px;'
                            f'background:{"#0a84ff" if on else "#fff"};box-shadow:inset 0 0 0 4px {"#0a84ff" if on else "#bbb"};position:relative">'
                            + (f'<svg viewBox="0 0 64 64" width="54" height="54" style="position:absolute;left:0;top:0"><path d="M16 33 L28 45 L49 20" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>' if on else '')
                            + f'</i><div style="flex:1;font:600 30px/1.2 {SF};color:#111">{t}</div><div style="font:700 30px/1 {SF};color:#111">{p}</div></div>')
    return (f'<div style="position:absolute;inset:0;background:#fff"></div>'
            f'<div style="position:absolute;left:0;right:0;top:80px;text-align:center;font:700 34px/1 {SF};color:#111">Riepilogo ordine</div>'
            f'<div style="position:absolute;left:0;right:0;top:150px">{row("Taglio", "20 €", False)}<div id="{i}">{row("Extra trattamento", "+15 €", True)}</div>{row("Assicurazione", "+5 €", True)}</div>')
ZA, ZB = xmark(520, RED, 50)
S('r25', 'caselle', 'vietate', [
    WORLD('r25', obj('e2-ph', 0, -120, 0, phone(440, 860, CHECKOUT('e2-r'))) + obj('e2-x1', 0, -160, 80, ZA, rz=40) + obj('e2-x2', 0, -160, 80, ZB, rz=-40),
          [[0, C(0, -130, 0, d=760, ry=-20, rx=-4)], ['DUR', C(0, -130, 0, d=560, ry=8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#e2-ph", { y: 800, rotationX: 40 }, { y: 0, rotationX: 0, duration: 0.45, ease: "back.out(1.4)" }, 0.0);\n'
      '    tl.fromTo("#e2-x1", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, «vietate» - 0.25);\n'
      '    tl.fromTo("#e2-x2", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, «vietate» - 0.1);\n'),
    VIG(), SM('e2-s', 'caselle già spuntate', 1060, 0.0), BIG('e2-t', 'PER UN EXTRA', 1150, '«extra» - 0.3', box='#fff', col=INK, size=96)],
    fx=[('swoosh', 'caselle', -0.05, 0.35), ('click', 'caselle', 0.6, 0.3), ('click', 'caselle', 0.8, 0.3), ('register', 'extra', -0.3, 0.35)])

S('r26', 'vietate', 'interesse', [
    WORLD('r26', obj('e3-w', 0, -150, 0, NUM('VIETATE', 190, RED, '#6e0f18', layers=14, step=5)),
          [[0, C(0, -150, 0, d=1000, ry=30, rx=-4)], ['DUR', C(0, -150, 0, d=600, ry=-12, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#e3-w", { scale: 1.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.22, ease: "power4.in" }, 0);\n'),
    VIG(), CHIP('e3-c', 'IN UE', 400, 360, 0.3, bg='#fff', col=INK, rot=4, size=50),
    SM('e3-s', 'la scelta già fatta', 1060, '«vietate» + 0.7')],
    fx=[('stamp', 'vietate', 0.0, 0.45), ('impact-bass-1', 'vietate', 0.0, 0.35), ('pop', 'vietate', 0.3, 0.3)], ground='w3r')

S('r27', 'interesse', 'tu', [
    WORLD('r27', obj('e4-h', 0, -170, 0, IMG('heart', 360)) + obj('e4-ck', 200, -20, 120, IMG('check', 240)),
          [[0, C(0, -150, 0, d=760, ry=-18, rx=-4)], ['DUR', C(0, -150, 0, d=540, ry=10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#e4-h", { scale: 0.3 }, { scale: 1, duration: 0.4, ease: "back.out(2)" }, 0.0);\n'
      '    tl.fromTo("#e4-ck", { scale: 0, rotationZ: -40 }, { scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(3)" }, «cliente» - 0.2);\n'),
    VIG(), SM('e4-s', "deve fare l'interesse", 1060, 0.0), BIG('e4-t', 'DEL CLIENTE', 1150, '«cliente» - 0.2', box=GRN, col=INK, size=96)],
    fx=[('swoosh', 'interesse', 0.0, 0.3), ('ding', 'cliente', -0.2, 0.4)], ground='w3g')

# ================================================================ CTA 48.15 - END
S('r28', 'tu', 'scrivi', [
    WORLD('r28', obj('f1-f', 0, -150, 0, IMG('form', 440)) + obj('f1-ck', 190, -10, 120, IMG('check', 220)),
          [[0, C(0, -140, 0, d=700, ry=20, rx=-4)], ['DUR', C(0, -140, 0, d=520, ry=-10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#f1-f", { y: 800, rotationX: 40 }, { y: 0, rotationX: 0, duration: 0.45, ease: "back.out(1.4)" }, 0.0);\n'
      '    tl.fromTo("#f1-ck", { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(3)" }, «scelto» - 0.2);\n'),
    VIG(), SM('f1-s', 'tu cosa fai trovare', 1060, 0.0), BIG('f1-t', 'GIÀ SCELTO?', 1150, '«scelto» - 0.15', box=YEL, col=INK)],
    fx=[('swoosh', 'tu', -0.05, 0.35), ('pop', 'scelto', -0.2, 0.3)])

S('r29', 'scrivi', 'mando', [
    WORLD('r29', ''.join(obj(f'f2-w{k}', x, y, z, IMG(n, 260), rz=r) for k, (n, x, y, z, r) in enumerate([('check', -360, -520, -400, -12), ('heart', 380, -380, -600, 10), ('form', -320, 360, -800, 8), ('cal', 400, 460, -500, -10)])),
          [[0, C(0, 0, 0, d=600, ry=-10, rx=0)], ['DUR', C(0, 0, 0, d=900, ry=10, rx=0), 'none']], fl=False),
    ('<div style="position:absolute;inset:0;background:rgba(0,0,0,0.35)"></div><div style="position:absolute;left:0;right:0;top:250px;text-align:center;font:italic 400 90px/1 ' + SER + ';color:#fff">scrivi nei commenti</div>', ''),
    BIG('f2-w', 'SCELTA', 370, '«scelta2» - 0.2', box=YEL, col=INK, size=170),
    (commentbar('f2', 'SCELTA', 760, dark=False).replace('border:4px solid #d2d2d7', 'border:4px solid #d2d2d7;background:#fff'), commentbar_js('f2', '«scelta2» - 0.2', 0.08)),
    (keyboard('f2', 1230, dark=False), '    tl.fromTo("#f2-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);\n' + keys_js('f2', 'SCELTA', '«scelta2» - 0.2', 0.08)
     + '    tl.fromTo("#f2-pub", { scale: 1 }, { scale: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, «scelta2» + 0.6);\n')],
    css=KBCSS, fx=[('swipe', 'scrivi', -0.15, 0.3), ('typing', 'scelta2', -0.2, 0.3), ('click', 'scelta2', 0.6, 0.4)])

S('r30', 'mando', 'END', [
    WORLD('r30', BARS('f3') + obj('f3-h', 0, -330, 60, IMG('heart', 300, depth=0)),
          [[0, C(0, 40, 0, d=700, ry=0, rx=-5)], ['DUR', C(0, 40, 0, d=1050, ry=-22, rx=-8), 'power2.inOut']]),
    ('<div id="f3-ov" style="position:absolute;inset:0;background:rgba(0,0,0,0.45)"></div>', '    tl.to("#f3-ov", { opacity: 0, duration: 0.3 }, DUR - 0.7);\n'),
    (dmcard('f3', 420, '3 esempi', 'pronti per il tuo lavoro', dark=False, icon=GRN),
     '    tl.fromTo("#f3-dm", { y: -900, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: "back.out(1.4)" }, 0.0);\n'
     '    tl.fromTo("#f3-doc", { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.4)" }, 0.45);\n'
     '    tl.to("#f3-dm", { y: -1400, opacity: 0, duration: 0.3, ease: "power3.in" }, DUR - 0.7);\n'),
    BIG('f3-t', '3 ESEMPI', 1110, '«esempi» - 0.15', box=GRN, col=INK),
    J('    tl.to("#f3-t", { opacity: 0, duration: 0.25 }, DUR - 0.7);\n'),
    ('<div class="chip" id="f3-c1" style="left:90px;top:1290px;background:#8a8094;color:#fff;font-size:70px;transform:rotate(-4deg);opacity:0">12%</div>'
     '<div class="chip" id="f3-c2" style="left:520px;top:1280px;background:#30d158;color:#111;font-size:70px;transform:rotate(3deg);opacity:0">99,98%</div>',
     '    tl.fromTo("#f3-c1, #f3-c2", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.4)" }, DUR - 0.5);\n')],
    fx=[('notif', 'mando', 0.0, 0.35), ('pop', 'mando', 0.45, 0.25), ('register', 'lavoro2', 0.0, 0.4)])

BED = 0.07; ROOT = '#08060d'
