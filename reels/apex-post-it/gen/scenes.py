# apex-post-it: the Post-it study (Garner 2005, Journal of Consumer Psychology) as 3D motion graphics.
# Same survey mailed three ways: alone 36% back, handwritten line on the letter 48%, the same line on a Post-it 76%.
# Then how a shop uses it (a handwritten card in the parcel, two lines for a review). A cut every ~1.5 s, a sound on every cut.
from head import *

BLUEINK = '#1d3a8a'
def PI(text='', w=300, size=46, rot=0, col='#ffe14d', tid=''):
    """a Post-it: yellow square, soft curl shadow, handwritten-looking text"""
    return flat(w, w, f'<div style="position:absolute;inset:0;background:linear-gradient(160deg,{col} 0%,#ffd60a 70%,#f2c200 100%);box-shadow:0 18px 30px rgba(0,0,0,0.35);'
                      f'transform:rotate({rot}deg);border-radius:4px 4px 4px 18px"><div{(' id="%s"' % tid) if tid else ''} style="position:absolute;left:26px;right:22px;top:34px;font:italic 400 {size}px/1.12 {SER};color:{BLUEINK}">{text}</div></div>')

def LETTER(hand='', w=520, h=700, title='QUESTIONARIO', hid=''):
    lines = ''.join(f'<i style="position:absolute;left:44px;right:{60 + (k % 3) * 40}px;top:{170 + k * 50}px;height:12px;border-radius:6px;background:#d4d1dc"></i>' for k in range(8))
    hw = f'<div{(" id=\"%s\"" % hid) if hid else ""} style="position:absolute;left:44px;right:30px;top:{h - 150}px;font:italic 400 52px/1.1 {SER};color:{BLUEINK}">{hand}</div>' if hand else ''
    return flat(w, h, f'<div style="position:absolute;inset:0;border-radius:10px;background:#fff;box-shadow:0 24px 50px rgba(0,0,0,0.35)"></div>'
                      f'<div style="position:absolute;left:44px;top:60px;font:900 40px/1 {UB};color:#1b1420;letter-spacing:0.04em">{title}</div>{lines}{hw}')

def PCT(i, w=700, size=150):
    return flat(w, size + 20, f'<div style="text-align:center;font:900 {size}px/{size + 20}px {UB};color:#fff;letter-spacing:-0.04em;white-space:nowrap"><span id="{i}">0</span>%</div>')

KRAFT = '#c99a5b'
def parcel(w=460, h=300, d=340):
    tape = f'linear-gradient(90deg,transparent {w / 2 - 40}px,#e9d3a8 {w / 2 - 40}px,#e9d3a8 {w / 2 + 40}px,transparent {w / 2 + 40}px),{KRAFT}'
    return box(w, h, d, col=KRAFT, fstyle=f'background:{KRAFT}', side='#b3854a', top=tape, bottom='#a77a42')

def bag(w=380, h=460, d=170):
    handle = f'<i style="position:absolute;left:{w / 2 - 80}px;top:-70px;width:160px;height:110px;border:16px solid #8a6436;border-bottom:none;border-radius:80px 80px 0 0"></i>'
    return box(w, h, d, col=KRAFT, fstyle=f'background:{KRAFT}', side='#b3854a', top='#a77a42', front=handle)

STAR = '<svg viewBox="0 0 24 24" width="{w}" height="{w}"><path d="M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6z" fill="{c}"/></svg>'
def stars(n=5, w=120, col=YEL):
    return flat(n * (w + 14), w, ''.join(f'<i class="stz" style="position:absolute;left:{k * (w + 14)}px;top:0">{STAR.format(w=w, c=col)}</i>' for k in range(n)))

def CHAT(text, bg, col, top=170):
    return (f'<div style="position:absolute;inset:0;background:linear-gradient(180deg,#1c1c22,#101014)"></div>'
            f'<div style="position:absolute;left:0;right:0;top:70px;text-align:center;font:600 28px/1 {SF};color:#bbb">SMS</div>'
            f'<div style="position:absolute;right:26px;left:50px;top:{top}px;padding:26px 30px;border-radius:34px 34px 8px 34px;background:{bg};font:600 36px/1.25 {SF};color:{col}">{text}</div>')

XA, XB = xmark(700, RED, 64)
HAND = 'Grazie mille<br>per il suo aiuto!'

# ================================================================ HOOK 0 - 8.43
S('p01', 'start', 'primo', [
    WORLD('p01', obj('a1-l', -270, -120, 0, LETTER(w=440, h=600), rz=-4) + obj('a1-r', 270, -120, 0, LETTER(w=440, h=600), rz=4) + obj('a1-pi', 300, -180, 30, PI('Grazie<br>mille!', 250, 50, 6)),
          [[0, C(0, -60, 0, d=900, ry=-18, rx=-6)], ['DUR', C(0, -80, 0, d=640, ry=-4, rx=-3), 'power2.out']]),
    J('    tl.fromTo("#a1-pi", { y: -500, rotationZ: -30, opacity: 0 }, { y: 0, rotationZ: 0, opacity: 1, duration: 0.4, ease: "back.out(1.8)" }, 0.15);\n'),
    VIG(),
    ('<div class="chip" id="a1-c" style="left:250px;top:1150px;background:#ffd60a;color:#111;font-size:76px;transform:rotate(-3deg);opacity:1">36% → 76%</div>',
     '    tl.fromTo("#a1-c", { scale: 1.15 }, { scale: 1, duration: 0.35, ease: "expo.out" }, 0);\n'),
    SM('a1-s', 'stesso questionario', 1030, 0.0)],
    fx=[('whoosh-cinematic', 'start', 0.0, 0.5), ('impact-bass-1', 'start', 0.0, 0.5), ('flutter', 'start', 0.15, 0.4), ('pop', 'start', 0.5, 0.35)])

S('p02', 'primo', 'secondo', [
    WORLD('p02', obj('a2-l', -170, -170, 0, LETTER(w=380, h=520), rz=-3) + obj('a2-bar', 230, 430, 0, bar(240, 230, 200, '#8a8094', '#5a5264', '#b4acbe', '36'))
          + obj('a2-n', 230, -340, 0, PCT('a2-p', 520, 120)),
          [[0, C(0, 60, 0, d=900, ry=20, rx=-8)], ['DUR', C(0, 60, 0, d=700, ry=-8, rx=-6), 'power2.out']]),
    J('    tl.fromTo("#a2-bar", { scaleY: 0.02 }, { scaleY: 1, duration: 0.6, ease: "back.out(1.3)" }, «trentasei» - 0.5);\n'
      '    count(tl, "#a2-p", 0, 36, «trentasei» - 0.5, 0.6);\n'),
    VIG(), SM('a2-s', 'il primo torna indietro', 1060, 0.0), BIG('a2-t', '36 SU 100', 1150, '«trentasei» - 0.05', box='#fff', col=INK)],
    fx=[('swipe', 'primo', -0.1, 0.3), ('counter', 'trentasei', -0.5, 0.4), ('hit', 'trentasei', -0.05, 0.3)])

S('p03', 'secondo', 'doppio', [
    WORLD('p03', obj('a3-a', -200, 430, 0, bar(260, 230, 220, '#8a8094', '#5a5264', '#b4acbe', '36')) + obj('a3-b', 200, 430, 0, bar(260, 490, 220, GRN, '#1a8a3a', '#7dffa4', '76'))
          + obj('a3-pi', 200, -110, 140, PI('', 150, 40, 8)),
          [[0, C(0, 120, 0, d=1000, ry=-24, rx=-8)], ['DUR', C(0, 120, 0, d=760, ry=12, rx=-6), 'power2.out']]),
    J('    tl.fromTo("#a3-b", { scaleY: 0.47 }, { scaleY: 1, duration: 0.6, ease: "back.out(1.6)" }, «settantasei» - 0.45);\n'
      '    tl.fromTo("#a3-pi", { opacity: 0, y: -300 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(2)" }, «settantasei» + 0.1);\n'),
    VIG(), SM('a3-s', 'il secondo', 1060, 0.0), BIG('a3-t', '76 SU 100', 1150, '«settantasei» - 0.05', box=GRN, col=INK)],
    fx=[('swipe', 'secondo', -0.1, 0.3), ('counter', 'settantasei', -0.45, 0.4), ('cash', 'settantasei', 0.0, 0.45)], ground='w3g')

S('p04', 'doppio', 'differenza', [
    WORLD('p04', obj('a4-w', 0, -140, 0, extrude('×2', 380, GRN, '#0d5a26', layers=14, step=6)),
          [[0, C(0, -140, 0, d=900, ry=-40, rx=-4)], ['DUR', C(0, -140, 0, d=440, ry=12, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#a4-w", { rotationZ: -30, scale: 0.4 }, { rotationZ: 0, scale: 1, duration: 0.3, ease: "back.out(2.6)" }, 0);\n'),
    VIG(), SM('a4-s', 'più del doppio!', 1060, 0.0)],
    fx=[('hit', 'doppio', 0.0, 0.4), ('sparkle', 'doppio', 0.05, 0.3)], ground='w3g')

S('p05', 'differenza', 'randy', [
    WORLD('p05', obj('a5-l', 0, -140, 0, LETTER(w=480, h=640)) + obj('a5-pi', 60, -230, 30, PI('', 300, 40, 5)),
          [[0, C(0, -140, 0, d=700, ry=22, rx=-6)], ['DUR', C(0, -160, 0, d=420, ry=-6, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#a5-pi", { y: -900, x: 300, rotationZ: -50, rotationX: 50 }, { y: 0, x: 0, rotationZ: 0, rotationX: 0, duration: 0.45, ease: "back.out(1.4)" }, «postit» - 0.45);\n'),
    VIG(), SM('a5-s', 'la differenza?', 1060, 0.0), BIG('a5-t', 'UN POST-IT', 1150, '«postit» - 0.05', box=YEL, col=INK)],
    fx=[('riser', 'differenza', 0.0, 0.3), ('swoosh', 'postit', -0.45, 0.4), ('stamp', 'postit', -0.05, 0.4)])

# ================================================================ the study 10.52 - 16.78
S('p06', 'randy', 'anno', [
    WORLD('p06', obj('b1-id', 0, -150, 0, idcard('RANDY<br>GARNER', 'ricercatore', 'STUDIO DEL 2005', col=GRN)),
          [[0, C(0, -150, 0, d=700, ry=-26, rx=-4)], ['DUR', C(0, -150, 0, d=420, ry=8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#b1-id", { rotationY: -160, scale: 0.6 }, { rotationY: 0, scale: 1, duration: 0.5, ease: "back.out(1.5)" }, 0.0);\n'),
    VIG(), SM('b1-s', 'ricercatore americano', 1060, '«ricercatore» - 0.1'), BIG('b1-t', 'RANDY GARNER', 1150, 0.15, box=GRN, col=INK, size=96)],
    fx=[('whoosh', 'randy', -0.05, 0.3), ('cards', 'randy', 0.1, 0.35), ('pop', 'randy', 0.15, 0.3)])

S('p07', 'anno', 'manda', [
    WORLD('p07', obj('b2-y', 0, -140, 0, extrude('2005', 300, '#fff', '#2a9d55', layers=16, step=6)),
          [[0, C(0, -140, 0, d=1300, ry=30, rx=-6)], [0.35, C(0, -140, 0, d=520, ry=-6, rx=-2), 'expo.out'], ['DUR', C(0, -140, 0, d=460, ry=-12, rx=-2), 'none']], fl=False),
    VIG(), SM('b2-s', 'nel', 1060, 0.0)],
    fx=[('whoosh-cinematic', 'anno', -0.1, 0.35), ('thud', 'anno', 0.3, 0.4)])

ENVS = ''.join(obj(f'b3-e{k}', -330 + k * 330, -330, 0, envelope(f'b3-v{k}', 280, 190), rz=[-6, 3, 8][k]) for k in range(3))
PROFS = ''.join(obj(f'b3-p{k}', -330 + k * 330, 70, 120, person(c, 240)) for k, c in enumerate([BLUE, GOLD, PINK]))
S('p08', 'manda', 'primo2', [
    WORLD('p08', ENVS + PROFS, [[0, C(0, -40, 0, d=900, ry=16, rx=-6)], ['DUR', C(0, -40, 0, d=640, ry=-10, rx=-4), 'power1.inOut']]),
    J(''.join(f'    tl.fromTo("#b3-e{k}", {{ x: -900, y: -400, rotationZ: -40, opacity: 0 }}, {{ x: 0, y: 0, rotationZ: {[-6, 3, 8][k]}, opacity: 1, duration: 0.5, ease: "power3.out" }}, {0.05 + k * 0.15:.2f});\n' for k in range(3))
      + ''.join(f'    tl.fromTo("#b3-p{k}", {{ scale: 0 }}, {{ scale: 1, duration: 0.3, ease: "back.out(2.2)" }}, «professori» - 0.3 + {k * 0.1:.2f});\n' for k in range(3))),
    VIG(), SM('b3-s', 'manda un questionario a', 1060, 0.0), BIG('b3-t', 'PROFESSORI', 1150, '«professori» - 0.05', box='#fff', col=INK),
    CHIP('b3-c', '150 in tutto', 640, 1300, '«professori» + 0.4', bg=YEL)],
    fx=[('whoosh', 'manda', 0.0, 0.3), ('flutter', 'manda', 0.1, 0.35), ('pop', 'professori', -0.3, 0.3), ('hit', 'professori', -0.05, 0.3)])

# ================================================================ group 1 16.78 - 20.82
S('p09', 'primo2', 'rimanda', [
    WORLD('p09', obj('c1-l', 0, -150, 0, LETTER(w=480, h=640)),
          [[0, C(0, -150, 0, d=620, ry=-18, rx=-4)], ['DUR', C(0, -150, 0, d=440, ry=8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#c1-l", { rotationY: 120, scale: 0.6 }, { rotationY: 0, scale: 1, duration: 0.42, ease: "back.out(1.6)" }, 0.0);\n'),
    VIG(), SM('c1-s', 'primo gruppo', 1060, 0.0), BIG('c1-t', 'SOLO IL FOGLIO', 1150, '«solo» - 0.05', box='#fff', col=INK, size=96)],
    fx=[('swipe', 'primo2', -0.1, 0.3), ('flutter', 'primo2', 0.05, 0.3), ('hit', 'solo', -0.05, 0.3)])

S('p10', 'rimanda', 'secondo2', [
    WORLD('p10', obj('c2-bar', 0, 430, 0, bar(360, 230, 300, '#8a8094', '#5a5264', '#b4acbe', 'GRUPPO 1')) + obj('c2-n', 0, -100, 0, PCT('c2-p')),
          [[0, C(0, 140, 0, d=900, ry=24, rx=-10)], ['DUR', C(0, 140, 0, d=640, ry=-12, rx=-8), 'power2.out']]),
    J('    tl.fromTo("#c2-bar", { scaleY: 0.02 }, { scaleY: 1, duration: 0.6, ease: "back.out(1.3)" }, «p36» - 0.6);\n'
      '    count(tl, "#c2-p", 0, 36, «p36» - 0.6, 0.6);\n'),
    VIG(), SM('c2-s', 'lo rimanda il', 1060, 0.0), BIG('c2-t', '36%', 1150, '«p36» - 0.05', box='#fff', col=INK)],
    fx=[('counter', 'p36', -0.6, 0.4), ('hit', 'p36', -0.05, 0.3)])

# ================================================================ group 2 20.82 - 26.03
S('p11', 'secondo2', 'mano', [
    WORLD('p11', obj('c3-l', 0, -150, 0, LETTER(HAND, w=520, h=700, hid='c3-hw')),
          [[0, C(0, -150, 0, d=620, ry=16, rx=-4)], ['DUR', C(0, -250, 0, d=360, ry=-6, rx=-2), 'power2.inOut']], fl=False),
    J('    tl.fromTo("#c3-hw", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.9, ease: "none" }, «frase» - 0.4);\n'),
    VIG(), SM('c3-s', 'secondo gruppo', 1060, 0.0), BIG('c3-t', '+ UNA FRASE', 1150, '«frase» - 0.1', box=BLUE)],
    fx=[('swipe', 'secondo2', -0.1, 0.3), ('scan', 'frase', -0.4, 0.3), ('pop', 'frase', -0.1, 0.3)])

S('p12', 'mano', 'p48', [
    WORLD('p12', obj('c4-l', 0, -150, 0, LETTER(HAND, w=520, h=700)),
          [[0, C(0, -260, 0, d=300, ry=-10, rx=-2)], ['DUR', C(0, -160, 0, d=560, ry=10, rx=-4), 'power2.out']], fl=False),
    VIG(), SM('c4-s', 'sulla lettera', 1060, '«lettera» - 0.1'), BIG('c4-t', 'A MANO', 1150, 0.0, box=BLUE)],
    fx=[('whoosh', 'mano', -0.05, 0.3), ('hit', 'mano', 0.0, 0.3)])

S('p13', 'p48', 'terzo', [
    WORLD('p13', obj('c5-a', -200, 430, 0, bar(260, 230, 220, '#8a8094', '#5a5264', '#b4acbe', '36')) + obj('c5-b', 200, 430, 0, bar(260, 310, 220, BLUE, '#1f4fa8', '#8ab8ff', '48'))
          + obj('c5-n', 200, -100, 0, PCT('c5-p', 520, 120)),
          [[0, C(0, 140, 0, d=1000, ry=-20, rx=-10)], ['DUR', C(0, 140, 0, d=780, ry=10, rx=-8), 'power2.out']]),
    J('    tl.fromTo("#c5-b", { scaleY: 0.02 }, { scaleY: 1, duration: 0.5, ease: "back.out(1.4)" }, 0.0);\n'
      '    count(tl, "#c5-p", 0, 48, 0.0, 0.5);\n'),
    VIG(), BIG('c5-t', '48%', 1150, 0.1, box=BLUE)],
    fx=[('counter', 'p48', 0.0, 0.4), ('hit', 'p48', 0.1, 0.3)])

# ================================================================ group 3 26.03 - 31.54
S('p14', 'terzo', 'postit2', [
    WORLD('p14', obj('c6-l', 0, -150, 0, LETTER(w=480, h=640)) + obj('c6-pi', 0, -150, 400, PI(HAND, 330, 46, 0)),
          [[0, C(0, -150, 0, d=640, ry=-16, rx=-4)], ['DUR', C(0, -150, 0, d=460, ry=10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#c6-pi", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, «stessa2» - 0.1);\n'),
    VIG(), SM('c6-s', 'terzo gruppo', 1060, 0.0), BIG('c6-t', 'STESSA FRASE', 1150, '«stessa2» - 0.05', box='#fff', col=INK, size=104)],
    fx=[('swipe', 'terzo', -0.1, 0.3), ('pop', 'stessa2', -0.1, 0.35), ('hit', 'stessa2', -0.05, 0.3)])

S('p15', 'postit2', 'p76', [
    WORLD('p15', obj('c7-l', 0, -150, 0, LETTER(w=480, h=640)) + obj('c7-pi', 60, -230, 30, PI(HAND, 330, 46, 6)),
          [[0, C(0, -150, 0, d=760, ry=26, rx=-6)], ['DUR', C(0, -190, 0, d=460, ry=-8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#c7-pi", { z: 700, rotationZ: -30 }, { z: 0, rotationZ: 0, duration: 0.35, ease: "power3.in" }, 0.15);\n'
      '    shake(tl, "#c7-l", 0.5, 8);\n'),
    VIG(), SM('c7-s', 'ma su un post-it attaccato', 1060, 0.0), BIG('c7-t', 'SOPRA', 1150, '«p76» - 0.65', box=YEL, col=INK)],
    fx=[('swoosh', 'postit2', 0.15, 0.4), ('stamp', 'postit2', 0.5, 0.45), ('hit', 'p76', -0.65, 0.3)])

S('p16', 'p76', 'perche', [
    WORLD('p16', obj('c8-a', -300, 430, 0, bar(220, 230, 200, '#8a8094', '#5a5264', '#b4acbe', '36')) + obj('c8-b', 0, 430, 0, bar(220, 310, 200, BLUE, '#1f4fa8', '#8ab8ff', '48'))
          + obj('c8-c', 300, 430, 0, bar(220, 490, 200, YEL, '#9a7d00', '#ffe46b', '76')) + obj('c8-pi', 300, -140, 120, PI('', 130, 40, 8)),
          [[0, C(0, 120, 0, d=1100, ry=-22, rx=-10)], ['DUR', C(80, 120, 0, d=860, ry=14, rx=-8), 'power2.out']]),
    J('    tl.fromTo("#c8-c", { scaleY: 0.02 }, { scaleY: 1, duration: 0.5, ease: "back.out(1.6)" }, 0.0);\n'),
    VIG(), BIG('c8-t', '76%', 1150, 0.15, box=GRN, col=INK)],
    fx=[('rev', 'p76', 0.0, 0.3), ('cash', 'p76', 0.15, 0.45)], ground='w3g')

# ================================================================ why 31.54 - 36.01
S('p17', 'perche', 'nota', [
    WORLD('p17', obj('d1-q', 0, -150, 0, extrude('?', 420, YEL, '#7a5c00', layers=14, step=6)),
          [[0, C(0, -150, 0, d=900, ry=-36, rx=-4)], ['DUR', C(0, -150, 0, d=460, ry=16, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#d1-q", { scale: 0.3, rotationZ: 30 }, { scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(2.8)" }, 0);\n'),
    VIG(), BIG('d1-t', 'PERCHÉ?', 1150, 0.0, box=YEL, col=INK)],
    fx=[('glitch', 'perche', -0.1, 0.3), ('hit', 'perche', 0.0, 0.35)])

S('p18', 'nota', 'dice', [
    WORLD('p18', obj('d2-l', 0, -150, 0, LETTER(w=480, h=640)) + obj('d2-pi', 60, -230, 30, PI(HAND, 330, 46, 6)) + obj('d2-m', 120, -170, 200, magnifier(320)),
          [[0, C(0, -170, 0, d=520, ry=-12, rx=-4)], ['DUR', C(0, -200, 0, d=380, ry=6, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d2-m", { x: -400, y: 200 }, { x: 0, y: 0, duration: 0.4, ease: "power3.out" }, 0.0);\n'),
    VIG(), SM('d2-s', 'il post-it', 1060, 0.0), BIG('d2-t', 'SI NOTA', 1150, 0.1, box=YEL, col=INK)],
    fx=[('scan', 'nota', 0.0, 0.35), ('hit', 'nota', 0.1, 0.3)])

S('p19', 'dice', 'enel', [
    WORLD('p19', obj('d3-pi', 0, -170, 0, PI('Questo<br>l\'ho scritto<br>per te.', 560, 84, -3, tid='d3-tx')),
          [[0, C(0, -170, 0, d=640, ry=16, rx=-4)], ['DUR', C(0, -170, 0, d=420, ry=-8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d3-tx", { clipPath: "inset(0 100% 100% 0)" }, { clipPath: "inset(0 0% 0% 0)", duration: 1.2, ease: "none" }, 0.2);\n'),
    VIG(), SM('d3-s', 'e dice', 1060, 0.0), BIG('d3-t', 'PER TE', 1150, '«te» - 0.1', box=YEL, col=INK)],
    fx=[('whoosh', 'dice', -0.05, 0.3), ('scan', 'dice', 0.3, 0.3), ('sparkle', 'te', -0.1, 0.35)])

# ================================================================ in your business 36.01 - 48.04
S('p20', 'enel', 'pacco', [
    WORLD('p20', obj('e1-b', 0, 280, 0, parcel()),
          [[0, C(0, 120, 0, d=800, ry=-30, rx=-14)], ['DUR', C(0, 120, 0, d=560, ry=-10, rx=-10), 'power2.out']]),
    J('    tl.fromTo("#e1-b", { y: -900, rotationY: -90 }, { y: 0, rotationY: 0, duration: 0.45, ease: "bounce.out" }, 0.1);\n'),
    VIG(), SM('e1-s', 'e nel tuo lavoro?', 1060, 0.0), BIG('e1-t', 'SPEDISCI?', 1150, '«spedisci» - 0.05', box='#fff', col=INK)],
    fx=[('swipe', 'enel', -0.1, 0.3), ('thud', 'enel', 0.45, 0.4), ('hit', 'spedisci', -0.05, 0.3)])

CARD = flat(520, 340, f'<div style="position:absolute;inset:0;border-radius:14px;background:#fffdf6;box-shadow:0 20px 40px rgba(0,0,0,0.35)"></div>'
                      f'<div style="position:absolute;left:40px;right:30px;top:46px;font:italic 400 60px/1.12 {SER};color:{BLUEINK}">Ciao <u style="text-decoration-color:{RED}">Marta</u>,<br>grazie di cuore!<br><span style="font-size:44px">— Luca</span></div>')
S('p21', 'pacco', 'nome', [
    WORLD('p21', obj('e2-b', 0, 280, 0, parcel()) + obj('e2-c', 0, -60, 60, CARD, rz=-4),
          [[0, C(0, 80, 0, d=760, ry=20, rx=-14)], ['DUR', C(0, -40, 0, d=480, ry=-6, rx=-6), 'power2.inOut']]),
    J('    tl.fromTo("#e2-c", { y: 340, opacity: 0, rotationZ: 0 }, { y: 0, opacity: 1, rotationZ: -4, duration: 0.5, ease: "back.out(1.5)" }, «biglietto» - 0.4);\n'),
    VIG(), SM('e2-s', 'dentro, un biglietto', 1060, 0.0), BIG('e2-t', 'A MANO', 1150, '«mano2» - 0.05', box=BLUE)],
    fx=[('tear', 'pacco', 0.0, 0.35), ('flutter', 'biglietto', -0.4, 0.35), ('pop', 'mano2', -0.05, 0.3)])

S('p22', 'nome', 'vuoi', [
    WORLD('p22', obj('e3-c', 0, -150, 0, CARD, rz=-4),
          [[0, C(-120, -180, 0, d=200, ry=-10, rx=-2)], ['DUR', C(-60, -170, 0, d=380, ry=8, rx=-2), 'power2.out']], fl=False),
    VIG(), SM('e3-s', 'con il nome del', 1060, 0.0), BIG('e3-t', 'CLIENTE', 1150, '«nome» + 0.4', box=YEL, col=INK), CHIP('e3-c0', 'ESEMPIO', 760, 380, 0.1, bg='#fff', size=34)],
    fx=[('whoosh', 'nome', -0.05, 0.3), ('hit', 'nome', 0.4, 0.3)])

S('p23', 'vuoi', 'solito', [
    WORLD('p23', obj('e4-s', 0, -150, 0, stars()),
          [[0, C(0, -150, 0, d=760, ry=-20, rx=-4)], ['DUR', C(0, -150, 0, d=520, ry=10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#e4-s .stz", { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: 0.25, ease: "back.out(2.4)", stagger: 0.07 }, 0.05);\n'),
    VIG(), SM('e4-s0', 'vuoi una', 1060, 0.0), BIG('e4-t', 'RECENSIONE?', 1150, '«recensione» - 0.05', box=YEL, col=INK, size=104)],
    fx=[('pop', 'vuoi', 0.05, 0.25), ('pop', 'vuoi', 0.19, 0.25), ('pop', 'vuoi', 0.33, 0.25), ('ding', 'recensione', 0.0, 0.35)])

S('p24', 'solito', 'righe', [
    WORLD('p24', obj('e5-ph', 0, -130, 0, phone(440, 860, CHAT('Gentile cliente, la invitiamo a lasciare una recensione.', '#3a3a40', '#ddd'))) + obj('e5-x1', 0, -230, 80, XA, rz=30) + obj('e5-x2', 0, -230, 80, XB, rz=-30),
          [[0, C(0, -150, 0, d=720, ry=-20, rx=-4)], ['DUR', C(0, -150, 0, d=520, ry=6, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#e5-x1", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, «automatico» + 0.1);\n'
      '    tl.fromTo("#e5-x2", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, «automatico» + 0.22);\n'),
    VIG(), SM('e5-s', 'non il solito messaggio', 1060, 0.0), BIG('e5-t', 'AUTOMATICO', 1150, '«automatico» - 0.05', box=RED, size=104)],
    fx=[('notif', 'solito', 0.0, 0.35), ('stamp', 'automatico', 0.1, 0.45)], ground='w3r')

S('p25', 'righe', 'costa', [
    WORLD('p25', obj('e6-b', 0, 200, 0, bag()) + obj('e6-pi', 0, -300, 120, PI('Grazie Marta!<br>Ci lasci 5 stelle?<br>— Luca', 360, 46, -4)),
          [[0, C(0, 0, 0, d=900, ry=22, rx=-10)], ['DUR', C(0, -60, 0, d=620, ry=-10, rx=-6), 'power2.out']]),
    J('    tl.fromTo("#e6-pi", { y: -700, rotationZ: 40 }, { y: 0, rotationZ: 0, duration: 0.45, ease: "back.out(1.5)" }, 0.0);\n'
      '    tl.to("#e6-pi", { y: 260, duration: 0.35, ease: "power2.in" }, «sacchetto» - 0.1);\n'),
    VIG(), SM('e6-s', 'nel sacchetto', 1060, '«sacchetto» - 0.1'), BIG('e6-t', 'DUE RIGHE', 1150, 0.05, box=GRN, col=INK)],
    fx=[('swoosh', 'righe', 0.0, 0.35), ('hit', 'righe', 0.05, 0.3), ('flutter', 'sacchetto', -0.1, 0.3)], ground='w3g')

S('p26', 'costa', 'tu', [
    WORLD('p26', obj('e7-k', 0, -160, 0, clock(170)),
          [[0, C(0, -160, 0, d=700, ry=-18, rx=-4)], ['DUR', C(0, -160, 0, d=460, ry=10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#e7-k .mh", { rotation: 0 }, { rotation: 60, duration: 1.2, ease: "none" }, 0.2);\n'),
    VIG(), SM('e7-s', 'costa', 1060, 0.0), BIG('e7-t', '10 SECONDI', 1150, '«dieci» - 0.05', box=YEL, col=INK, size=108)],
    fx=[('tick', 'costa', 0.2, 0.3), ('tick', 'costa', 0.5, 0.3), ('tick', 'costa', 0.8, 0.3), ('ding', 'dieci', 0.2, 0.35)])

# ================================================================ CTA 48.04 - END
S('p27', 'tu', 'scrivi2', [
    WORLD('p27', ''.join(obj(f'f1-p{k}', x, y, z, PI(t, 260, 40, r)) for k, (x, y, z, r, t) in enumerate([(-260, -360, 0, -8, 'Grazie!'), (240, -260, -120, 6, 'A presto,<br>Luca'), (-140, 80, -60, 4, 'Ciao Marta!')])),
          [[0, C(0, -160, 0, d=760, ry=18, rx=-4)], ['DUR', C(0, -160, 0, d=560, ry=-12, rx=-2), 'power2.inOut']], fl=False),
    J(''.join(f'    tl.fromTo("#f1-p{k}", {{ scale: 0, rotationZ: -40 }}, {{ scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(2.2)" }}, {0.1 + k * 0.3:.2f});\n' for k in range(3))),
    VIG(), SM('f1-s', 'tu scrivi ancora a mano', 1060, 0.0), BIG('f1-t', 'AI CLIENTI?', 1150, '«clienti» - 0.1', box=YEL, col=INK)],
    fx=[('pop', 'tu', 0.1, 0.3), ('pop', 'tu', 0.4, 0.3), ('pop', 'tu', 0.7, 0.3), ('hit', 'clienti', -0.1, 0.3)])

S('p28', 'scrivi2', 'mando', [
    WORLD('p28', ''.join(obj(f'f2-w{k}', x, y, z, PI('', 200, 40, r)) for k, (x, y, z, r) in enumerate([(-360, -520, -400, -12), (380, -380, -600, 10), (-300, 340, -800, 8), (400, 440, -500, -10)])),
          [[0, C(0, 0, 0, d=600, ry=-10, rx=0)], ['DUR', C(0, 0, 0, d=900, ry=10, rx=0), 'none']], fl=False),
    ('<div style="position:absolute;inset:0;background:rgba(0,0,0,0.35)"></div><div style="position:absolute;left:0;right:0;top:250px;text-align:center;font:italic 400 90px/1 ' + SER + ';color:#fff">scrivi nei commenti</div>', ''),
    BIG('f2-w', 'POST-IT', 370, '«postit3» - 0.2', box=YEL, col=INK, size=170),
    (commentbar('f2', 'POST-IT', 760, dark=False).replace('border:4px solid #d2d2d7', 'border:4px solid #d2d2d7;background:#fff'), commentbar_js('f2', '«postit3» - 0.2', 0.08)),
    (keyboard('f2', 1230, dark=False), '    tl.fromTo("#f2-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);\n' + keys_js('f2', 'POSTIT', '«postit3» - 0.2', 0.08)
     + '    tl.fromTo("#f2-pub", { scale: 1 }, { scale: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, «postit3» + 0.65);\n')],
    css=KBCSS, fx=[('swipe', 'scrivi2', -0.15, 0.3), ('typing', 'postit3', -0.2, 0.3), ('click', 'postit3', 0.65, 0.4)])

S('p29', 'mando', 'END', [
    WORLD('p29', obj('f3-l', -270, -120, 0, LETTER(w=440, h=600), rz=-4) + obj('f3-r', 270, -120, 0, LETTER(w=440, h=600), rz=4) + obj('f3-pi', 300, -180, 30, PI('Grazie<br>mille!', 250, 50, 6)),
          [[0, C(0, -80, 0, d=300, ry=0, rx=-3)], ['DUR', C(0, -60, 0, d=900, ry=-18, rx=-6), 'power2.inOut']]),
    ('<div id="f3-ov" style="position:absolute;inset:0;background:rgba(0,0,0,0.45)"></div>', '    tl.to("#f3-ov", { opacity: 0, duration: 0.3 }, DUR - 0.8);\n'),
    (dmcard('f3', 420, 'Frasi per il biglietto', 'da scrivere a mano', dark=False, icon=YEL),
     '    tl.fromTo("#f3-dm", { y: -900, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: "back.out(1.4)" }, 0.0);\n'
     '    tl.fromTo("#f3-doc", { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.4)" }, 0.45);\n'
     '    tl.to("#f3-dm", { y: -1400, opacity: 0, duration: 0.3, ease: "power3.in" }, DUR - 0.8);\n'),
    BIG('f3-t', 'LE FRASI', 1110, '«frasi» - 0.15', box=YEL, col=INK), SM('f3-s', 'da scrivere sul biglietto', 1260, '«biglietto2» - 0.4')],
    fx=[('notif', 'mando', 0.0, 0.35), ('pop', 'mando', 0.45, 0.25), ('register', 'biglietto2', 0.2, 0.4)])

BED = 0.10; ROOT = '#08060d'
