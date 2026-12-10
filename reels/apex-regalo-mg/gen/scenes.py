# apex-regalo-mg: REGALO rebuilt as 3D motion graphics. Two hairdressers on the same street in December:
# Giulia gives 20% off, Sara sells a 50 EUR gift voucher (40 vouchers = 2.000 EUR, an example, labelled as such).
# Every scene is a small CSS-3D world with its own moving camera; titles in the v3 style (italic serif line + big Unbounded word in a coloured pill).
# A cut (or a hard camera whip) every 1-1.5 s, a micro-sound on every cut.
import sys
sys.path.insert(0, '.'); sys.path.insert(0, '../../apex-kit')
from kit import Reel
from ui import keyboard, keys_js, commentbar, commentbar_js, dmcard, KBCSS
from times import T
from three import *

THEME = '''
    @font-face { font-family: "Unbounded"; src: url("assets/fonts/unbounded-latin-900-normal.woff2") format("woff2"); font-weight: 900; }
    @font-face { font-family: "Unbounded"; src: url("assets/fonts/unbounded-latin-500-normal.woff2") format("woff2"); font-weight: 500; }
    @font-face { font-family: "Instrument Serif"; src: url("assets/fonts/instrument-serif-latin-400-italic.woff2") format("woff2"); font-weight: 400; font-style: italic; }
    .vig { position: absolute; inset: 0; pointer-events: none; background:
      linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 72%, rgba(0,0,0,0.7) 100%); }
    .sm { position: absolute; left: 40px; right: 40px; text-align: center; font: italic 400 84px/1.0 "Instrument Serif"; color: #fff; text-shadow: 0 4px 24px rgba(0,0,0,0.7); }
    .bg { position: absolute; left: 30px; right: 30px; text-align: center; font: 900 118px/1.02 "Unbounded"; letter-spacing: -0.02em; text-transform: uppercase; color: #fff; text-shadow: 0 8px 40px rgba(0,0,0,0.55); }
    .bg b { display: inline-block; padding: 6px 30px 14px; border-radius: 22px; font-weight: 900; }
    .chip { position: absolute; padding: 16px 30px; border-radius: 16px; background: #ffd60a; color: #111; font: 900 42px/1 "Unbounded"; letter-spacing: 0.02em; white-space: nowrap; box-shadow: 0 10px 30px rgba(0,0,0,0.35); }
    .glass { position: absolute; border-radius: 44px; background: rgba(255,255,255,0.94); box-shadow: 0 40px 120px -20px rgba(0,0,0,0.6); color: #111; }
''' + CSS3
R = Reel(T, THEME, grounds={'w3': (' dark w3', '#08060d'), 'w3g': (' dark w3g', '#050a08'), 'w3r': (' dark w3r', '#0a0405')},
         cycle=['N', 'W', 'N', 'Z', 'N', 'R', 'N', 'B', 'N', 'K'])

def L(t): return t if isinstance(t, str) else '%.2f' % t

# ---------------------------------------------------------------- titles (the v3 style the owner liked)
def SM(i, text, top, t=0.0):
    return (f'<div class="sm wsplit" id="{i}" style="top:{top}px">{text}</div>', f'    wordsIn(tl, "#{i}", {L(t)}, 0.06);\n')

def BIG(i, text, top, t=0.0, box=None, col='#fff', size=118, rot=0):
    inner = f'<b style="background:{box};color:{col};transform:rotate({rot}deg)">{text}</b>' if box else f'<span style="color:{col}">{text}</span>'
    return (f'<div class="bg" id="{i}" style="top:{top}px;font-size:{size}px;opacity:0">{inner}</div>',
            f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 1.7, rotation: -4 }}, {{ opacity: 1, scale: 1, rotation: 0, duration: 0.2, ease: "power4.in" }}, {L(t)});\n'
            f'    shake(tl, "#{i}", {L(t)} + 0.2, 10);\n')

def CHIP(i, text, x, y, t=0.0, bg=YEL, col=INK, rot=-4, size=42):
    return (f'<div class="chip" id="{i}" style="left:{x}px;top:{y}px;background:{bg};color:{col};transform:rotate({rot}deg);font-size:{size}px;opacity:0">{text}</div>',
            f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.3 }}, {{ opacity: 1, scale: 1, duration: 0.26, ease: "back.out(2.6)" }}, {L(t)});\n')

def VIG(): return '<div class="vig"></div>', ''

# ---------------------------------------------------------------- world + camera
def C(x=0, y=0, z=0, d=0, ry=0, rx=0, rz=0): return dict(x=x, y=y, z=z, d=d, ry=ry, rx=rx, rz=rz)
def WORLD(sid, inner, K, fl=True, pts=60, pcol='rgba(255,236,180,0.55)', seed=3):
    objs = inner + (floor() if fl else '') + (particles(pts, seed=seed, col=pcol) if pts else '')
    kj = '[' + ', '.join('[%s, {%s}%s]' % (L(k[0]), ', '.join(f'{a}: {b}' for a, b in k[1].items()), (', "%s"' % k[2]) if len(k) > 2 else '') for k in K) + ']'
    return (f'<div class="view" data-layout-allow-overlap><div class="world" id="{sid}-w">{objs}</div></div>', f'    camPath(tl, "#{sid}-w", {kj});\n')

def J(s): return ('', s)  # extra JS only

def S(sid, k0, k1, parts, fx=(), ground='w3', tin=None, tout=None, css=''):
    html = '\n'.join(p[0] for p in parts); js = ''.join(p[1] for p in parts)
    R.add(sid, k0, k1, html, js, css=css, fx=list(fx), ground=ground, cam=False, tin=tin, tout=tout)

GX, SX = -400, 400          # Giulia left, Sara right
LIGHTS = ''.join(f'<i style="position:absolute;left:{20 + k * 58}px;top:{170 + (8 if k % 2 else 0)}px;width:22px;height:22px;border-radius:50%;background:{["#ff595e", "#ffca3a", "#8ac926", "#1982c4"][k % 4]};box-shadow:0 0 18px {["#ff595e", "#ffca3a", "#8ac926", "#1982c4"][k % 4]}"></i>' for k in range(10))
EMPTY = window_chairs(['#7a6f80', '#7a6f80', '#7a6f80'])
def G_SHOP(inside=EMPTY, banner='', sign_id=None): return shop('GIULIA', RED, inside=inside, banner=banner, sign_id=sign_id)
def S_SHOP(inside=EMPTY, banner='', sign_id=None): return shop('SARA', GRN, inside=inside, banner=banner, sign_id=sign_id)
def TWO(p, g='', s='', gb='', sb=''):
    return obj(f'{p}-g', GX, 40, 0, G_SHOP(banner=gb, inside=g or EMPTY)) + obj(f'{p}-s', SX, 40, 0, S_SHOP(banner=sb, inside=s or EMPTY))

# ================================================================ HOOK 0 - 2.90
S('r01', 'start', 'stessa', [
    WORLD('r01', TWO('a1') + obj('a1-vs', 0, -60, 260, extrude('VS', 190, YEL, '#7a5c00', layers=12, step=4)),
          [[0, C(0, 60, 0, d=1000, ry=-24, rx=-9)], ['DUR', C(0, 60, 0, d=640, ry=-6, rx=-5), 'power2.out']]),
    J('    tl.fromTo("#a1-vs", { scale: 1.25, rotationY: -30 }, { scale: 1, rotationY: 0, duration: 0.5, ease: "expo.out" }, 0);\n'),
    VIG(),
    ('<div class="chip" id="a1-c" style="left:160px;top:1150px;background:#ffd60a;color:#111;font-size:58px;transform:rotate(-3deg);opacity:1">CHI INCASSA DI PIÙ?</div>',
     '    tl.fromTo("#a1-c", { scale: 1.15 }, { scale: 1, duration: 0.35, ease: "expo.out" }, 0);\n'),
    SM('a1-s', 'due parrucchiere', 1030, 0.0)],
    fx=[('whoosh-cinematic', 'start', 0.0, 0.5), ('impact-bass-1', 'start', 0.0, 0.5), ('snip', 'start', 0.35, 0.5)])

S('r02', 'stessa', 'stesso', [
    WORLD('r02', TWO('a2') + ''.join(obj(f'a2-l{k}', x, 40, 260, box(14, 760, 14, col='#3b3340') + f'<div class="fc" style="width:60px;height:60px;border-radius:50%;background:#ffe9a8;box-shadow:0 0 60px 20px rgba(255,220,140,0.6);transform:translate3d(-30px,-410px,0px)"></div>') for k, x in enumerate([-900, 0, 900])),
          [[0, C(-700, 40, 0, d=300, ry=38, rx=-2)], ['DUR', C(700, 40, 0, d=300, ry=-38, rx=-2), 'power1.inOut']], pts=40),
    VIG(), BIG('a2-t', 'STESSA VIA', 1170, 0.05, box='#fff', col=INK)],
    fx=[('swipe', 'stessa', -0.1, 0.3), ('pop', 'stessa', 0.05, 0.3)])

SNOW = obj('a3-sn', 0, 0, 0, particles(140, spread=(3400, 2600, 2400), centre=(0, -500, -300), seed=11, col='rgba(255,255,255,0.9)'))
S('r03', 'stesso', 'ma', [
    WORLD('r03', TWO('a3', gb=LIGHTS, sb=LIGHTS) + SNOW + obj('a3-cal', 0, -120, 420, calendar('DIC', '24', RED, w=360, h=400), ry=-12),
          [[0, C(0, 40, 0, d=900, ry=12, rx=-6)], ['DUR', C(0, 20, 0, d=620, ry=-10, rx=-3), 'power2.out']], pts=0),
    J('    tl.fromTo("#a3-sn", { y: -250 }, { y: 350, duration: DUR, ease: "none" }, 0);\n'
      '    tl.fromTo("#a3-cal", { y: -900, rotationX: 70 }, { y: 0, rotationX: 0, duration: 0.42, ease: "back.out(1.6)" }, «dicembre» - 0.35);\n'),
    VIG(), SM('a3-s', 'stesso', 1060, 0.0), BIG('a3-t', 'DICEMBRE', 1150, '«dicembre» - 0.2', box=RED)],
    fx=[('sparkle', 'stesso', 0.0, 0.35), ('hit', 'dicembre', -0.2, 0.35)])

S('r04', 'ma', 'duemila', [
    WORLD('r04', TWO('a4'), [[0, C(0, 60, 0, d=700, ry=0, rx=-5)], [0.35, C(SX, 50, 0, d=260, ry=-22, rx=-3), 'power4.inOut'], ['DUR', C(SX, 50, 0, d=180, ry=-16, rx=-2), 'sine.out']], pts=40),
    J('    tl.fromTo("#a4-s", { scale: 1 }, { scale: 1.04, duration: 0.12, yoyo: true, repeat: 1, ease: "power1.out", immediateRender: false }, «incassa»);\n'),
    VIG(), SM('a4-s0', 'ma una', 1060, 0.0), BIG('a4-t', 'INCASSA', 1150, '«incassa»', box=GRN, col=INK)],
    fx=[('whoosh', 'ma', 0.0, 0.35), ('cash', 'incassa', 0.0, 0.5)])

S('r05', 'duemila', 'senza', [
    WORLD('r05', obj('a5-gb', -250, 430, 0, bar(360, 240, 300, RED, '#9a1f2a', '#ff7b85', 'GIULIA')) + obj('a5-sb', 250, 430, 0, bar(360, 560, 300, GRN, '#1a8a3a', '#7dffa4', 'SARA'))
          + obj('a5-ct', 120, -260, 0, flat(820, 150, f'<div style="text-align:center;font:900 120px/150px {UB};color:{GRN};letter-spacing:-0.04em;white-space:nowrap">+<span id="a5-n">0</span> €</div>')),
          [[0, C(0, 60, 0, d=1050, ry=26, rx=-8)], ['DUR', C(0, 60, 0, d=760, ry=-14, rx=-6), 'power2.out']]),
    J('    tl.fromTo("#a5-gb", { scaleY: 0.02 }, { scaleY: 1, duration: 0.4, ease: "power3.out" }, 0.0);\n'
      '    tl.fromTo("#a5-sb", { scaleY: 0.02 }, { scaleY: 1, duration: 0.6, ease: "back.out(1.4)" }, 0.08);\n'
      '    count(tl, "#a5-n", 0, 2000, 0.08, 0.6);\n'),
    VIG(), BIG('a5-t', 'IN PIÙ', 1170, '«duemila» + 0.6', box=YEL, col=INK)],
    fx=[('counter', 'duemila', 0.0, 0.4), ('impact-bass-1', 'duemila', 0.6, 0.5)])

S('r06', 'senza', 'giulia', [
    WORLD('r06', obj('a6-p', 0, -80, 0, extrude('%', 520, RED, '#6e0f18', layers=14, step=6))
          + obj('a6-x1', 0, -80, 140, flat(720, 60, '', f'background:{YEL};border-radius:30px'), rz=45) + obj('a6-x2', 0, -80, 140, flat(720, 60, '', f'background:{YEL};border-radius:30px'), rz=-45),
          [[0, C(0, -80, 0, d=700, ry=-35, rx=-4)], ['DUR', C(0, -80, 0, d=420, ry=20, rx=-2), 'power2.inOut']]),
    J('    tl.fromTo("#a6-x1", { scaleX: 0 }, { scaleX: 1, duration: 0.16, ease: "power3.out" }, «sconti» - 0.1);\n'
      '    tl.fromTo("#a6-x2", { scaleX: 0 }, { scaleX: 1, duration: 0.16, ease: "power3.out" }, «sconti» + 0.04);\n'),
    VIG(), SM('a6-s', 'senza fare', 1060, 0.0), BIG('a6-t', 'SCONTI', 1150, '«sconti» - 0.1', box=RED)],
    fx=[('whoosh', 'senza', -0.05, 0.3), ('stamp', 'sconti', -0.1, 0.45), ('tear', 'sconti', 0.05, 0.3)])

# ================================================================ GIULIA: -20% 6.16 - 11.56
BAN = ('<div id="a7-ban" style="position:absolute;left:44px;top:322px;width:370px;height:400px;border-radius:14px;background:repeating-linear-gradient(135deg,#e63946 0 40px,#c92a37 40px 80px);'
       f'transform-origin:50% 0;text-align:center;font:900 150px/400px {UB};color:#fff;letter-spacing:-0.05em">-20%</div>')
S('r07', 'giulia', 'meno', [
    WORLD('r07', TWO('a7', gb=BAN), [[0, C(0, 60, 0, d=700, ry=0, rx=-5)], [0.3, C(GX, 50, 0, d=250, ry=22, rx=-3), 'power4.inOut'], ['DUR', C(GX, 50, 0, d=170, ry=12, rx=-2), 'sine.out']], pts=40),
    J('    tl.fromTo("#a7-ban", { scaleY: 0 }, { scaleY: 1, duration: 0.35, ease: "bounce.out" }, «classico» - 0.1);\n'),
    VIG(), SM('a7-s', 'giulia fa', 1060, 0.0), BIG('a7-t', 'IL CLASSICO', 1150, '«classico» - 0.1', box=YEL, col=INK)],
    fx=[('whoosh', 'giulia', 0.0, 0.35), ('flutter', 'classico', -0.1, 0.5), ('pop', 'classico', 0.2, 0.25)])

S('r08', 'meno', 'su', [
    WORLD('r08', obj('a8-p', 0, -60, 0, extrude('-20%', 330, RED, '#6e0f18', layers=16, step=6)),
          [[0, C(0, -60, 0, d=1400, ry=-40, rx=-6)], [0.35, C(0, -60, 0, d=420, ry=8, rx=-2), 'expo.out'], ['DUR', C(0, -60, 0, d=340, ry=14, rx=-2), 'none']]),
    J('    tl.fromTo("#a8-p", { rotationZ: -25 }, { rotationZ: 0, duration: 0.4, ease: "back.out(2.2)" }, 0);\n'),
    VIG(), CHIP('a8-c', 'SU TUTTO', 380, 1170, 0.3, bg='#fff', size=52)],
    fx=[('hit', 'meno', 0.0, 0.4), ('whoosh-short', 'meno', -0.05, 0.3)])

def TAG(p, extra=''):
    return obj(p, 0, -180, 0, hinge(face(6, 160, 'translate3d(-3px,-160px,0px)', 'background:#d8cfc2') + f'<div class="g3" style="transform:translate3d(0px,130px,0px)">{tag("COLORE", "50 €", extra=extra)}</div>', 0))
S('r09', 'su', 'incassa2', [
    WORLD('r09', TAG('a9-tg'), [[0, C(0, -40, 0, d=700, ry=30, rx=4)], ['DUR', C(0, -40, 0, d=380, ry=-12, rx=2), 'power2.inOut']]),
    J('    tl.fromTo("#a9-tg", { rotationZ: -40, rotationY: 60 }, { rotationZ: 0, rotationY: 0, duration: 1.1, ease: "elastic.out(1, 0.35)" }, 0);\n'),
    VIG(), SM('a9-s', 'su un colore da', 1060, 0.0), BIG('a9-t', '50 €', 1150, '«cinquanta» - 0.1', box=YEL, col=INK)],
    fx=[('swipe', 'su', -0.1, 0.3), ('tick', 'colore', 0.0, 0.3), ('pop', 'cinquanta', -0.1, 0.3)])

STRIKE = ('<i id="a10-x" style="position:absolute;left:116px;top:176px;width:420px;height:22px;border-radius:10px;background:#e63946;transform:rotate(-12deg);transform-origin:0 50%"></i>'
          f'<div id="a10-st" style="position:absolute;left:250px;top:150px;padding:10px 22px;border-radius:16px;background:#e63946;color:#fff;font:900 96px/1 {UB};transform:rotate(-8deg);opacity:0">40 €</div>')
S('r10', 'incassa2', 'sara', [
    WORLD('r10', TAG('a10-tg', STRIKE) + obj('a10-cn', 300, -60, 120, flat(150, 150, f'<div style="width:150px;height:150px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff3c4,#f2c94c 45%,#b8860b);box-shadow:inset 0 0 0 10px #b8860b;text-align:center;font:900 40px/150px {UB};color:#5a3c00">-10</div>')),
          [[0, C(0, -40, 0, d=380, ry=-12, rx=2)], ['DUR', C(0, -40, 0, d=460, ry=10, rx=0), 'power2.inOut']]),
    J('    tl.fromTo("#a10-x", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, 0.05);\n'
      '    tl.fromTo("#a10-st", { opacity: 0, scale: 2.2 }, { opacity: 1, scale: 1, duration: 0.2, ease: "power4.in" }, «quaranta» - 0.15);\n'
      '    tl.fromTo("#a10-cn", { y: 0, rotationY: 0, opacity: 1 }, { y: 1400, rotationY: 540, opacity: 1, duration: 0.8, ease: "power2.in" }, 0.15);\n'),
    VIG(), SM('a10-s', 'ne incassa', 1060, 0.0), BIG('a10-t', '40 €', 1150, '«quaranta» - 0.15', box=RED)],
    fx=[('tear', 'incassa2', 0.05, 0.35), ('glitch', 'quaranta', -0.15, 0.3), ('stamp', 'quaranta', -0.1, 0.3)])

# ================================================================ SARA: the voucher 11.56 - 17.20
BOARD = flat(560, 360, f'<div style="position:absolute;inset:0;border-radius:24px;background:#17121d;box-shadow:inset 0 0 0 8px {GRN}"></div>'
             f'<div style="position:absolute;left:40px;top:40px;font:500 34px/1 {UB};letter-spacing:0.14em;color:{GRN}">LISTINO</div>'
             f'<div style="position:absolute;left:40px;top:120px;font:900 48px/1.6 {UB};color:#fff">COLORE<br>PIEGA</div>'
             f'<div style="position:absolute;right:40px;top:120px;font:900 48px/1.6 {UB};color:{GRN};text-align:right">50 €<br>20 €</div>'
             f'<div id="a11-lk" style="position:absolute;right:22px;top:8px;width:104px;height:104px;border-radius:24px;background:{YEL};text-align:center;font:900 25px/104px {UB};color:#111;transform:rotate(10deg);opacity:0">PIENI</div>')
S('r11', 'sara', 'mette', [
    WORLD('r11', TWO('b1') + obj('b1-bd', SX, 130, 420, BOARD, ry=-10),
          [[0, C(0, 60, 0, d=700, ry=0, rx=-5)], [0.3, C(SX, 40, 200, d=300, ry=-24, rx=-3), 'power4.inOut'], ['DUR', C(SX, 40, 300, d=230, ry=-10, rx=-1), 'sine.out']], pts=40),
    J('    tl.fromTo("#b1-bd", { y: 600, rotationX: -60 }, { y: 0, rotationX: 0, duration: 0.4, ease: "back.out(1.5)" }, 0.25);\n'
      '    tl.fromTo("#a11-lk", { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.2, ease: "power4.in" }, «prezzi» - 0.1);\n'),
    VIG(), SM('b1-s', 'sara non tocca', 1060, 0.0), BIG('b1-t', 'I PREZZI', 1150, '«prezzi» - 0.15', box=GRN, col=INK)],
    fx=[('whoosh', 'sara', 0.0, 0.35), ('pop', 'sara', 0.3, 0.25), ('stamp', 'prezzi', -0.1, 0.35)])

ENV = envelope('b2-e', inner=voucher(500, 300))
S('r12', 'mette', 'dentro', [
    WORLD('r12', obj('b2-desk', 0, 430, 0, counter_desk()) + obj('b2-ev', 0, -80, 60, ENV, rx=-6),
          [[0, C(0, 0, 0, d=800, ry=-30, rx=-12)], ['DUR', C(0, -30, 0, d=480, ry=10, rx=-6), 'power2.inOut']]),
    J('    tl.fromTo("#b2-ev", { y: -1300, rotationZ: -25 }, { y: 0, rotationZ: 0, duration: 0.55, ease: "bounce.out" }, «busta» - 0.45);\n'),
    VIG(), SM('b2-s', 'sul bancone', 1060, 0.0), BIG('b2-t', 'UNA BUSTA', 1150, '«busta» - 0.1', box=YEL, col=INK)],
    fx=[('whoosh', 'mette', 0.0, 0.3), ('flutter', 'busta', -0.4, 0.5), ('thud', 'busta', 0.0, 0.5)])

S('r13', 'dentro', 'perche', [
    WORLD('r13', obj('b3-desk', 0, 430, 0, counter_desk()) + obj('b3-ev', 0, -80, 60, envelope('b3-e', inner=voucher(500, 300)), rx=-6)
          + obj('b3-sp', 0, -300, 100, particles(40, spread=(900, 600, 300), centre=(0, 0, 0), seed=5, col='rgba(255,214,10,0.95)')),
          [[0, C(0, -30, 0, d=480, ry=10, rx=-6)], ['DUR', C(0, -300, 0, d=230, ry=-8, rx=-2), 'power2.inOut']], pts=30),
    J('    tl.fromTo("#b3-e-flap", { rotationX: 0 }, { rotationX: -180, duration: 0.45, ease: "power2.inOut" }, 0.0);\n'
      '    tl.fromTo("#b3-e-card", { y: 0 }, { y: -330, duration: 0.5, ease: "back.out(1.6)" }, «buono» - 0.35);\n'
      '    tl.fromTo("#b3-sp", { scale: 0.3, opacity: 0 }, { scale: 1.2, opacity: 1, duration: 0.6, ease: "expo.out" }, «regalo» - 0.1);\n'),
    VIG(), BIG('b3-t', 'BUONO REGALO', 1110, '«buono» - 0.1', box=GOLD, col=INK, size=96), CHIP('b3-c', 'DA 50 €', 400, 1350, '«cinquanta2» - 0.1', bg=GRN, size=50)],
    fx=[('tear', 'dentro', 0.0, 0.4), ('sparkle', 'regalo', -0.1, 0.4), ('pop', 'cinquanta2', -0.1, 0.3)])

# ================================================================ DECEMBER: everybody needs a present 17.20 - 21.64
GIFTS = [(-520, -300, 150, RED, YEL), (-120, -500, 190, GRN, '#fff'), (300, -200, 170, YEL, RED), (560, -650, 140, '#5e60ce', YEL), (-380, -800, 130, '#ff8fab', '#fff'), (120, 100, 160, '#00b4d8', YEL), (-60, -1000, 150, GOLD, RED)]
S('r14', 'perche', 'quasi', [
    WORLD('r14', ''.join(obj(f'b4-g{k}', x, 430 - s / 2, z, gift(s, c, r), ry=k * 23) for k, (x, z, s, c, r) in enumerate(GIFTS)),
          [[0, C(0, 250, -300, d=400, ry=20, rx=-16)], ['DUR', C(0, 250, -300, d=600, ry=-18, rx=-10), 'power1.inOut']]),
    J(''.join(f'    tl.fromTo("#b4-g{k}", {{ y: -1700, rotationY: -200 }}, {{ y: 0, rotationY: 0, duration: 0.5, ease: "bounce.out" }}, {0.1 + k * 0.22:.2f});\n' for k in range(len(GIFTS)))),
    VIG(), SM('b4-s', 'a dicembre tutti cercano', 1060, 0.0), BIG('b4-t', 'UN REGALO', 1150, '«regalo2» - 0.1', box=RED)],
    fx=[('whoosh', 'perche', 0.0, 0.3)] + [('pop', 'perche', 0.45 + k * 0.22, 0.22) for k in range(0, 7, 2)] + [('hit', 'regalo2', -0.1, 0.3)])

QM = [(-330, -260, 80, YEL, -18), (320, -330, 0, RED, 16), (-260, 120, 160, GRN, 10), (300, 80, 120, '#5ec8ff', -12), (0, -520, -60, '#ff8fab', 4)]
S('r15', 'quasi', 'sara2', [
    WORLD('r15', obj('b5-p', 0, 90, 0, person('#8d7fa1', 300)) + ''.join(obj(f'b5-q{k}', x, y, z, extrude('?', 230, c, '#222', layers=10, step=5), rz=r) for k, (x, y, z, c, r) in enumerate(QM)),
          [[0, C(0, -130, 0, d=650, ry=-20, rx=-4)], ['DUR', C(0, -130, 0, d=480, ry=20, rx=-2), 'sine.inOut']], fl=False),
    J(''.join(f'    tl.fromTo("#b5-q{k}", {{ scale: 0, rotationY: -180 }}, {{ scale: 1, rotationY: 0, duration: 0.34, ease: "back.out(2.6)" }}, {0.05 + k * 0.26:.2f});\n'
              f'    tl.to("#b5-q{k}", {{ y: -40, duration: 0.5, yoyo: true, repeat: 2, ease: "sine.inOut" }}, {0.4 + k * 0.26:.2f});\n' for k in range(len(QM)))),
    VIG(), SM('b5-s', 'quasi nessuno sa', 1060, 0.0), BIG('b5-t', 'COSA PRENDERE', 1150, '«prendere» - 0.15', box=YEL, col=INK, size=96)],
    fx=[('pop', 'quasi', 0.05 + k * 0.26, 0.25) for k in range(5)] + [('ding', 'prendere', -0.1, 0.35)])

# ================================================================ 40 vouchers = 2.000 EUR 21.64 - 27.18
GRID = ''.join(f'<i class="ev" style="position:absolute;left:{(k % 5) * 176}px;top:{(k // 5) * 116}px;width:156px;height:100px;border-radius:12px;background:linear-gradient(135deg,#fff6dc,{GOLD} 55%,#b8862f);'
               f'box-shadow:inset 0 0 0 4px rgba(0,0,0,0.08)"><b style="position:absolute;left:96px;top:0;bottom:0;width:16px;background:{RED}"></b></i>' for k in range(40))
S('r16', 'sara2', 'per', [
    WORLD('r16', obj('b6-gr', 0, -140, 0, flat(870, 920, GRID), ry=-16, rx=6),
          [[0, C(0, -140, 0, d=1100, ry=14, rx=-2)], ['DUR', C(0, -140, 0, d=800, ry=-6, rx=0), 'power2.out']]),
    J('    tl.fromTo("#r16-w .ev", { opacity: 0, scale: 0.2, rotation: -30 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.18, ease: "back.out(2)", stagger: 0.022 }, 0.05);\n'
      '    count(tl, "#b6-n", 0, 40, 0.05, 0.9);\n'),
    VIG(), ('<div class="bg" id="b6-t" style="top:1150px"><b style="background:#30d158;color:#111"><span id="b6-n">0</span> BUONI</b></div>', '    pop(tl, "#b6-t", 0.05);\n'),
    SM('b6-s', 'sara ne vende', 1060, 0.0)],
    fx=[('cards', 'sara2', 0.05, 0.4), ('counter', 'sara2', 0.1, 0.3), ('pop', 'quaranta2', -0.05, 0.3)])

MATH = flat(820, 560, f'<div style="position:absolute;inset:0;border-radius:44px;background:rgba(255,255,255,0.96);box-shadow:0 40px 120px rgba(0,0,0,0.5)"></div>'
            f'<div style="position:absolute;left:0;right:0;top:70px;text-align:center;font:900 110px/1 {UB};color:#1b1420;letter-spacing:-0.04em">40 × 50 €</div>'
            f'<i style="position:absolute;left:80px;right:80px;top:230px;height:10px;border-radius:5px;background:#1b1420"></i>'
            f'<div style="position:absolute;left:0;right:0;top:290px;text-align:center;font:900 170px/1 {UB};color:{GRN};letter-spacing:-0.05em"><span id="b7-n">0</span> €</div>')
S('r17', 'per', 'incassati', [
    WORLD('r17', obj('b7-m', 0, -180, 0, MATH, ry=-14, rx=4) + obj('b7-c', -420, 330, -100, coin_stack(10)) + obj('b7-c2', 440, 330, -200, coin_stack(14)),
          [[0, C(0, -80, 0, d=900, ry=24, rx=-4)], ['DUR', C(0, -100, 0, d=600, ry=-8, rx=-2), 'power2.out']]),
    J('    tl.fromTo("#b7-m", { rotationY: -100, scale: 0.6 }, { rotationY: 0, scale: 1, duration: 0.45, ease: "back.out(1.5)" }, 0.0);\n'
      '    count(tl, "#b7-n", 0, 2000, «duemila2» - 0.2, 0.45);\n'),
    VIG(), CHIP('b7-e', 'ESEMPIO', 400, 1180, 0.2, bg='#fff', size=46)],
    fx=[('whoosh', 'per', -0.05, 0.3), ('counter', 'duemila2', -0.2, 0.3), ('register', 'duemila2', 0.3, 0.45)])

S('r18', 'incassati', 'prima', [
    WORLD('r18', obj('b8-c', 0, 430, 0, coin_stack(30, r=150, gap=16)) + obj('b8-c2', -380, 430, -260, coin_stack(14, r=110)) + obj('b8-c3', 400, 430, -320, coin_stack(18, r=110)),
          [[0, C(0, 230, 0, d=900, ry=-30, rx=-16)], ['DUR', C(0, 200, 0, d=620, ry=40, rx=-10), 'power1.inOut']]),
    J('    tl.fromTo("#b8-c", { scaleY: 0.02 }, { scaleY: 1, duration: 0.6, ease: "back.out(1.2)" }, 0.0);\n'
      '    tl.fromTo("#b8-c2", { scaleY: 0.02 }, { scaleY: 1, duration: 0.5, ease: "power3.out" }, 0.15);\n'
      '    tl.fromTo("#b8-c3", { scaleY: 0.02 }, { scaleY: 1, duration: 0.5, ease: "power3.out" }, 0.25);\n'),
    VIG(), SM('b8-s', 'incassati', 1060, 0.0), BIG('b8-t', 'ADESSO', 1150, '«adesso» - 0.1', box=GRN, col=INK)],
    fx=[('cash', 'incassati', 0.0, 0.45), ('clink', 'adesso', -0.1, 0.35)])

def CAL(p, month, day, col, h=460):
    return obj(p, 0, -440, 0, hinge(calendar(month, day, col), h))
S('r19', 'prima', 'chi', [
    WORLD('r19', obj('b9-back', 0, -210, -30, calendar('GEN', '2', '#3a86ff')) + CAL('b9-dic', 'DIC', '31', RED),
          [[0, C(0, -210, 0, d=420, ry=-18, rx=-6)], ['DUR', C(0, -210, 0, d=260, ry=12, rx=-2), 'power2.inOut']]),
    J('    tl.fromTo("#b9-dic", { rotationX: 0 }, { rotationX: -160, duration: 0.45, ease: "power3.in" }, «gennaio» - 0.35);\n'),
    VIG(), SM('b9-s', 'prima di', 1060, 0.0), BIG('b9-t', 'GENNAIO', 1150, '«gennaio» - 0.05', box='#3a86ff')],
    fx=[('whoosh-short', 'prima', -0.05, 0.3), ('flutter', 'gennaio', -0.35, 0.45), ('hit', 'gennaio', -0.05, 0.3)])

# ================================================================ a new client, brought by a friend 27.18 - 33.10
MINI = obj('c1-v', -250, -120, 80, voucher(300, 180, '50 €', 'BUONO'))
BADGE = obj('c1-b', 300, -230, 80, flat(300, 110, f'<div style="width:300px;height:110px;border-radius:55px;background:{GRN};text-align:center;font:900 54px/110px {UB};color:#111">NUOVA</div>'))
S('r20', 'chi', 'non', [
    WORLD('r20', obj('c1-a', -300, 70, 0, person(GOLD, 340)) + obj('c1-c', 300, 70, 0, person('#b8a9c9', 340)) + MINI + BADGE,
          [[0, C(0, -60, 0, d=700, ry=22, rx=-4)], ['DUR', C(120, -60, 0, d=480, ry=-16, rx=-2), 'power1.inOut']], fl=False),
    J('    tl.fromTo("#c1-v", { x: 0, rotationY: 0 }, { x: 520, rotationY: 360, duration: 0.7, ease: "power2.inOut" }, «riceve» - 0.1);\n'
      '    tl.fromTo("#c1-b", { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(2.6)" }, «nuova» - 0.1);\n'),
    VIG(), SM('c1-s', 'chi riceve il buono', 1060, 0.0), BIG('c1-t', 'CLIENTE NUOVA', 1150, '«cliente» - 0.1', box=GRN, col=INK, size=96)],
    fx=[('swoosh', 'riceve', -0.1, 0.4), ('ding', 'nuova', -0.1, 0.35)])

MEGA = ('<svg viewBox="0 0 200 140" width="220" height="154"><path d="M20 50 L90 50 L170 10 L170 130 L90 90 L20 90 Z" fill="#fff"/><rect x="40" y="90" width="30" height="40" rx="8" fill="#fff"/></svg>')
BILL = flat(760, 440, f'<div style="position:absolute;inset:0;border-radius:30px;background:linear-gradient(135deg,#5e60ce,#3a0ca3)"></div>'
            f'<div style="position:absolute;left:50px;top:60px">{MEGA}</div><div style="position:absolute;left:300px;top:110px;font:900 64px/1.1 {UB};color:#fff">ADS<br>PROMO</div>'
            f'<div style="position:absolute;left:0;right:0;bottom:40px;text-align:center;font:500 34px/1 {UB};letter-spacing:0.2em;color:rgba(255,255,255,0.8)">PUBBLICITÀ</div>')
S('r21', 'non', 'lha', [
    WORLD('r21', obj('c2-b', 0, -160, 0, BILL, ry=12) + obj('c2-x1', 0, -160, 90, flat(820, 70, '', f'background:{RED};border-radius:35px'), rz=30) + obj('c2-x2', 0, -160, 90, flat(820, 70, '', f'background:{RED};border-radius:35px'), rz=-30),
          [[0, C(0, -160, 0, d=650, ry=-24, rx=-4)], ['DUR', C(0, -160, 0, d=420, ry=8, rx=-2), 'power2.inOut']]),
    J('    tl.fromTo("#c2-x1", { scaleX: 0 }, { scaleX: 1, duration: 0.15, ease: "power3.out" }, «pubblicita» - 0.2);\n'
      '    tl.fromTo("#c2-x2", { scaleX: 0 }, { scaleX: 1, duration: 0.15, ease: "power3.out" }, «pubblicita» - 0.05);\n'),
    VIG(), SM('c2-s', "non l'ha portata la", 1060, 0.0), BIG('c2-t', 'PUBBLICITÀ', 1150, '«pubblicita» - 0.2', box='#fff', col=INK, size=104)],
    fx=[('glitch', 'non', 0.0, 0.3), ('stamp', 'pubblicita', -0.2, 0.4)])

S('r22', 'lha', 'se', [
    WORLD('r22', obj('c3-a', -280, 70, 0, person(GOLD, 330)) + obj('c3-c', 280, 70, 0, person(GRN, 330))
          + obj('c3-h', 0, -300, 100, layers(lambda k: heart_svg('#ff4d6d' if k == 0 else '#8c1c30', 240), n=10, step=5)),
          [[0, C(0, -90, 0, d=650, ry=-20, rx=-4)], ['DUR', C(0, -90, 0, d=480, ry=18, rx=-2), 'sine.inOut']], fl=False),
    J('    tl.fromTo("#c3-h", { scale: 0, rotationY: -180 }, { scale: 1, rotationY: 0, duration: 0.45, ease: "back.out(2.2)" }, «amica» - 0.35);\n'
      '    tl.to("#c3-h", { scale: 1.12, duration: 0.14, yoyo: true, repeat: 3, ease: "power1.inOut" }, «amica» + 0.15);\n'),
    VIG(), SM('c3-s', "l'ha portata", 1060, 0.0), BIG('c3-t', "UN'AMICA", 1150, '«amica» - 0.15', box=YEL, col=INK)],
    fx=[('sparkle', 'amica', -0.3, 0.35), ('pop', 'amica', -0.15, 0.3)])

# ================================================================ 50 vs 70: the client pays the difference 33.10 - 39.03
S('r23', 'se', 'piega', [
    WORLD('r23', obj('c4-v', 0, -220, 0, voucher(620, 380)),
          [[0, C(0, -220, 0, d=600, ry=-30, rx=-4)], ['DUR', C(0, -220, 0, d=330, ry=10, rx=-2), 'power2.out']]),
    J('    tl.fromTo("#c4-v", { rotationY: -200 }, { rotationY: 0, duration: 0.6, ease: "back.out(1.4)" }, 0.0);\n'),
    VIG(), SM('c4-s', 'se il buono', 1060, 0.0), BIG('c4-t', 'VALE 50 €', 1150, '«vale» - 0.1', box=YEL, col=INK)],
    fx=[('whoosh', 'se', -0.05, 0.3), ('pop', 'vale', -0.1, 0.3)])

RECEIPT = flat(460, 720, f'<div style="position:absolute;inset:0;background:#fbf8f2;clip-path:polygon(0 0,100% 0,100% 97%,92% 100%,84% 97%,76% 100%,68% 97%,60% 100%,52% 97%,44% 100%,36% 97%,28% 100%,20% 97%,12% 100%,4% 97%,0 100%)"></div>'
               f'<div style="position:absolute;left:40px;right:40px;top:50px;text-align:center;font:500 30px/1 {UB};letter-spacing:0.2em;color:#555">SCONTRINO</div>'
               + ''.join(f'<i style="position:absolute;left:40px;width:{w}px;top:{120 + k * 50}px;height:16px;border-radius:8px;background:#ddd"></i>' for k, w in enumerate([300, 220, 340, 260]))
               + f'<div style="position:absolute;left:40px;top:330px;font:900 52px/1.4 {UB};color:#1b1420">PIEGA<br>+ COLORE</div>'
               f'<i style="position:absolute;left:40px;right:40px;top:500px;height:6px;background:#1b1420"></i>'
               f'<div style="position:absolute;left:40px;right:40px;top:540px;font:900 96px/1 {UB};color:#1b1420;text-align:right">70 €</div>')
S('r24', 'piega', 'differenza', [
    WORLD('r24', obj('c5-r', 0, -560, 0, hinge(RECEIPT, 720), ry=-12),
          [[0, C(0, -200, 0, d=520, ry=20, rx=6)], ['DUR', C(0, -200, 0, d=330, ry=-6, rx=2), 'power2.inOut']]),
    J('    tl.fromTo("#c5-r", { scaleY: 0.02 }, { scaleY: 1, duration: 0.9, ease: "steps(9)" }, 0.0);\n'),
    VIG(), SM('c5-s', 'piega e colore', 1060, 0.0), BIG('c5-t', '70 €', 1150, '«settanta» - 0.1', box=YEL, col=INK)],
    fx=[('scan', 'piega', 0.0, 0.4), ('typing', 'piega', 0.1, 0.3), ('ding', 'settanta', -0.1, 0.35)])

COIN20 = lambda: flat(180, 180, f'<div style="width:180px;height:180px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff3c4,#f2c94c 45%,#b8860b);box-shadow:inset 0 0 0 10px #b8860b;text-align:center;font:900 50px/180px {UB};color:#5a3c00">+20</div>')
S('r25', 'differenza', 'volentieri', [
    WORLD('r25', obj('c6-p', -320, 80, 0, person('#b8a9c9', 320)) + obj('c6-d', 300, 430, -60, counter_desk(500, 280, 260)) + ''.join(obj(f'c6-c{k}', -260, -100, 40, COIN20()) for k in range(3)),
          [[0, C(0, -40, 0, d=650, ry=18, rx=-6)], ['DUR', C(0, -40, 0, d=480, ry=-14, rx=-4), 'sine.inOut']], fl=True),
    J(''.join(f'    tl.fromTo("#c6-c{k}", {{ x: 0, y: 0, rotationY: 0, opacity: 1 }}, {{ keyframes: [{{ x: 280, y: -320, duration: 0.3, ease: "power2.out" }}, {{ x: 560, y: 60, duration: 0.3, ease: "power2.in" }}], rotationY: 720 }}, {0.1 + k * 0.35:.2f});\n' for k in range(3))),
    VIG(), BIG('c6-t', '+20 €', 1150, 0.05, box=GRN, col=INK), SM('c6-s', 'la differenza la paga lei', 1060, '«paga» - 0.3')],
    fx=[('clink', 'differenza', 0.4, 0.3), ('clink', 'differenza', 0.75, 0.3), ('cash', 'differenza', 1.1, 0.4)])

SMILE = ('<svg viewBox="0 0 200 200" width="420" height="420"><circle cx="100" cy="100" r="96" fill="#ffd60a"/><circle cx="68" cy="80" r="12" fill="#1b1420"/><circle cx="132" cy="80" r="12" fill="#1b1420"/>'
         '<path d="M52 118 C70 160 130 160 148 118" fill="none" stroke="#1b1420" stroke-width="12" stroke-linecap="round"/></svg>')
S('r26', 'volentieri', 'risultato', [
    WORLD('r26', obj('c7-h', 0, -200, 0, layers(lambda k: SMILE if k == 0 else SMILE.replace('#ffd60a', '#b38f00').replace('#1b1420', '#b38f00'), n=10, step=5)),
          [[0, C(0, -200, 0, d=700, ry=-30, rx=-4)], ['DUR', C(0, -200, 0, d=420, ry=20, rx=-2), 'power2.out']], fl=False),
    J('    tl.fromTo("#c7-h", { scale: 0, rotationZ: -40 }, { scale: 1, rotationZ: 0, duration: 0.4, ease: "back.out(2.4)" }, 0.0);\n'),
    VIG(), BIG('c7-t', 'VOLENTIERI', 1150, 0.1, box=YEL, col=INK, rot=-3)],
    fx=[('pop', 'volentieri', 0.0, 0.3), ('sparkle', 'volentieri', 0.1, 0.35)])

# ================================================================ RESULT in January 39.03 - 42.60
S('r27', 'risultato', 'gennaio2', [
    WORLD('r27', TWO('d0') + obj('d0-q', 0, -560, 120, extrude('?', 200, YEL, '#7a5c00', layers=10, step=5)),
          [[0, C(0, -40, 0, d=1100, ry=30, rx=-10)], ['DUR', C(0, -40, 0, d=750, ry=0, rx=-5), 'power3.out']]),
    J('    tl.fromTo("#d0-q", { rotationY: 0 }, { rotationY: 360, duration: DUR, ease: "power1.inOut" }, 0);\n'),
    VIG(), BIG('d0-t', 'RISULTATO', 1150, 0.05, box='#fff', col=INK)],
    fx=[('riser', 'risultato', 0.0, 0.3), ('whoosh-cinematic', 'risultato', 0.0, 0.3)])

WEB = '<svg viewBox="0 0 100 100" width="160" height="160" style="position:absolute;right:0;top:0"><g fill="none" stroke="#fff" stroke-width="1.6" opacity="0.8"><path d="M100 0 L20 80 M100 0 L50 90 M100 0 L80 98 M100 0 L4 50"/><path d="M78 6 Q80 20 94 22 M58 12 Q62 36 88 40 M38 20 Q44 54 82 60"/></g></svg>'
ZZZ = ''.join(obj(f'd1-z{k}', GX - 250 - k * 70, -180 - k * 110, 220, extrude('z', 90 + k * 30, '#fff', '#555', layers=6, step=4, font=UB)) for k in range(3))
S('r28', 'gennaio2', 'sara3', [
    WORLD('r28', obj('d1-g', GX, 40, 0, G_SHOP(inside=EMPTY + WEB)) + obj('d1-ck', GX + 400, -200, 160, clock(130)) + ZZZ,
          [[0, C(GX, 20, 0, d=700, ry=24, rx=-6)], ['DUR', C(GX, 20, 0, d=500, ry=8, rx=-3), 'power2.inOut']], pcol='rgba(200,200,220,0.35)'),
    J('    tl.fromTo("#d1-ck .mh", { rotation: 0 }, { rotation: 1440, duration: DUR, ease: "none" }, 0);\n'
      '    tl.fromTo("#d1-ck .hh", { rotation: 0 }, { rotation: 120, duration: DUR, ease: "none" }, 0);\n'
      + ''.join(f'    tl.fromTo("#d1-z{k}", {{ opacity: 0, y: 80 }}, {{ opacity: 1, y: -60, duration: 0.6, ease: "sine.out" }}, {0.2 + k * 0.3:.2f});\n' for k in range(3))),
    VIG(), SM('d1-s', 'a gennaio giulia', 1060, 0.0), BIG('d1-t', 'ASPETTA', 1150, '«aspetta» - 0.1', box=RED)],
    ground='w3r', fx=[('tick', 'gennaio2', 0.1, 0.4), ('tick', 'gennaio2', 0.5, 0.4), ('tick', 'gennaio2', 0.9, 0.4), ('tick', 'gennaio2', 1.3, 0.4), ('thud', 'aspetta', -0.1, 0.4)])

BUSY = window_chairs(['#2b8a4a', '#2b8a4a', '#2b8a4a'], heads=[(0, '#3b2a20'), (1, '#6b4a30'), (2, '#2a2a2a')])
S('r29', 'sara3', 'vuoi', [
    WORLD('r29', obj('d2-s', SX, 40, 0, S_SHOP(inside=BUSY)) + obj('d2-cal', SX - 380, 60, 300, calendar('GEN', '', GRN, fill=GRN), ry=18),
          [[0, C(SX - 160, 40, 100, d=700, ry=-24, rx=-4)], ['DUR', C(SX - 160, 40, 100, d=520, ry=-8, rx=-2), 'power2.out']], pcol='rgba(48,209,88,0.5)'),
    J('    tl.fromTo("#r29-w .slot", { scale: 0 }, { scale: 1, duration: 0.12, ease: "back.out(3)", stagger: 0.025 }, 0.05);\n'),
    VIG(), CHIP('d2-c', 'TUTTO PIENO', 380, 170, 0.45, bg=GRN, size=52, rot=6), BIG('d2-t', 'LAVORA', 1150, '«lavora» - 0.1', box=GRN, col=INK)],
    ground='w3g', fx=[('snip', 'sara3', 0.0, 0.5), ('dryer', 'sara3', 0.1, 0.25), ('stamp', 'sara3', 0.45, 0.35)])

# ================================================================ 3 moves 42.60 - 53.16
S('r30', 'vuoi', 'tre', [
    WORLD('r30', TWO('d3'), [[0, C(SX, 110, 0, d=330, ry=40, rx=-4)], ['DUR', C(SX, 110, 0, d=280, ry=-30, rx=-3), 'power2.inOut']], pts=40),
    J('    tl.fromTo("#d3-s", { scale: 1 }, { scale: 1.05, duration: 0.14, yoyo: true, repeat: 1, ease: "power1.out", immediateRender: false }, «sara4»);\n'),
    VIG(), SM('d3-sm', 'vuoi fare come', 1060, 0.0), BIG('d3-t', 'SARA?', 1150, '«sara4» - 0.1', box=GRN, col=INK)],
    fx=[('whoosh', 'vuoi', 0.0, 0.3), ('pop', 'sara4', -0.1, 0.3)])

S('r31', 'tre', 'uno', [
    WORLD('r31', ''.join(obj(f'd4-n{k}', (k - 1) * 330, -200, 0, extrude(str(k + 1), 380, [GRN, YEL, RED][k], '#222', layers=12, step=6)) for k in range(3)),
          [[0, C(0, -200, 0, d=700, ry=-30, rx=-4)], ['DUR', C(0, -200, 0, d=560, ry=10, rx=-2), 'power2.out']]),
    J(''.join(f'    tl.fromTo("#d4-n{k}", {{ y: -900, rotationX: 90 }}, {{ y: 0, rotationX: 0, duration: 0.28, ease: "back.out(1.8)" }}, {k * 0.12:.2f});\n' for k in range(3))),
    VIG(), BIG('d4-t', 'MOSSE', 1150, '«mosse» - 0.1', box=YEL, col=INK)],
    fx=[('pop', 'tre', k * 0.12, 0.25) for k in range(3)])

S('r32', 'uno', 'foglietto', [
    WORLD('r32', obj('d5-v', 0, -240, 0, voucher(640, 390)) + obj('d5-sp', 0, -240, 120, particles(40, spread=(1000, 700, 300), centre=(0, 0, 0), seed=9, col='rgba(255,214,10,0.95)')),
          [[0, C(0, -240, 0, d=560, ry=24, rx=-4)], ['DUR', C(0, -240, 0, d=360, ry=-10, rx=-2), 'power2.inOut']]),
    J('    tl.fromTo("#d5-v", { rotationY: 180, rotationX: 20 }, { rotationY: 0, rotationX: 0, duration: 0.6, ease: "back.out(1.4)" }, 0.0);\n'
      '    tl.fromTo("#d5-sp", { scale: 0.4, opacity: 0 }, { scale: 1.1, opacity: 1, duration: 0.6, ease: "expo.out" }, «bello» - 0.2);\n'),
    VIG(), CHIP('d5-c', '1', 470, 200, 0.0, bg=GRN, size=80, rot=0), SM('d5-s', 'un buono', 1060, 0.1), BIG('d5-t', 'BELLO', 1150, '«bello» - 0.1', box=GRN, col=INK)],
    fx=[('whoosh', 'uno', 0.0, 0.3), ('sparkle', 'bello', -0.15, 0.4)])

PAPER = flat(420, 300, '<div style="position:absolute;inset:0;background:#d9d6cf;clip-path:polygon(4% 8%,30% 0,58% 6%,96% 2%,100% 40%,94% 70%,98% 96%,60% 92%,30% 100%,2% 94%,6% 60%,0 30%)"></div>'
              + ''.join(f'<i style="position:absolute;left:60px;width:{w}px;top:{80 + k * 50}px;height:12px;border-radius:6px;background:#aaa"></i>' for k, w in enumerate([240, 180, 260])))
S('r33', 'foglietto', 'due', [
    WORLD('r33', obj('d6-p', 0, -220, 0, PAPER, rz=-8) + obj('d6-x1', 0, -220, 60, flat(560, 56, '', f'background:{RED};border-radius:28px'), rz=35) + obj('d6-x2', 0, -220, 60, flat(560, 56, '', f'background:{RED};border-radius:28px'), rz=-35),
          [[0, C(0, -220, 0, d=380, ry=-20, rx=4)], ['DUR', C(0, -220, 0, d=280, ry=10, rx=0), 'power2.out']]),
    J('    tl.fromTo("#d6-p", { rotationZ: 30, scale: 0.6 }, { rotationZ: 0, scale: 1, duration: 0.25, ease: "back.out(2)" }, 0.0);\n'
      '    tl.fromTo("#d6-x1", { scaleX: 0 }, { scaleX: 1, duration: 0.12, ease: "power3.out" }, 0.2);\n'
      '    tl.fromTo("#d6-x2", { scaleX: 0 }, { scaleX: 1, duration: 0.12, ease: "power3.out" }, 0.3);\n'),
    VIG(), SM('d6-s', 'non un', 1060, 0.0), BIG('d6-t', 'FOGLIETTO', 1150, 0.2, box=RED, size=108)],
    fx=[('tear', 'foglietto', 0.0, 0.4), ('stamp', 'foglietto', 0.2, 0.35)])

ENVS = ''.join(obj(f'd7-e{k}', -260 + k * 260, 60, 40, envelope(f'd7-ee{k}', w=240, h=160), rx=-8, ry=(k - 1) * -10) for k in range(3))
S('r34', 'due', 'vuoi2', [
    WORLD('r34', obj('d7-desk', 0, 430, 0, counter_desk()) + ENVS,
          [[0, C(0, 80, 0, d=650, ry=-26, rx=-14)], ['DUR', C(0, 80, 0, d=420, ry=10, rx=-8), 'power2.inOut']]),
    J(''.join(f'    tl.fromTo("#d7-e{k}", {{ y: -900 }}, {{ y: 0, duration: 0.35, ease: "bounce.out" }}, {0.05 + k * 0.12:.2f});\n' for k in range(3))),
    VIG(), CHIP('d7-c', '2', 470, 200, 0.0, bg=YEL, size=80, rot=0), SM('d7-s', 'alla cassa', 1060, 0.0), BIG('d7-t', 'CHIEDI', 1150, '«chiedi» - 0.1', box=YEL, col=INK)],
    fx=[('whoosh', 'due', 0.0, 0.3), ('register', 'cassa', -0.1, 0.4), ('pop', 'chiedi', -0.1, 0.3)])

BUBBLE = flat(860, 420, f'<div style="position:absolute;inset:0;border-radius:60px;background:#fff;box-shadow:0 40px 100px rgba(0,0,0,0.5)"></div>'
              f'<i style="position:absolute;left:120px;bottom:-50px;width:0;height:0;border-left:40px solid transparent;border-right:40px solid transparent;border-top:60px solid #fff"></i>'
              f'<div class="wsplit" id="d8-q" style="position:absolute;left:60px;right:60px;top:70px;font:900 84px/1.12 {UB};color:#1b1420;letter-spacing:-0.03em">Vuoi farne uno per Natale?</div>', style='overflow:visible')
S('r35', 'vuoi2', 'tre2', [
    WORLD('r35', obj('d8-desk', 0, 430, 0, counter_desk()) + obj('d8-ev', 0, 60, 40, envelope('d8-e', w=300, h=200), rx=-8) + obj('d8-b', 0, -380, 120, BUBBLE),
          [[0, C(0, -220, 0, d=750, ry=-14, rx=-6)], ['DUR', C(0, -260, 0, d=520, ry=8, rx=-2), 'power2.inOut']]),
    J('    tl.fromTo("#d8-b", { scale: 0, rotationZ: -12 }, { scale: 1, rotationZ: -2, duration: 0.35, ease: "back.out(2.2)" }, 0.0);\n'
      '    wordsIn(tl, "#d8-q", 0.1, 0.13);\n'),
    VIG(), BIG('d8-t', 'PER NATALE?', 1150, '«natale» - 0.1', box=RED, size=108)],
    fx=[('pop', 'vuoi2', 0.0, 0.3), ('ding', 'natale', -0.1, 0.35)])

STORY = (f'<div style="position:absolute;inset:0;background:linear-gradient(160deg,#3a0f1a,#120a1e)"></div>'
         + ''.join(f'<i style="position:absolute;left:{18 + k * 156}px;top:34px;width:144px;height:6px;border-radius:3px;background:{"#fff" if k == 0 else "rgba(255,255,255,0.45)"}"></i>' for k in range(3))
         + f'<div style="position:absolute;left:20px;top:56px;width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#feda75,#fa7e1e,#d62976,#962fbf);border:4px solid #fff"></div>'
         f'<div style="position:absolute;left:90px;top:72px;font:700 28px/1 {SF};color:#fff">il_tuo_salone</div>'
         f'<div style="position:absolute;left:50px;top:420px;width:400px;height:250px;border-radius:22px;background:linear-gradient(135deg,#fff6dc,{GOLD} 50%,#b8862f);transform:rotate(-6deg)">'
         f'<i style="position:absolute;left:250px;top:0;bottom:0;width:30px;background:{RED}"></i><div style="position:absolute;left:26px;top:40px;font:900 70px/1 {UB};color:#2a1a05">50 €</div></div>'
         f'<div id="d9-stk" style="position:absolute;left:30px;right:30px;top:200px;padding:20px 14px;border-radius:18px;background:#fff;color:#111;text-align:center;font:900 44px/1.1 {UB};transform:rotate(-4deg);opacity:0">REGALO DELL\'ULTIMO MINUTO</div>'
         f'<div style="position:absolute;left:24px;right:24px;bottom:30px;height:72px;border-radius:36px;border:3px solid rgba(255,255,255,0.8);font:500 28px/66px {SF};color:#fff;padding-left:30px">Invia messaggio</div>')
PHONE = phone(520, 1060, STORY)
S('r36', 'tre2', 'regalo3', [
    WORLD('r36', obj('d9-ph', 0, -160, 0, PHONE, ry=-20),
          [[0, C(0, -160, 0, d=1000, ry=30, rx=-6)], ['DUR', C(0, -160, 0, d=760, ry=-6, rx=-2), 'power2.out']]),
    J('    tl.fromTo("#d9-ph", { y: 1200, rotationY: -160 }, { y: 0, rotationY: 0, duration: 0.5, ease: "back.out(1.3)" }, 0.0);\n'),
    VIG(), CHIP('d9-c', '3', 470, 160, 0.05, bg=RED, col='#fff', size=80, rot=0), BIG('d9-t', 'NELLE STORIE', 1150, '«storie» - 0.15', box='#fff', col=INK, size=100)],
    fx=[('whoosh', 'tre2', 0.0, 0.35), ('swipe', 'storie', -0.2, 0.3)])

S('r37', 'regalo3', 'tu', [
    WORLD('r37', obj('e0-ph', 0, -160, 0, phone(520, 1060, STORY.replace('d9-stk', 'e0-stk')), ry=-6),
          [[0, C(0, -160, 0, d=760, ry=-6, rx=-2)], ['DUR', C(0, -330, 0, d=240, ry=6, rx=0), 'power2.inOut']]),
    J('    tl.fromTo("#e0-stk", { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.22, ease: "power4.in" }, 0.05);\n'),
    VIG(), BIG('e0-t', 'ULTIMO MINUTO', 1150, '«minuto» - 0.3', box=RED, size=96)],
    fx=[('stamp', 'regalo3', 0.05, 0.4), ('notif', 'minuto', -0.2, 0.35)])

# ================================================================ question + CTA 53.16 - END
S('r38', 'tu', 'scrivi', [
    WORLD('r38', TWO('e1'), [[0, C(0, 60, 0, d=640, ry=0, rx=-5)], ['DUR', C(0, 60, 0, d=900, ry=0, rx=-6), 'power2.out']]),
    VIG(), SM('e1-s', 'e tu, sei', 1020, 0.0),
    ('<div class="bg" id="e1-t" style="top:1110px;font-size:84px"><b id="e1-a" style="background:#e63946;color:#fff;opacity:0">GIULIA</b> <span id="e1-o" style="opacity:0">O</span> <b id="e1-b" style="background:#30d158;color:#111;opacity:0">SARA?</b></div>',
     '    tl.fromTo("#e1-a", { opacity: 0, scale: 1.7 }, { opacity: 1, scale: 1, duration: 0.2, ease: "power4.in" }, «giulia3» - 0.1);\n'
     '    tl.fromTo("#e1-o", { opacity: 0 }, { opacity: 1, duration: 0.1 }, «giulia3» + 0.35);\n'
     '    tl.fromTo("#e1-b", { opacity: 0, scale: 1.7 }, { opacity: 1, scale: 1, duration: 0.2, ease: "power4.in" }, «sara5» - 0.1);\n'
     '    tl.fromTo("#e1-g", { scale: 1 }, { scale: 1.06, duration: 0.12, yoyo: true, repeat: 1, immediateRender: false }, «giulia3»);\n'
     '    tl.fromTo("#e1-s", { scale: 1 }, { scale: 1.06, duration: 0.12, yoyo: true, repeat: 1, immediateRender: false }, «sara5»);\n')],
    fx=[('pop', 'giulia3', -0.1, 0.3), ('pop', 'sara5', -0.1, 0.3)])

S('r39', 'scrivi', 'mando', [
    WORLD('r39', ''.join(obj(f'e2-v{k}', x, y, z, voucher(300, 180), ry=r) for k, (x, y, z, r) in enumerate([(-380, -500, -400, 20), (400, -350, -600, -25), (-300, 300, -800, -15), (420, 420, -500, 30)])),
          [[0, C(0, 0, 0, d=600, ry=-10, rx=0)], ['DUR', C(0, 0, 0, d=900, ry=10, rx=0), 'none']], fl=False),
    ('<div style="position:absolute;inset:0;background:rgba(0,0,0,0.35)"></div><div style="position:absolute;left:0;right:0;top:250px;text-align:center;font:italic 400 90px/1 ' + SER + ';color:#fff">scrivi nei commenti</div>', ''),
    BIG('e2-w', 'REGALO', 370, '«regalo4» - 0.2', box=YEL, col=INK, size=170),
    (commentbar('e2', 'REGALO', 760, dark=False).replace('border:4px solid #d2d2d7', 'border:4px solid #d2d2d7;background:#fff'), commentbar_js('e2', '«regalo4» - 0.2', 0.08)),
    (keyboard('e2', 1230, dark=False), '    tl.fromTo("#e2-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);\n' + keys_js('e2', 'REGALO', '«regalo4» - 0.2', 0.08)
     + '    tl.fromTo("#e2-pub", { scale: 1 }, { scale: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, «regalo4» + 0.6);\n')],
    css=KBCSS, fx=[('swipe', 'scrivi', -0.15, 0.3), ('typing', 'regalo4', -0.2, 0.3), ('click', 'regalo4', 0.6, 0.4)])

S('r40', 'mando', 'END', [
    WORLD('r40', TWO('e3'), [[0, C(0, 60, 0, d=300, ry=0, rx=-3)], ['DUR', C(0, 60, 0, d=1000, ry=-24, rx=-9), 'power2.inOut']]),
    ('<div id="e3-ov" style="position:absolute;inset:0;background:rgba(0,0,0,0.45)"></div><div id="e3-tm" style="position:absolute;left:0;right:0;top:250px;text-align:center;font:italic 400 90px/1 ' + SER + ';color:#fff">ti mando</div>', '    tl.to("#e3-tm", { opacity: 0, duration: 0.2 }, DUR - 0.5);\n    tl.to("#e3-ov", { opacity: 0, duration: 0.3 }, DUR - 0.45);\n'),
    (dmcard('e3', 420, 'Le frasi per venderlo', 'alla cassa, pronte da usare', dark=False, icon=RED),
     '    tl.fromTo("#e3-dm", { y: -900, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: "back.out(1.4)" }, 0.0);\n'
     '    tl.fromTo("#e3-doc", { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.4)" }, 0.45);\n'
     '    tl.to("#e3-dm", { y: -1400, opacity: 0, duration: 0.3, ease: "power3.in" }, DUR - 0.45);\n'),
    BIG('e3-t', 'LE FRASI', 1110, '«frasi» - 0.15', box=GRN, col=INK), SM('e3-s', 'per venderlo alla cassa', 1260, '«venderlo» - 0.2')],
    fx=[('notif', 'mando', 0.0, 0.35), ('pop', 'mando', 0.45, 0.25), ('register', 'venderlo', 0.4, 0.4)])

BED = 0.09; ROOT = '#08060d'
