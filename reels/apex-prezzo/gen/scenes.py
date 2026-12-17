# apex-prezzo: the anchoring study (Ariely, Loewenstein & Prelec 2003, QJE) as 3D motion graphics.
# A random number (last two digits of a social security number) moved what MBA students bid for the same bottle of wine:
# bottom group about $9, top group about $28. Then how to order a price list (start from the highest). A cut every ~1-1.5 s.
from head import *

IM = lambda p, name, x, y, z, w, ry=0, rx=0, rz=0, glow=None: obj(p, x, y, z, IMG(name, w, glow=glow), ry=ry, rx=rx, rz=rz)
DOL = lambda t, size: f'<div style="text-align:center;font:900 {size}px/1 {UB};color:#3a2410;letter-spacing:-0.04em;white-space:nowrap">{t}</div>'

def TAG(p, x, y, z, w, text, ry=0, rz=0, size=None, num_id=None):
    """the brown clay price tag with a price written on it"""
    h = round(w * 720 / 531); size = size or int(w * 0.2)
    t = f'<div id="{num_id}" style="text-align:center;font:900 {size}px/1 {UB};color:#3a2410;letter-spacing:-0.04em;white-space:nowrap">{text}</div>' if num_id else DOL(text, size)
    lab = flat(w, size + 20, f'<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">{t}</div>', z=2)
    return obj(p, x, y, z, IMG('tag', w) + f'<div class="g3" style="transform:translate3d({-w * 0.09:.0f}px,{h * 0.15:.0f}px,0px) rotateZ(-8deg)">{lab}</div>', ry=ry, rz=rz)

def BOARD(p, x, y, z, w, rows, ry=0, rid=None):
    """the chalkboard on its easel with a price list; rows = [(label, price, colour)]"""
    h = round(w * 720 / 406); bw, bh = w * 0.6, h * 0.42
    lines = ''.join(f'<div {"id=" + chr(34) + rid + str(k) + chr(34) if rid else ""} style="display:flex;justify-content:space-between;align-items:baseline;padding:8px 6px;border-bottom:3px dashed rgba(255,255,255,0.25);'
                    f'font:900 {w * 0.056:.0f}px/1.1 {UB};color:{c};white-space:nowrap"><span>{a}</span><span>{b}</span></div>' for k, (a, b, c) in enumerate(rows))
    ov = flat(bw, bh, f'<div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:{w * 0.02:.0f}px">'
              f'<div style="text-align:center;font:italic 400 {w * 0.1:.0f}px/1 {SER};color:#fff;margin-bottom:6px">Listino</div>{lines}</div>', z=2)
    return obj(p, x, y, z, IMG('board', w) + f'<div class="g3" style="transform:translate3d(0px,{-h * 0.15:.0f}px,0px)">{ov}</div>', ry=ry)

def HOOK_WORLD(sid, k):
    return WORLD(sid, IM(f'{sid}-wn', 'wine', 0, -170, 0, 430) + TAG(f'{sid}-t1', -310, 160, 160, 250, '9 $', ry=14, rz=-10) + TAG(f'{sid}-t2', 310, 120, 200, 290, '28 $', ry=-14, rz=8),
                 k, fl=True)

# ================================================================ HOOK 0 - 4.32
S('r01', 'start', 'cifre', [
    HOOK_WORLD('a1', [[0, C(0, -40, 0, d=620, ry=-18, rx=-6)], ['DUR', C(0, -40, 0, d=470, ry=-4, rx=-4), 'power2.out']]),
    J('    tl.fromTo("#a1-t2", { scale: 1.3 }, { scale: 1, duration: 0.4, ease: "expo.out" }, 0);\n'),
    VIG(),
    ('<div class="sm" style="top:1080px">stessa bottiglia</div><div class="bg" id="a1-b" style="top:1170px"><b style="background:#ffd60a;color:#111">PREZZO × 3</b></div>',
     '    punch(tl, "#a1-b", 0.0, 1.15);\n    shake(tl, "#a1-b", 0.1, 12);\n')],
    fx=[('whoosh-cinematic', 'start', 0.0, 0.5), ('impact-bass-1', 'start', 0.0, 0.5), ('cash', 'start', 0.25, 0.35)])

S('r02', 'cifre', 'fatto', [
    WORLD('r02', IM('a2-k', 'keypad', 0, -150, 0, 400, rz=-6) + obj('a2-n', 170, -360, 220, extrude('47', 150, '#fff', RED, layers=8, step=5)),
          [[0, C(0, -150, 0, d=640, ry=22, rx=-4)], ['DUR', C(0, -150, 0, d=440, ry=-10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#a2-k", { y: 800, rotationX: 50 }, { y: 0, rotationX: 0, duration: 0.42, ease: "back.out(1.5)" }, 0.0);\n'
      '    tl.fromTo("#a2-n", { scale: 0, rotationY: -90 }, { scale: 1, rotationY: 0, duration: 0.35, ease: "back.out(2)" }, 0.5);\n'),
    VIG(), SM('a2-s', 'le ultime due cifre del', 1060, 0.0), BIG('a2-t', 'TELEFONO', 1150, '«cifre» + 1.0', box='#fff', col=INK)],
    fx=[('swoosh', 'cifre', -0.05, 0.35), ('key-press', 'cifre', 0.5, 0.35), ('key-press', 'cifre', 0.7, 0.35), ('hit', 'cifre', 1.0, 0.3)])

S('r03', 'fatto', 'quanto', [
    WORLD('r03', obj('a3-q', 0, -140, 0, extrude('47', 360, YEL, '#7a5c00', layers=16, step=6)),
          [[0, C(0, -140, 0, d=900, ry=-34, rx=-4)], ['DUR', C(0, -140, 0, d=520, ry=12, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#a3-q", { rotationX: -90, scale: 0.4 }, { rotationX: 0, scale: 1, duration: 0.4, ease: "back.out(2)" }, 0);\n'),
    VIG(), CHIP('a3-c', 'ESEMPIO', 400, 330, 0.1), BIG('a3-t', 'FATTO?', 1150, 0.05, box=YEL, col=INK)],
    fx=[('pop', 'fatto', 0.0, 0.35), ('ding', 'fatto', 0.1, 0.3)])

S('r04', 'quanto', 'bottiglia', [
    WORLD('r04', TAG('a4-tg', 0, -150, 0, 400, '? $'),
          [[0, C(0, -150, 0, d=620, ry=20, rx=-4)], ['DUR', C(0, -150, 0, d=440, ry=-10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#a4-tg", { rotationZ: -40, y: -600 }, { rotationZ: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.45)" }, 0.0);\n'),
    VIG(), SM('a4-s', 'quanto pagheresti', 1060, 0.0), BIG('a4-t', '?', 1150, 0.3, box=RED)],
    fx=[('swipe', 'quanto', -0.1, 0.3), ('tick', 'quanto', 0.3, 0.3)])

S('r05', 'bottiglia', 'mit', [
    WORLD('r05', IM('a5-wn', 'wine', 0, -140, 0, 520, glow='rgba(230,57,70,0.35)'),
          [[0, C(0, -140, 0, d=900, ry=-24, rx=-4)], ['DUR', C(0, -140, 0, d=560, ry=10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#a5-wn", { rotationY: -180, scale: 0.6 }, { rotationY: 0, scale: 1, duration: 0.5, ease: "back.out(1.5)" }, 0.0);\n'),
    VIG(), SM('a5-s', 'per questa', 1060, 0.0), BIG('a5-t', 'BOTTIGLIA', 1150, 0.1, box='#fff', col=INK)],
    fx=[('whoosh', 'bottiglia', -0.05, 0.35), ('clink', 'bottiglia', 0.35, 0.4)], ground='w3r')

# ================================================================ the study 6.32 - 24.66
S('r06', 'mit', 'studenti', [
    WORLD('r06', obj('b1-y', 0, -150, 0, extrude('MIT', 330, '#fff', '#8a1c28', layers=16, step=6)),
          [[0, C(0, -150, 0, d=1300, ry=30, rx=-6)], [0.35, C(0, -150, 0, d=560, ry=-6, rx=-2), 'expo.out'], ['DUR', C(0, -150, 0, d=480, ry=-14, rx=-2), 'none']], fl=False),
    VIG(), SM('b1-s', 'università di', 1060, 0.0), BIG('b1-t', 'BOSTON', 1150, '«mit» + 0.6', box=RED)],
    fx=[('whoosh-cinematic', 'mit', -0.1, 0.35), ('thud', 'mit', 0.3, 0.4), ('hit', 'mit', 0.6, 0.3)])

S('r07', 'studenti', 'davvero', [
    WORLD('r07', crowd('b2-p'), [[0, C(0, 0, 0, d=560, ry=-14, rx=-4)], ['DUR', C(0, 0, 0, d=360, ry=8, rx=-2), 'power2.out']], fl=False),
    J(crowd_js('b2-p', list(range(10)), 0.1, 0.06)),
    VIG(), BIG('b2-t', '55 STUDENTI', 1150, 0.0, box=YEL, col=INK, size=104)],
    fx=[('crowd', 'studenti', 0.0, 0.3)] + [('pop', 'studenti', 0.1 + k * 0.12, 0.2) for k in range(5)])

CARD = idcard('<span style="font-size:52px">PREVIDENZA</span><br>••• •• <span style="color:#e63946">47</span>', 'n° personale', 'ULTIME DUE CIFRE', col=RED)
S('r08', 'davvero', 'previdenza', [
    WORLD('r08', obj('b3-id', 0, -150, 0, CARD),
          [[0, C(0, -150, 0, d=760, ry=-26, rx=-4)], ['DUR', C(-40, -150, 0, d=560, ry=10, rx=-2), 'power1.inOut']], fl=False),
    J('    tl.fromTo("#b3-id", { rotationY: -160, scale: 0.6 }, { rotationY: 0, scale: 1, duration: 0.5, ease: "back.out(1.5)" }, 0.0);\n'),
    VIG(), SM('b3-s', 'scrivono le ultime due cifre', 1060, 0.3), BIG('b3-t', 'DEL LORO NUMERO', 1150, 1.2, box='#fff', col=INK, size=84)],
    fx=[('whoosh', 'davvero', -0.05, 0.3), ('cards', 'davvero', 0.1, 0.35), ('typing', 'davvero', 0.6, 0.3), ('pop', 'davvero', 1.2, 0.3)])

S('r09', 'previdenza', 'chi', [
    WORLD('r09', IM('b4-g', 'gavel', 0, -120, 0, 560),
          [[0, C(0, -120, 0, d=700, ry=24, rx=-6)], ['DUR', C(0, -120, 0, d=480, ry=-10, rx=-3), 'power2.out']], fl=False),
    J('    tl.fromTo("#b4-g", { rotationZ: -28 }, { rotationZ: 0, duration: 0.22, ease: "power4.in" }, 0.25);\n'
      '    shake(tl, "#b4-g", 0.47, 16);\n'),
    VIG(), SM('b4-s', 'poi fanno', 1060, 0.0), BIG('b4-t', "UN'OFFERTA", 1150, 0.4, box=YEL, col=INK)],
    fx=[('swoosh', 'previdenza', 0.1, 0.3), ('thud', 'previdenza', 0.47, 0.5)])

BAR = lambda p, x, h, col, side, top, lab: obj(p, x, 430, 0, bar(300, h, 260, col, side, top, lab))
S('r10', 'chi', 'nove', [
    WORLD('r10', obj('b5-n', 0, -300, 0, extrude('12', 220, '#b4acbe', '#4a4054', layers=10, step=5)) + BAR('b5-b', 0, 160, '#8a8094', '#5a5264', '#b4acbe', ''),
          [[0, C(0, 60, 0, d=900, ry=-20, rx=-8)], ['DUR', C(0, 60, 0, d=640, ry=10, rx=-6), 'power2.out']]),
    J('    tl.fromTo("#b5-n", { y: -500, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "bounce.out" }, 0.1);\n'),
    VIG(), SM('b5-s', 'chi aveva i numeri', 1060, 0.0), BIG('b5-t', 'BASSI', 1150, '«nove» - 0.9', box='#b4acbe', col=INK)],
    fx=[('swipe', 'chi', -0.1, 0.3), ('thud', 'chi', 0.4, 0.35), ('hit', 'nove', -0.9, 0.3)])

S('r11', 'nove', 'chi2', [
    WORLD('r11', TAG('b6-tg', 0, -150, 0, 420, '<span id="b6-n">0</span> $'),
          [[0, C(0, -150, 0, d=620, ry=-18, rx=-4)], ['DUR', C(0, -150, 0, d=460, ry=8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#b6-tg", { rotationY: -180, scale: 0.5 }, { rotationY: 0, scale: 1, duration: 0.42, ease: "back.out(1.6)" }, 0.0);\n'
      '    count(tl, "#b6-n", 0, 9, 0.05, 0.4);\n'),
    VIG(), SM('b6-s', 'offriva circa', 1060, 0.0), BIG('b6-t', '9 DOLLARI', 1150, 0.15, box='#fff', col=INK)],
    fx=[('counter', 'nove', 0.0, 0.35), ('pop', 'nove', 0.15, 0.3)])

S('r12', 'chi2', 'ventotto', [
    WORLD('r12', obj('b7-n', 0, -330, 0, extrude('86', 240, YEL, '#7a5c00', layers=12, step=5)) + BAR('b7-b', 0, 520, GRN, '#1a8a3a', '#7dffa4', ''),
          [[0, C(0, 0, 0, d=1000, ry=20, rx=-8)], ['DUR', C(0, -20, 0, d=760, ry=-10, rx=-6), 'power2.out']]),
    J('    tl.fromTo("#b7-b", { scaleY: 0.1 }, { scaleY: 1, duration: 0.6, ease: "back.out(1.4)" }, 0.1);\n'
      '    tl.fromTo("#b7-n", { y: -600, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "bounce.out" }, 0.3);\n'),
    VIG(), SM('b7-s', 'e chi li aveva più', 1060, 0.0), BIG('b7-t', 'ALTI?', 1150, 0.85, box=GRN, col=INK)],
    fx=[('riser', 'chi2', 0.0, 0.3), ('thud', 'chi2', 0.7, 0.35), ('hit', 'chi2', 0.85, 0.3)], ground='w3g')

S('r13', 'ventotto', 'per', [
    WORLD('r13', TAG('b8-tg', 0, -150, 0, 440, '<span id="b8-n">9</span> $'),
          [[0, C(0, -150, 0, d=560, ry=18, rx=-4)], ['DUR', C(0, -150, 0, d=420, ry=-8, rx=-2), 'power2.out']], fl=False),
    J('    count(tl, "#b8-n", 9, 28, 0.0, 0.45);\n'
      '    tl.fromTo("#b8-tg", { scale: 0.8 }, { scale: 1.08, duration: 0.45, ease: "back.out(2)" }, 0.0);\n'),
    VIG(), SM('b8-s', 'circa', 1060, 0.0), BIG('b8-t', '28 DOLLARI', 1150, 0.2, box=GRN, col=INK)],
    fx=[('counter', 'ventotto', 0.0, 0.4), ('cash', 'ventotto', 0.3, 0.45)], ground='w3g')

S('r14', 'per', 'piu', [
    WORLD('r14', IM('b9-wn', 'wine', 0, -160, 0, 380) + TAG('b9-t1', -330, 140, 160, 230, '9 $', ry=14, rz=-10) + TAG('b9-t2', 330, 100, 200, 270, '28 $', ry=-14, rz=8),
          [[0, C(0, -60, 0, d=620, ry=16, rx=-6)], ['DUR', C(0, -60, 0, d=780, ry=-12, rx=-4), 'power2.inOut']]),
    J('    tl.fromTo("#b9-t1", { x: 300, opacity: 0 }, { x: 0, opacity: 1, duration: 0.35, ease: "back.out(1.8)" }, 0.1);\n'
      '    tl.fromTo("#b9-t2", { x: -300, opacity: 0 }, { x: 0, opacity: 1, duration: 0.35, ease: "back.out(1.8)" }, 0.25);\n'),
    VIG(), SM('b9-s', 'per la', 1060, 0.0), BIG('b9-t', 'STESSA BOTTIGLIA', 1150, 0.3, box='#fff', col=INK, size=82)],
    fx=[('swipe', 'per', -0.1, 0.3), ('pop', 'per', 0.1, 0.3), ('pop', 'per', 0.25, 0.3)])

S('r15', 'piu', 'dana', [
    WORLD('r15', obj('c1-x', 0, -150, 0, extrude('×3', 380, YEL, '#7a5c00', layers=16, step=6)),
          [[0, C(0, -150, 0, d=1000, ry=-40, rx=-4)], ['DUR', C(0, -150, 0, d=520, ry=12, rx=-2), 'expo.out']], fl=False),
    J('    tl.fromTo("#c1-x", { rotationZ: -30, scale: 0.4 }, { rotationZ: 0, scale: 1, duration: 0.35, ease: "back.out(2.6)" }, «tre» - «piu» - 0.25);\n'),
    VIG(), SM('c1-s', 'più di', 1060, 0.0), BIG('c1-t', 'TRE VOLTE', 1150, '«tre» - 0.1', box=YEL, col=INK)],
    fx=[('riser', 'piu', 0.0, 0.3), ('impact-bass-1', 'tre', -0.1, 0.45)])

S('r16', 'dana', 'anno', [
    WORLD('r16', obj('c2-id', 0, -150, 0, idcard('DAN<br>ARIELY', 'e colleghi', 'MIT · QJE 2003')),
          [[0, C(0, -150, 0, d=700, ry=-26, rx=-4)], ['DUR', C(0, -150, 0, d=440, ry=8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#c2-id", { rotationY: -160, scale: 0.6 }, { rotationY: 0, scale: 1, duration: 0.5, ease: "back.out(1.5)" }, 0.0);\n'),
    VIG(), BIG('c2-t', 'DAN ARIELY', 1150, 0.15, box=BLUE)],
    fx=[('whoosh', 'dana', -0.05, 0.3), ('cards', 'dana', 0.1, 0.35), ('pop', 'dana', 0.15, 0.3)])

S('r17', 'anno', 'un', [
    WORLD('r17', obj('c3-y', 0, -140, 0, extrude('2003', 290, '#fff', '#5e60ce', layers=16, step=6)),
          [[0, C(0, -140, 0, d=1300, ry=30, rx=-6)], [0.35, C(0, -140, 0, d=520, ry=-6, rx=-2), 'expo.out'], ['DUR', C(0, -140, 0, d=440, ry=-14, rx=-2), 'none']], fl=False),
    VIG(), CHIP('c3-c', 'QUARTERLY JOURNAL OF ECONOMICS', 110, 1180, 0.2, bg='#fff', rot=-2, size=34)],
    fx=[('whoosh-cinematic', 'anno', -0.1, 0.35), ('thud', 'anno', 0.3, 0.4)])

# ================================================================ the point 24.66 - 31.84
DIG = ''.join(obj(f'd1-d{k}', x, y, z, extrude(n, 150, c, s, layers=8, step=4), rz=r) for k, (n, x, y, z, r, c, s) in enumerate(
    [('47', -300, -330, -100, -12, YEL, '#7a5c00'), ('12', 300, -260, -300, 10, '#fff', '#5e60ce'), ('86', -260, 60, -200, 8, GRN, '#1a8a3a'), ('03', 280, 120, 0, -8, RED, '#6e0f18')]))
S('r18', 'un', 'cambia', [
    WORLD('r18', DIG, [[0, C(0, -100, 0, d=700, ry=-10)], ['DUR', C(0, -100, 0, d=500, ry=10), 'none']], fl=False),
    J(''.join(f'    tl.fromTo("#d1-d{k}", {{ scale: 0, rotationY: 180 }}, {{ scale: 1, rotationY: 0, duration: 0.3, ease: "back.out(2)" }}, {k * 0.08:.2f});\n' for k in range(4))),
    VIG(), BIG('d1-t', 'NUMERO A CASO', 1150, 0.1, box='#fff', col=INK, size=88)],
    fx=[('cards', 'un', 0.0, 0.35), ('pop', 'un', 0.16, 0.25)])

S('r19', 'cambia', 'sei', [
    WORLD('r19', TAG('d2-tg', 0, -150, 0, 420, '<span id="d2-n">9</span> $'),
          [[0, C(0, -150, 0, d=600, ry=-20, rx=-4)], ['DUR', C(0, -150, 0, d=460, ry=12, rx=-2), 'power2.inOut']], fl=False),
    J('    count(tl, "#d2-n", 9, 28, 0.1, 0.6);\n'
      '    tl.fromTo("#d2-tg", { rotationZ: -12 }, { rotationZ: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" }, 0.0);\n'),
    VIG(), SM('d2-s', 'cambia', 1060, 0.0), BIG('d2-t', 'IL PREZZO', 1150, '«cambia» + 0.4', box=YEL, col=INK)],
    fx=[('swoosh', 'cambia', 0.0, 0.35), ('counter', 'cambia', 0.1, 0.35), ('hit', 'cambia', 0.4, 0.3)])

S('r20', 'sei', 'chiama', [
    WORLD('r20', IM('d3-g', 'gavel', 0, -120, 0, 600),
          [[0, C(0, -120, 0, d=760, ry=-24, rx=-6)], ['DUR', C(0, -120, 0, d=520, ry=10, rx=-3), 'power2.out']], fl=False),
    J('    tl.fromTo("#d3-g", { rotationZ: -30 }, { rotationZ: 0, duration: 0.2, ease: "power4.in" }, 0.55);\n'
      '    shake(tl, "#d3-g", 0.75, 18);\n'),
    VIG(), SM('d3-s', 'che sei disposto', 1060, 0.0), BIG('d3-t', 'A PAGARE', 1150, 0.75, box=RED)],
    fx=[('whoosh', 'sei', 0.3, 0.3), ('thud', 'sei', 0.75, 0.5)], ground='w3r')

S('r21', 'chiama', 'ancora', [
    WORLD('r21', obj('d4-w', 0, -150, 0, extrude('EFFETTO', 170, '#fff', '#5e60ce', layers=14, step=5)),
          [[0, C(0, -150, 0, d=1000, ry=36, rx=-6)], ['DUR', C(0, -150, 0, d=560, ry=-12, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d4-w", { opacity: 0, filter: "blur(30px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.35, ease: "power2.out" }, 0.0);\n'),
    VIG(), SM('d4-s', 'si chiama', 1060, 0.0)],
    fx=[('riser', 'chiama', -0.1, 0.35), ('sparkle', 'chiama', 0.1, 0.3)])

S('r22', 'ancora', 'primo', [
    WORLD('r22', IM('d5-a', 'anchor', 0, -130, 0, 470, glow='rgba(255,214,10,0.35)'),
          [[0, C(0, -130, 0, d=760, ry=-20, rx=-4)], ['DUR', C(0, -130, 0, d=520, ry=12, rx=-2), 'power2.out']]),
    J('    tl.fromTo("#d5-a", { y: -900 }, { y: 0, duration: 0.42, ease: "power3.in" }, 0.0);\n'
      '    shake(tl, "#d5-a", 0.42, 14);\n'),
    VIG(), BIG('d5-t', 'ANCORA', 1150, 0.4, box=YEL, col=INK)],
    fx=[('anchor', 'ancora', 0.0, 0.45), ('thud', 'ancora', 0.42, 0.5)])

S('r23', 'primo', 'diventa', [
    WORLD('r23', IM('d6-k', 'keypad', -150, -140, 0, 330, ry=14) + obj('d6-n', 200, -240, 200, extrude('1°', 230, YEL, '#7a5c00', layers=12, step=5)),
          [[0, C(0, -140, 0, d=640, ry=18, rx=-4)], ['DUR', C(0, -140, 0, d=440, ry=-10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#d6-n", { scale: 0, rotationZ: -40 }, { scale: 1, rotationZ: 0, duration: 0.35, ease: "back.out(2.4)" }, 0.1);\n'),
    VIG(), SM('d6-s', 'il primo numero che vedi', 1060, 0.0)],
    fx=[('swipe', 'primo', -0.1, 0.3), ('pop', 'primo', 0.1, 0.35)])

RULER = flat(820, 120, ''.join(f'<i style="position:absolute;left:{20 + k * 39}px;top:0;width:5px;height:{60 if k % 5 == 0 else 34}px;background:#1b1420"></i>' for k in range(21)),
             'background:#ffd60a;border-radius:16px;box-shadow:0 20px 40px rgba(0,0,0,0.4)')
S('r24', 'diventa', 'enel', [
    WORLD('r24', IM('d7-a', 'anchor', 0, -260, -80, 300) + obj('d7-r', 0, 40, 120, RULER, rz=-6),
          [[0, C(0, -120, 0, d=700, ry=-18, rx=-6)], ['DUR', C(0, -120, 0, d=520, ry=10, rx=-3), 'power2.out']], fl=False),
    J('    tl.fromTo("#d7-r", { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: "expo.out" }, «metro» - «diventa» - 0.2);\n'),
    VIG(), SM('d7-s', 'diventa', 1060, 0.0), BIG('d7-t', 'IL METRO', 1150, '«metro» - 0.1', box=YEL, col=INK)],
    fx=[('whoosh', 'diventa', 0.0, 0.3), ('snip', 'metro', -0.2, 0.3), ('hit', 'metro', -0.1, 0.3)])

# ================================================================ your price list 31.84 - 44.20
WRONG = [('Taglio', '20 €', '#fff'), ('Piega', '35 €', '#fff'), ('Colore', '60 €', '#fff'), ('Completo', '120 €', '#fff')]
RIGHT = [('Completo', '120 €', YEL), ('Colore', '60 €', '#fff'), ('Piega', '35 €', '#fff'), ('Taglio', '20 €', '#fff')]
S('r25', 'enel', 'se', [
    WORLD('r25', BOARD('e1-b', 0, -60, 0, 470, RIGHT[:0] + [('…', '', '#fff')]),
          [[0, C(0, -100, 0, d=720, ry=-20, rx=-4)], ['DUR', C(0, -100, 0, d=560, ry=-6, rx=-3), 'power3.out']]),
    J('    tl.fromTo("#e1-b", { y: 900, rotationX: 40 }, { y: 0, rotationX: 0, duration: 0.45, ease: "back.out(1.4)" }, 0.0);\n'),
    VIG(), CHIP('e1-c', 'ESEMPIO', 400, 300, 0.2), SM('e1-s', 'e nel tuo', 1060, 0.0), BIG('e1-t', 'LAVORO?', 1150, 0.25, box='#fff', col=INK)],
    fx=[('swipe', 'enel', -0.15, 0.3), ('pop', 'enel', 0.2, 0.3)])

S('r26', 'se', 'primo2', [
    WORLD('r26', BOARD('e2-b', 0, -60, 0, 520, WRONG, rid='e2-r'),
          [[0, C(0, -140, 0, d=620, ry=16, rx=-4)], ['DUR', C(0, -140, 0, d=440, ry=-6, rx=-2), 'power2.out']]),
    J(''.join(f'    tl.fromTo("#e2-r{k}", {{ opacity: 0, x: -60 }}, {{ opacity: 1, x: 0, duration: 0.25, ease: "power3.out" }}, {0.3 + k * 0.18:.2f});\n' for k in range(4))),
    VIG(), SM('e2-s', 'il cliente apre il', 1060, 0.0), BIG('e2-t', 'LISTINO', 1150, '«listino» - 0.1', box='#fff', col=INK)],
    fx=[('flutter', 'se', 0.1, 0.3)] + [('tick', 'se', 0.3 + k * 0.18, 0.25) for k in range(4)] + [('hit', 'listino', -0.1, 0.3)])

S('r27', 'primo2', 'tutto', [
    WORLD('r27', BOARD('e3-b', 0, -60, 0, 520, [('Taglio', '20 €', RED)] + WRONG[1:]),
          [[0, C(0, -230, 0, d=420, ry=-8, rx=-2)], ['DUR', C(0, -230, 0, d=320, ry=4, rx=-2), 'power2.out']]),
    VIG(), SM('e3-s', 'e vede per primo il', 1060, 0.0), BIG('e3-t', 'PIÙ BASSO', 1150, '«basso» - 0.2', box=RED)],
    fx=[('swoosh', 'primo2', -0.05, 0.3), ('stamp', 'basso', -0.2, 0.4)], ground='w3r')

S('r28', 'tutto', 'fa', [
    WORLD('r28', TAG('e4-t1', -220, -200, 0, 280, '35 €', ry=12, rz=-8) + TAG('e4-t2', 220, -120, 100, 300, '60 €', ry=-12, rz=8),
          [[0, C(0, -150, 0, d=640, ry=-14, rx=-4)], ['DUR', C(0, -150, 0, d=480, ry=10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#e4-t1", { y: -700 }, { y: 0, duration: 0.4, ease: "bounce.out" }, 0.0);\n'
      '    tl.fromTo("#e4-t2", { y: -700 }, { y: 0, duration: 0.4, ease: "bounce.out" }, 0.15);\n'),
    VIG(), SM('e4-s', 'tutto il resto sembra', 1060, 0.0), BIG('e4-t', 'CARO', 1150, '«caro» - 0.1', box=RED)],
    fx=[('thud', 'tutto', 0.3, 0.35), ('thud', 'tutto', 0.45, 0.35), ('glitch', 'caro', -0.1, 0.35)], ground='w3r')

S('r29', 'fa', 'alto', [
    WORLD('r29', BOARD('e5-b', 0, -60, 0, 520, WRONG),
          [[0, C(0, -140, 0, d=700, ry=-20, rx=-4)], ['DUR', C(0, -140, 0, d=520, ry=10, rx=-2), 'power2.inOut']]),
    J('    tl.fromTo("#e5-b", { rotationY: 0 }, { rotationY: 360, duration: 0.8, ease: "power3.inOut" }, 0.2);\n'),
    VIG(), SM('e5-s', 'fai il', 1060, 0.0), BIG('e5-t', 'CONTRARIO', 1150, 0.25, box=GRN, col=INK)],
    fx=[('whoosh', 'fa', 0.2, 0.35), ('hit', 'fa', 0.25, 0.3)], ground='w3g')

S('r30', 'alto', 'centoventi', [
    WORLD('r30', BOARD('e6-b', 0, -60, 0, 520, RIGHT, rid='e6-r'),
          [[0, C(0, -230, 0, d=480, ry=10, rx=-2)], ['DUR', C(0, -200, 0, d=620, ry=-8, rx=-3), 'power2.inOut']]),
    J('    tl.fromTo("#e6-r0", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 0.1);\n'
      + ''.join(f'    tl.fromTo("#e6-r{k}", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.2 }}, {0.5 + k * 0.12:.2f});\n' for k in range(1, 4))),
    VIG(), SM('e6-s', 'in alto, il trattamento', 1060, 0.0), BIG('e6-t', 'COMPLETO', 1150, '«completo» - 0.1', box=YEL, col=INK)],
    fx=[('swipe', 'alto', -0.1, 0.3), ('ding', 'alto', 0.1, 0.35), ('hit', 'completo', -0.1, 0.3)], ground='w3g')

S('r31', 'centoventi', 'poi', [
    WORLD('r31', TAG('e7-tg', 0, -150, 0, 440, '120 €', size=100),
          [[0, C(0, -150, 0, d=640, ry=-22, rx=-4)], ['DUR', C(0, -150, 0, d=460, ry=8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#e7-tg", { rotationY: -180, scale: 0.5 }, { rotationY: 0, scale: 1, duration: 0.42, ease: "back.out(1.6)" }, 0.0);\n'),
    VIG(), CHIP('e7-c', 'ANCORA ALTA', 360, 300, 0.2, bg=YEL), BIG('e7-t', '120 €', 1150, 0.05, box=YEL, col=INK)],
    fx=[('cash', 'centoventi', 0.0, 0.45), ('pop', 'centoventi', 0.2, 0.3)])

S('r32', 'poi', 'sembra', [
    WORLD('r32', TAG('f1-a', -250, -220, -150, 260, '120 €', ry=14, rz=-8, size=62) + TAG('f1-b', 160, -110, 150, 420, '60 €'),
          [[0, C(0, -150, 0, d=640, ry=16, rx=-4)], ['DUR', C(0, -150, 0, d=460, ry=-8, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#f1-b", { x: 600, rotationZ: 30 }, { x: 0, rotationZ: 0, duration: 0.4, ease: "back.out(1.6)" }, 0.0);\n'),
    VIG(), SM('f1-s', 'poi quello da', 1060, 0.0), BIG('f1-t', '60 €', 1150, '«sessanta» - 0.1', box='#fff', col=INK)],
    fx=[('swoosh', 'poi', 0.0, 0.35), ('pop', 'sessanta', -0.1, 0.3)])

S('r33', 'sembra', 'tu', [
    WORLD('r33', TAG('f2-b', 0, -150, 0, 440, '60 €') + obj('f2-ck', 190, 20, 160, flat(200, 200, CHECK.replace('width="64" height="64"', 'width="200" height="200"'))),
          [[0, C(0, -150, 0, d=620, ry=-16, rx=-4)], ['DUR', C(0, -150, 0, d=460, ry=10, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#f2-ck", { scale: 0, rotationZ: -40 }, { scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(3)" }, «giusto» - «sembra» - 0.1);\n'),
    VIG(), SM('f2-s', 'sembra', 1060, 0.0), BIG('f2-t', 'GIUSTO', 1150, '«giusto» - 0.1', box=GRN, col=INK)],
    fx=[('swipe', 'sembra', -0.1, 0.3), ('ding', 'giusto', -0.1, 0.4)], ground='w3g')

# ================================================================ CTA 44.20 - END
S('r34', 'tu', 'scrivi', [
    WORLD('r34', BOARD('g1-b', -150, -60, 0, 430, RIGHT) + TAG('g1-t', 270, -60, 200, 250, '?', size=120, rz=8),
          [[0, C(0, -120, 0, d=760, ry=20, rx=-4)], ['DUR', C(0, -120, 0, d=560, ry=-8, rx=-2), 'power2.out']]),
    J('    tl.fromTo("#g1-t", { y: -800 }, { y: 0, duration: 0.5, ease: "bounce.out" }, 0.1);\n'),
    VIG(), SM('g1-s', 'tu, quale prezzo fai vedere', 1060, 0.0), BIG('g1-t2', 'PER PRIMO?', 1150, '«primo3» - 0.3', box=YEL, col=INK)],
    fx=[('swoosh', 'tu', -0.05, 0.35), ('thud', 'tu', 0.5, 0.3), ('pop', 'primo3', -0.3, 0.3)])

S('r35', 'scrivi', 'mando', [
    WORLD('r35', ''.join(obj(f'g2-w{k}', x, y, z, IMG(n, 260), rz=r) for k, (n, x, y, z, r) in enumerate([('tag', -360, -520, -400, -12), ('anchor', 380, -380, -600, 10), ('wine', -330, 360, -800, 8), ('gavel', 380, 460, -500, -10)])),
          [[0, C(0, 0, 0, d=600, ry=-10, rx=0)], ['DUR', C(0, 0, 0, d=900, ry=10, rx=0), 'none']], fl=False),
    ('<div style="position:absolute;inset:0;background:rgba(0,0,0,0.35)"></div><div style="position:absolute;left:0;right:0;top:250px;text-align:center;font:italic 400 90px/1 ' + SER + ';color:#fff">scrivi nei commenti</div>', ''),
    BIG('g2-w', 'PREZZO', 370, '«prezzo» - 0.2', box=YEL, col=INK, size=170),
    (commentbar('g2', 'PREZZO', 760, dark=False).replace('border:4px solid #d2d2d7', 'border:4px solid #d2d2d7;background:#fff'), commentbar_js('g2', '«prezzo» - 0.2', 0.08)),
    (keyboard('g2', 1230, dark=False), '    tl.fromTo("#g2-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);\n' + keys_js('g2', 'PREZZO', '«prezzo» - 0.2', 0.08)
     + '    tl.fromTo("#g2-pub", { scale: 1 }, { scale: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, «prezzo» + 0.6);\n')],
    css=KBCSS, fx=[('swipe', 'scrivi', -0.15, 0.3), ('typing', 'prezzo', -0.2, 0.3), ('click', 'prezzo', 0.6, 0.4)])

S('r36', 'mando', 'END', [
    HOOK_WORLD('g3', [[0, C(0, -40, 0, d=300, ry=0, rx=-3)], ['DUR', C(0, -40, 0, d=820, ry=-18, rx=-6), 'power2.inOut']]),
    ('<div id="g3-ov" style="position:absolute;inset:0;background:rgba(0,0,0,0.45)"></div>', '    tl.to("#g3-ov", { opacity: 0, duration: 0.3 }, DUR - 0.8);\n'),
    (dmcard('g3', 420, "L'ordine giusto", 'per il tuo listino', dark=False, icon=YEL),
     '    tl.fromTo("#g3-dm", { y: -900, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: "back.out(1.4)" }, 0.0);\n'
     '    tl.fromTo("#g3-doc", { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.4)" }, 0.45);\n'
     '    tl.to("#g3-dm", { y: -1400, opacity: 0, duration: 0.3, ease: "power3.in" }, DUR - 0.8);\n'
     '    tl.to("#g3-bt, #g3-bs", { opacity: 0, duration: 0.25 }, DUR - 0.8);\n'),
    BIG('g3-bt', 'LISTINO', 1110, '«listino2» - 0.3', box=GRN, col=INK), SM('g3-bs', 'in ordine', 1260, '«listino2»')],
    fx=[('notif', 'mando', 0.0, 0.35), ('pop', 'mando', 0.45, 0.25), ('register', 'listino2', 0.2, 0.4)])

BED = 0.07; ROOT = '#08060d'
