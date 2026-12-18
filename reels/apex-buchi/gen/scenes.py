# apex-buchi: missed appointments (no-shows) cost a hairdresser more than 5.000 € a year. Example maths, then 3 fixes.
# Black 3D world, stacked kinetic lines slamming in (one keyword in a pill), a cut every ~1 s, a sound on every cut,
# mid-roll MOTION call to action, and the last half second returns to the exact hook framing so the reel loops.
from head import *

CY = '#00e5ff'; LIL = '#b388ff'

# ---------------------------------------------------------------- kinetic lines with their own times (None = already visible at frame 0)
def KT(i, lines, top=190, gap=10):
    html = [f'<div id="{i}" style="position:absolute;left:60px;right:60px;top:{top}px;display:flex;flex-direction:column;align-items:center;gap:{gap}px">']
    js = ''
    for k, (txt, col, pill, size, t) in enumerate(lines):
        st = f'background:{pill};padding:4px 28px 14px;border-radius:20px;' if pill else ''
        sh = 'none' if pill else '0 6px 30px rgba(0,0,0,0.85)'
        op = 1 if t is None else 0
        html.append(f'<div id="{i}-{k}" style="{st}font:900 {size}px/1.04 Unbounded;letter-spacing:-0.02em;text-transform:uppercase;color:{col};text-align:center;white-space:nowrap;text-shadow:{sh};opacity:{op}">{txt}</div>')
        if t is None:
            js += f'    tl.fromTo("#{i}-{k}", {{ scale: 1.06 }}, {{ scale: 1, duration: 0.3, ease: "expo.out", immediateRender: false }}, 0);\n'
        else:
            js += (f'    tl.fromTo("#{i}-{k}", {{ opacity: 0, y: 80, scale: 1.4, filter: "blur(16px)" }}, {{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.16, ease: "power4.out" }}, {L(t)});\n'
                   + (f'    shake(tl, "#{i}-{k}", {L(t)} + 0.16, 9);\n' if pill else ''))
    html.append('</div>')
    return (''.join(html), js)

W_ = lambda txt, size=92, t=0.0: (txt, '#fff', None, size, t)              # white line
P_ = lambda txt, bg, size=104, t=0.0, col=INK: (txt, col, bg, size, t)     # pill line

# a counting pill: a block row with the number and the euro sign (no inline ids)
def CNT(i, top, a, b, t, d=0.7, bg=RED, col='#fff', size=150, pre='', suf='&nbsp;€'):
    html = (f'<div id="{i}" style="position:absolute;left:60px;right:60px;top:{top}px;display:flex;justify-content:center;opacity:0">'
            f'<div style="display:flex;align-items:baseline;background:{bg};color:{col};padding:6px 34px 16px;border-radius:24px;font:900 {size}px/1.04 Unbounded;letter-spacing:-0.03em;white-space:nowrap">'
            f'<div>{pre}</div><div id="{i}-n">{a}</div><div>{suf}</div></div></div>')
    js = (f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 1.6, rotation: -5 }}, {{ opacity: 1, scale: 1, rotation: 0, duration: 0.18, ease: "power4.out" }}, {L(t)});\n'
          f'    count(tl, "#{i}-n", {a}, {b}, {L(t)}, {d});\n'
          f'    shake(tl, "#{i}", {L(t)} + {d:.2f}, 12);\n')
    return html, js

ESEMPIO = lambda i: (f'<div class="chip" id="{i}" style="left:60px;top:96px;background:#fff;color:#111;transform:rotate(-4deg);font-size:32px;opacity:1">ESEMPIO</div>', '')

def I(p, name, x=0, y=60, z=0, w=380, ry=0, rz=0, depth=6): return obj(p, x, y, z, IMG(name, int(w * 1.25), depth=depth), ry=ry, rz=rz)
def NUM(p, txt, x=0, y=60, z=0, size=420, col='#fff', side='#3a3a3a'): return obj(p, x, y, z, extrude(txt, size, col, side, layers=16, step=6))
def DROP(sel, t=0.0, y=-600): return f'    tl.fromTo("{sel}", {{ y: {y}, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.42, ease: "bounce.out" }}, {L(t)});\n'
def SPIN(sel, t=0.0): return f'    tl.fromTo("{sel}", {{ rotationY: -160, scale: 0.5 }}, {{ rotationY: 0, scale: 1, duration: 0.45, ease: "back.out(1.6)" }}, {L(t)});\n'
def POP(sel, t=0.0): return f'    tl.fromTo("{sel}", {{ scale: 0, rotationZ: -20 }}, {{ scale: 1, rotationZ: 0, duration: 0.32, ease: "back.out(2.6)" }}, {L(t)});\n'
def FADE(sel, t, o=0.25, d=0.2): return f'    tl.to("{sel}", {{ opacity: {o}, duration: {d} }}, {L(t)});\n'

XA, XB = xmark(520, RED, 50)
def EX(p, x=0, y=60, z=120): return obj(p + 'x1', x, y, z, XA, rz=40) + obj(p + 'x2', x, y, z, XB, rz=-40)
def EXJS(p, t): return (f'    tl.fromTo("#{p}x1", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.12, ease: "power3.out" }}, {L(t)});\n'
                        f'    tl.fromTo("#{p}x2", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.12, ease: "power3.out" }}, {L(t)} + 0.12);\n')
CK = lambda p, x=0, y=60, z=160, w=200: obj(p, x, y, z, flat(w, w, CHECK.replace('width="64" height="64"', f'width="{w}" height="{w}"')))

# the hook world (also the last frame, so the reel loops)
HOOK = lambda p: I(p + 'c', 'chair', -150, 70, -40, 400) + I(p + 'p', 'planner', 200, 170, 140, 420, rz=-6)
OPEN = C(0, -60, 0, d=980, ry=-14, rx=-7)
HOOKTXT = lambda i: KT(i, [W_('3 appuntamenti', 76, None), P_('saltati', RED, 120, None, '#fff'), W_('a settimana', 80, None)], 200)

# ================================================================ HOOK 0 - 5.01
S('b01', 'start', 'sembra', [
    WORLD('b01', HOOK('a1'), [[0, OPEN], ['DUR', C(0, -60, 0, d=760, ry=-4, rx=-5), 'power2.out']]),
    J('    tl.fromTo("#a1-1", { scale: 1 }, { scale: 1.1, duration: 0.12, yoyo: true, repeat: 1, ease: "power2.out", immediateRender: false }, «saltati»);\n'),
    VIG(), HOOKTXT('a1-k')],
    fx=[('impact-bass-1', 'start', 0.0, 0.5), ('whoosh-cinematic', 'start', 0.0, 0.45), ('stamp', 'saltati', 0.0, 0.4)])

S('b02', 'sembra', 'sono', [
    WORLD('b02', I('a2-p', 'planner', 0, 80, 0, 520, rz=-4), [[0, C(0, -40, 0, d=640, ry=18, rx=-4)], ['DUR', C(0, -40, 0, d=520, ry=6, rx=-3), 'power2.out']]),
    VIG(), KT('a2-k', [W_('sembra', 96, 0.0), P_('poco?', YEL, 130, '«sembra» + 0.3')])],
    fx=[('swipe', 'sembra', -0.1, 0.35), ('pop', 'sembra', 0.3, 0.35)])

MONEYS = lambda p, n=3, y=120: ''.join(I(f'{p}{k}', 'money', -220 + k * 220, y, -k * 40, 300, rz=[-8, 4, 10][k % 3]) for k in range(n))
S('b03', 'sono', 'se', [
    WORLD('b03', MONEYS('a3-m'), [[0, C(0, -40, 0, d=900, ry=-20, rx=-8)], ['DUR', C(0, -40, 0, d=620, ry=10, rx=-5), 'power2.out']]),
    J(''.join(DROP(f'#a3-m{k}', f'«cinquemila» + {k * 0.12:.2f}') for k in range(3))),
    VIG(), KT('a3-k', [W_('sono più di', 84, 0.0)], 190), CNT('a3-c', 310, 0, 5000, '«cinquemila» - 0.05', 0.75, RED, '#fff', 150, '+'),
    KT('a3-y', [W_("l'anno", 96, '«anno» - 0.05')], 520)],
    fx=[('swoosh', 'sono', -0.05, 0.35), ('counter', 'cinquemila', -0.05, 0.45), ('cash', 'cinquemila', 0.7, 0.5), ('thud', 'anno', 0.0, 0.4)], ground='w3r')

# ================================================================ MID-ROLL CTA 5.01 - 9.01
DIM = lambda i: (f'<div id="{i}" style="position:absolute;inset:0;background:rgba(0,0,0,0.62)"></div>', '')
S('b04', 'se', 'creo', [
    WORLD('b04', HOOK('a4'), [[0, C(0, -60, 0, d=1200, ry=24, rx=-6)], ['DUR', C(0, -60, 0, d=1000, ry=12, rx=-5), 'none']]),
    DIM('a4-d'), SM('a4-s', 'se vuoi sapere', 470, 0.0)],
    fx=[('whoosh-short', 'se', -0.05, 0.3), ('click-soft', 'se', 0.1, 0.3)])

S('b05', 'creo', 'scrivi', [
    WORLD('b05', HOOK('a5'), [[0, C(0, -60, 0, d=1000, ry=-24, rx=-6)], ['DUR', C(0, -60, 0, d=860, ry=-12, rx=-5), 'none']]),
    DIM('a5-d'), SM('a5-s', 'come creo questi video', 470, 0.0)],
    fx=[('whoosh-short', 'creo', -0.05, 0.3), ('click-soft', 'creo', 0.1, 0.3)])

S('b06', 'scrivi', 'prendi', [
    WORLD('b06', HOOK('a6'), [[0, C(0, -60, 0, d=1300, ry=10, rx=-6)], ['DUR', C(0, -60, 0, d=1150, ry=-6, rx=-5), 'none']]),
    DIM('a6-d'), SM('a6-s', 'scrivi nei commenti', 200, 0.0),
    BIG('a6-w', 'MOTION', 320, '«motion» - 0.15', box=RED, col='#fff', size=170),
    (commentbar('a6', 'MOTION', 700, dark=True).replace('border:4px solid #3a3a3c', 'border:4px solid #3a3a3c;background:#111'), commentbar_js('a6', '«motion» - 0.15', 0.07)),
    (keyboard('a6', 1230, dark=True), '    tl.fromTo("#a6-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);\n' + keys_js('a6', 'MOTION', '«motion» - 0.15', 0.07)
     + '    tl.fromTo("#a6-pub", { scale: 1 }, { scale: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, «motion» + 0.45);\n')],
    css=KBCSS, fx=[('swipe', 'scrivi', -0.1, 0.3), ('typing', 'motion', -0.15, 0.35), ('hit', 'motion', -0.15, 0.35), ('click', 'motion', 0.45, 0.4)])

# ================================================================ THE MATHS (example) 9.01 - 25.0
S('b07', 'prendi', 'appuntamento', [
    WORLD('b07', I('b1-c', 'chair', 0, 70, 0, 440), [[0, C(0, -60, 0, d=760, ry=-26, rx=-6)], ['DUR', C(0, -60, 0, d=600, ry=-8, rx=-4), 'power2.out']]),
    J(DROP('#b1-c')), VIG(), ESEMPIO('b1-e'),
    KT('b1-k', [W_('prendi un', 84, 0.0), P_('parrucchiere', CY, 92, '«parrucchiere» - 0.1')])],
    fx=[('swipe', 'prendi', -0.1, 0.35), ('thud', 'prendi', 0.3, 0.35), ('pop', 'parrucchiere', -0.1, 0.3)])

S('b08', 'appuntamento', 'trentacinque', [
    WORLD('b08', I('b2-p', 'planner', 0, 80, 0, 560, rz=-5, depth=0), [[0, C(0, -40, 0, d=820, ry=16, rx=-6)], ['DUR', C(0, -40, 0, d=640, ry=-8, rx=-4), 'power2.inOut']]),
    J(SPIN('#b2-p')), VIG(), ESEMPIO('b2-e'),
    KT('b2-k', [W_('un appuntamento', 78, 0.0), W_('vale in media', 78, '«media» - 0.25')])],
    fx=[('cards', 'appuntamento', 0.0, 0.35), ('whoosh-short', 'media', -0.25, 0.3)])

S('b09', 'trentacinque', 'tre2', [
    WORLD('b09', NUM('b3-n', '35 €', 0, 40, 0, 330, YEL, '#7a5c00'), [[0, C(0, -40, 0, d=1100, ry=-30, rx=-6)], ['DUR', C(0, -40, 0, d=760, ry=8, rx=-3), 'expo.out']], fl=True),
    J(POP('#b3-n')), VIG(), ESEMPIO('b3-e'), KT('b3-k', [W_('a cliente', 80, 0.05)])],
    fx=[('hit', 'trentacinque', 0.0, 0.45), ('cash', 'trentacinque', 0.15, 0.4)])

CH3 = lambda p, y=90: ''.join(I(f'{p}{k}', 'chair', -300 + k * 300, y, -abs(k - 1) * 80, 300) for k in range(3))
S('b10', 'tre2', 'non', [
    WORLD('b10', CH3('b4-c'), [[0, C(0, -40, 0, d=980, ry=20, rx=-8)], ['DUR', C(0, -40, 0, d=820, ry=4, rx=-6), 'power2.out']]),
    J(''.join(DROP(f'#b4-c{k}', k * 0.12) for k in range(3))), VIG(), ESEMPIO('b4-e'),
    KT('b4-k', [P_('3 clienti', YEL, 104, 0.0), W_('a settimana', 80, 0.3)])],
    fx=[('thud', 'tre2', 0.3, 0.3), ('thud', 'tre2', 0.42, 0.3), ('thud', 'tre2', 0.54, 0.3)])

S('b11', 'non', 'tre3', [
    WORLD('b11', CH3('b5-c'), [[0, C(0, -40, 0, d=820, ry=-14, rx=-8)], ['DUR', C(0, -40, 0, d=700, ry=-4, rx=-6), 'power2.out']]),
    J(''.join(FADE(f'#b5-c{k}', f'«presentano» + {k * 0.1:.2f}', 0.22) for k in range(3))), VIG(), ESEMPIO('b5-e'),
    KT('b5-k', [W_('non si', 92, 0.0), P_('presentano', RED, 110, '«presentano» - 0.1', '#fff')])],
    fx=[('swipe', 'non', -0.1, 0.3), ('glitch', 'presentano', -0.1, 0.35), ('stamp', 'presentano', 0.1, 0.35)], ground='w3r')

S('b12', 'tre3', 'centocinque', [
    WORLD('b12', NUM('b6-n', '3 × 35', 0, 60, 0, 250, '#fff', '#444'), [[0, C(0, -20, 0, d=1000, ry=26, rx=-6)], ['DUR', C(0, -20, 0, d=780, ry=-6, rx=-3), 'power2.out']]),
    J(POP('#b6-n')), VIG(), ESEMPIO('b6-e'), KT('b6-k', [W_('fai il conto', 80, 0.05)])],
    fx=[('tick', 'tre3', 0.0, 0.35), ('tick', 'trentacinque2', 0.0, 0.35), ('whoosh-short', 'tre3', 0.0, 0.3)])

S('b13', 'centocinque', 'per', [
    WORLD('b13', I('b7-m', 'money', 0, 110, 0, 460), [[0, C(0, -40, 0, d=820, ry=-20, rx=-8)], ['DUR', C(0, -40, 0, d=620, ry=6, rx=-5), 'power2.out']]),
    J(DROP('#b7-m', 0.1)), VIG(), ESEMPIO('b7-e'),
    CNT('b7-c', 200, 0, 105, -0.05, 0.6, YEL, INK, 160), KT('b7-k', [W_('a settimana', 84, 0.4)], 420)],
    fx=[('counter', 'centocinque', -0.05, 0.4), ('cash', 'centocinque', 0.55, 0.45)])

S('b14', 'per', 'cinquemila2', [
    WORLD('b14', I('b8-p', 'planner', 0, 80, 0, 520, rz=-4, depth=0) + NUM('b8-n', '× 48', 0, -40, 260, 200, YEL, '#7a5c00'),
          [[0, C(0, -40, 0, d=900, ry=24, rx=-6)], ['DUR', C(0, -40, 0, d=700, ry=-6, rx=-4), 'power2.inOut']]),
    J(POP('#b8-n', '«quarantotto» - 0.1') + '    tl.fromTo("#b8-p", { rotationY: 0 }, { rotationY: 360, duration: 0.9, ease: "power2.inOut" }, 0.1);\n'),
    VIG(), ESEMPIO('b8-e'), KT('b8-k', [W_('per 48', 104, '«quarantotto» - 0.1'), W_('settimane', 84, '«quarantotto» + 0.2')])],
    fx=[('flutter', 'per', 0.0, 0.35), ('hit', 'quarantotto', -0.1, 0.35)])

S('b15', 'cinquemila2', 'persi', [
    WORLD('b15', MONEYS('b9-m'), [[0, C(0, -40, 0, d=760, ry=-24, rx=-8)], ['DUR', C(0, -40, 0, d=600, ry=10, rx=-5), 'power2.out']]),
    J(''.join(DROP(f'#b9-m{k}', k * 0.1) for k in range(3))), VIG(), ESEMPIO('b9-e'),
    CNT('b9-c', 210, 0, 5040, -0.05, 0.9, RED, '#fff', 150), KT('b9-k', [W_("in un anno", 80, 0.5)], 430)],
    fx=[('counter', 'cinquemila2', -0.05, 0.45), ('register', 'cinquemila2', 0.85, 0.45)], ground='w3r')

S('b16', 'persi', 'quella', [
    WORLD('b16', I('b10-p', 'piggy', 0, 80, 0, 520), [[0, C(0, -40, 0, d=700, ry=16, rx=-6)], ['DUR', C(0, -40, 0, d=560, ry=4, rx=-4), 'expo.out']]),
    J('    tl.fromTo("#b10-p", { scale: 1.3, rotationZ: -8 }, { scale: 1, rotationZ: 0, duration: 0.3, ease: "back.out(3)" }, 0);\n'),
    VIG(), KT('b10-k', [P_('persi', RED, 180, 0.0, '#fff')])],
    fx=[('glitch', 'persi', -0.05, 0.4), ('tear', 'persi', 0.05, 0.35), ('cash', 'persi', 0.15, 0.3)], ground='w3r')

S('b17', 'quella', 'non2', [
    WORLD('b17', I('b11-c', 'chair', 0, 70, 0, 460) + EX('b11-', 0, 70, 140), [[0, C(0, -60, 0, d=760, ry=-20, rx=-6)], ['DUR', C(0, -60, 0, d=620, ry=-6, rx=-4), 'power2.out']]),
    J(EXJS('b11-', '«bloccata»')), VIG(),
    KT('b11-k', [W_('e quella poltrona', 74, 0.0), P_('era bloccata', RED, 90, '«bloccata» - 0.1', '#fff')])],
    fx=[('swipe', 'quella', -0.1, 0.3), ('stamp', 'bloccata', 0.0, 0.4)], ground='w3r')

S('b18', 'non2', 'come', [
    WORLD('b18', I('b12-c', 'chair', 60, 70, 0, 420) + obj('b12-pp', -330, 140, 160, person('#8a8a92', 240)),
          [[0, C(0, -60, 0, d=900, ry=26, rx=-6)], ['DUR', C(0, -60, 0, d=700, ry=8, rx=-4), 'sine.inOut']]),
    J('    tl.fromTo("#b12-pp", { x: -500, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: "power2.out" }, 0.1);\n'
      '    tl.to("#b12-pp", { x: -700, opacity: 0, duration: 0.45, ease: "power2.in" }, «nessun» + 0.2);\n'),
    VIG(), KT('b12-k', [W_('non potevi darla', 80, 0.0), P_('a nessun altro', YEL, 82, '«nessun» - 0.1')])],
    fx=[('whoosh', 'non2', 0.1, 0.3), ('hit', 'nessun', -0.1, 0.35), ('swoosh', 'nessun', 0.2, 0.3)])

# ================================================================ THE 3 FIXES 25.0 - 41.0
S('b19', 'come', 'primo', [
    WORLD('b19', NUM('b13-q', '?', 0, 30, 0, 520, GRN, '#0d5a26'), [[0, C(0, -40, 0, d=900, ry=-34, rx=-4)], ['DUR', C(0, -40, 0, d=640, ry=12, rx=-3), 'expo.out']], fl=False),
    J(POP('#b13-q')), VIG(), KT('b13-k', [W_('come si', 96, 0.0), P_('risolve?', GRN, 120, 0.4)])],
    fx=[('riser', 'come', -0.1, 0.3), ('pop', 'come', 0.4, 0.35)], ground='w3g')

def BIGN(sid, k0, k1, n, col, side, label, ground):
    S(sid, k0, k1, [
        WORLD(sid, NUM(sid + '-n', n, 0, 40, 0, 640, col, side), [[0, C(0, -40, 0, d=1400, ry=-30, rx=-4)], ['DUR', C(0, -40, 0, d=880, ry=10, rx=-2), 'expo.out']], fl=False),
        J(POP(f'#{sid}-n')), VIG(), KT(sid + '-k', [P_(label, col, 110, 0.0)])],
        fx=[('impact-bass-1', k0, 0.0, 0.45), ('whoosh-short', k0, -0.05, 0.3)], ground=ground)

BIGN('b20', 'primo', 'messaggio', '1', GRN, '#0d5a26', 'primo', 'w3g')

def CHATS(text, i, sub='Il tuo salone'):
    return (f'<div style="position:absolute;inset:0;background:linear-gradient(180deg,#1c1c22,#101014)"></div>'
            f'<div style="position:absolute;left:0;right:0;top:70px;text-align:center;font:600 28px/1 {SF};color:#bbb">{sub}</div>'
            f'<div id="{i}" style="position:absolute;right:26px;left:60px;top:170px;padding:26px 30px;border-radius:34px 34px 8px 34px;background:#30d158;font:700 40px/1.2 {SF};color:#06210f">{text}</div>')
S('b21', 'messaggio', 'confermi', [
    WORLD('b21', I('b21-ph', 'phone', 0, 90, 0, 330), [[0, C(0, -40, 0, d=800, ry=20, rx=-6)], ['DUR', C(0, -40, 0, d=620, ry=-6, rx=-4), 'power2.out']]),
    J('    tl.fromTo("#b21-ph", { y: 900, rotationX: 40 }, { y: 0, rotationX: 0, duration: 0.45, ease: "back.out(1.4)" }, 0.0);\n'),
    VIG(), KT('b21-k', [W_('un messaggio', 88, 0.0), P_('il giorno prima', GRN, 92, '«giorno» - 0.1')])],
    fx=[('swoosh', 'messaggio', -0.05, 0.35), ('notif', 'giorno', -0.1, 0.4)], ground='w3g')

S('b22', 'confermi', 'secondo', [
    WORLD('b22', I('b22-ph', 'phone', -170, 110, -60, 300) + obj('b22-b', 120, -20, 140, bubble('Confermi<br>domani alle 10?', w=560, h=210, bg='#fff', size=44, tail='l'))
          + obj('b22-y', 250, 230, 220, bubble('SÌ', w=240, h=150, bg=GRN, size=70, tail='r')),
          [[0, C(0, -40, 0, d=820, ry=-16, rx=-6)], ['DUR', C(0, -40, 0, d=660, ry=6, rx=-4), 'power2.out']]),
    J(POP('#b22-b', 0.0) + POP('#b22-y', '«si» - 0.1')), VIG(),
    KT('b22-k', [W_('confermi?', 96, 0.0), P_('rispondi sì', GRN, 110, '«si» - 0.2')])],
    fx=[('notif', 'confermi', 0.0, 0.4), ('ping', 'si', -0.1, 0.4), ('ding', 'si', 0.1, 0.35)], ground='w3g')

BIGN('b23', 'secondo', 'piccola', '2', YEL, '#7a5c00', 'secondo', 'w3')

S('b24', 'piccola', 'chi', [
    WORLD('b24', I('b24-m', 'money', 0, 110, 0, 380), [[0, C(0, -40, 0, d=800, ry=22, rx=-8)], ['DUR', C(0, -40, 0, d=640, ry=-4, rx=-5), 'power2.out']]),
    J(DROP('#b24-m', 0.15)), VIG(),
    KT('b24-k', [W_('una piccola', 84, 0.0), P_('caparra', YEL, 120, '«caparra» - 0.1'), W_('quando prenota', 64, '«caparra» + 0.35')])],
    fx=[('swipe', 'piccola', -0.1, 0.3), ('cash', 'caparra', -0.1, 0.45)])

S('b25', 'chi', 'chi2', [
    WORLD('b25', I('b25-m', 'money', -120, 110, 0, 360) + CK('b25-ck', 220, 40, 180, 220),
          [[0, C(0, -40, 0, d=820, ry=-18, rx=-6)], ['DUR', C(0, -40, 0, d=660, ry=8, rx=-4), 'power2.out']]),
    J('    tl.fromTo("#b25-m", { x: 600, rotationZ: 30, opacity: 0 }, { x: 0, rotationZ: 0, opacity: 1, duration: 0.45, ease: "back.out(1.4)" }, 0.1);\n' + POP('#b25-ck', '«recupera»')),
    VIG(), KT('b25-k', [W_('disdice in tempo?', 74, 0.0), P_('la recupera', GRN, 110, '«recupera» - 0.1')])],
    fx=[('whoosh-short', 'chi', -0.05, 0.3), ('swoosh', 'chi', 0.1, 0.35), ('ding', 'recupera', 0.0, 0.4)], ground='w3g')

S('b26', 'chi2', 'terzo', [
    WORLD('b26', I('b26-c', 'chair', -60, 70, 0, 420) + EX('b26-', -60, 70, 140) + I('b26-m', 'money', 260, 180, 120, 260),
          [[0, C(0, -60, 0, d=860, ry=18, rx=-6)], ['DUR', C(0, -60, 0, d=680, ry=-6, rx=-4), 'power2.inOut']]),
    J(EXJS('b26-', '«presenta» - 0.1') + '    tl.to("#b26-m", { x: -900, rotationZ: -40, opacity: 0, duration: 0.4, ease: "power2.in" }, «no»);\n'),
    VIG(), KT('b26-k', [W_('non si presenta?', 76, 0.0), P_('no.', RED, 160, '«no» - 0.1', '#fff')])],
    fx=[('swipe', 'chi2', -0.1, 0.3), ('stamp', 'presenta', -0.1, 0.4), ('hit', 'no', -0.1, 0.4)], ground='w3r')

BIGN('b27', 'terzo', 'lista', '3', CY, '#00616b', 'terzo', 'w3')

S('b28', 'lista', 'se2', [
    WORLD('b28', I('b28-f', 'form', 0, 80, 0, 400), [[0, C(0, -40, 0, d=800, ry=-20, rx=-6)], ['DUR', C(0, -40, 0, d=640, ry=6, rx=-4), 'power2.out']]),
    J(DROP('#b28-f')), VIG(), KT('b28-k', [W_('una lista', 92, 0.0), P_("d'attesa", CY, 120, 0.3)])],
    fx=[('swipe', 'lista', -0.1, 0.3), ('thud', 'lista', 0.3, 0.35), ('pop', 'lista', 0.3, 0.3)])

S('b29', 'se2', 'scrivi2', [
    WORLD('b29', I('b29-p', 'planner', 0, 80, 0, 540, rz=-4) + EX('b29-', 0, 80, 120),
          [[0, C(0, -40, 0, d=760, ry=16, rx=-6)], ['DUR', C(0, -40, 0, d=620, ry=-4, rx=-4), 'power2.out']]),
    J(EXJS('b29-', '«disdice»')), VIG(), KT('b29-k', [W_('qualcuno', 96, 0.0), P_('disdice?', RED, 120, '«disdice» - 0.1', '#fff')])],
    fx=[('cards', 'se2', 0.0, 0.3), ('stamp', 'disdice', 0.0, 0.4)], ground='w3r')

S('b30', 'scrivi2', 'primo2', [
    WORLD('b30', I('b30-ph', 'phone', 0, 90, 0, 320), [[0, C(0, -40, 0, d=720, ry=-24, rx=-6)], ['DUR', C(0, -40, 0, d=600, ry=-8, rx=-4), 'expo.out']]),
    J('    tl.fromTo("#b30-ph", { rotationZ: -14, scale: 0.6 }, { rotationZ: 0, scale: 1, duration: 0.4, ease: "back.out(2)" }, 0);\n'),
    VIG(), KT('b30-k', [P_('scrivi subito', YEL, 104, 0.0)])],
    fx=[('typing', 'scrivi2', 0.0, 0.35), ('notif', 'scrivi2', 0.35, 0.35)])

S('b31', 'primo2', 'non3', [
    WORLD('b31', I('b31-f', 'form', -170, 100, -40, 340) + I('b31-c', 'chair', 200, 90, 60, 360) + CK('b31-ck', 200, -60, 220, 170),
          [[0, C(0, -40, 0, d=900, ry=18, rx=-6)], ['DUR', C(0, -40, 0, d=720, ry=2, rx=-4), 'power2.out']]),
    J('    tl.fromTo("#b31-c", { opacity: 0.25 }, { opacity: 1, duration: 0.3 }, 0.5);\n' + POP('#b31-ck', 0.55)),
    VIG(), KT('b31-k', [W_('al primo', 92, 0.0), P_('della lista', CY, 110, 0.25)])],
    fx=[('swipe', 'primo2', -0.1, 0.3), ('ding', 'primo2', 0.55, 0.4)], ground='w3g')

# ================================================================ THE LINE + QUESTION 41.0 - END
PEOPLE = lambda p, col='#8a8a92': ''.join(obj(f'{p}{k}', -360 + k * 180, 170, -abs(k - 2) * 60, person(col, 170)) for k in range(5))
S('b32', 'non3', 'ti', [
    WORLD('b32', PEOPLE('b32-p'), [[0, C(0, -40, 0, d=900, ry=-18, rx=-8)], ['DUR', C(0, -40, 0, d=760, ry=6, rx=-6), 'power2.out']]),
    J(''.join(POP(f'#b32-p{k}', k * 0.06) for k in range(5)) + ''.join(FADE(f'#b32-p{k}', 0.7 + k * 0.04, 0.15) for k in range(5))),
    VIG(), KT('b32-k', [W_('non ti servono', 84, 0.0), P_('più clienti', RED, 110, 0.4, '#fff')])],
    fx=[('whoosh', 'non3', -0.05, 0.3), ('pop', 'non3', 0.0, 0.25), ('glitch', 'non3', 0.65, 0.3)], ground='w3r')

S('b33', 'ti', 'quelli', [
    WORLD('b33', CH3('b33-c'), [[0, C(0, -40, 0, d=900, ry=18, rx=-8)], ['DUR', C(0, -40, 0, d=760, ry=4, rx=-6), 'power2.out']]),
    J(''.join(f'    tl.fromTo("#b33-c{k}", {{ opacity: 0.2, scale: 0.85 }}, {{ opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }}, {0.3 + k * 0.12:.2f});\n' for k in range(3))),
    VIG(), KT('b33-k', [W_('ti serve', 96, 0.0), P_('che arrivino', GRN, 110, 0.35)])],
    fx=[('swipe', 'ti', -0.1, 0.3), ('ding', 'ti', 0.3, 0.3), ('ding', 'ti', 0.42, 0.25), ('ding', 'ti', 0.54, 0.25)], ground='w3g')

S('b34', 'quelli', 'quanti', [
    WORLD('b34', CH3('b34-c') + ''.join(CK(f'b34-k{k}', -300 + k * 300, -120, 160 - abs(k - 1) * 80, 130) for k in range(3)),
          [[0, C(0, -40, 0, d=820, ry=-10, rx=-8)], ['DUR', C(0, -40, 0, d=700, ry=4, rx=-6), 'power2.out']]),
    J(''.join(POP(f'#b34-k{k}', 0.15 + k * 0.1) for k in range(3))),
    VIG(), KT('b34-k', [W_('quelli', 96, 0.0), P_('che hai già', GRN, 116, 0.2)])],
    fx=[('hit', 'quelli', 0.2, 0.35), ('sparkle', 'quelli', 0.2, 0.3)], ground='w3g')

S('b35', 'quanti', 'saltano', [
    WORLD('b35', I('b35-p', 'planner', 0, 80, 0, 540, rz=-4), [[0, C(0, -40, 0, d=820, ry=-20, rx=-6)], ['DUR', C(0, -40, 0, d=640, ry=-6, rx=-4), 'power2.out']]),
    J(SPIN('#b35-p')), VIG(), KT('b35-k', [W_('quanti', 100, 0.0), P_('appuntamenti', YEL, 96, 0.3)])],
    fx=[('swoosh', 'quanti', -0.05, 0.35), ('pop', 'quanti', 0.3, 0.3)])

S('b36', 'saltano', 'scrivilo', [
    WORLD('b36', I('b36-c', 'chair', 0, 70, 0, 440) + EX('b36-', 0, 70, 140), [[0, C(0, -60, 0, d=760, ry=20, rx=-6)], ['DUR', C(0, -60, 0, d=620, ry=6, rx=-4), 'power2.out']]),
    J(EXJS('b36-', 0.15)), VIG(), KT('b36-k', [P_('ti saltano', RED, 112, 0.0, '#fff'), W_('a settimana?', 84, 0.35)])],
    fx=[('glitch', 'saltano', -0.05, 0.35), ('stamp', 'saltano', 0.15, 0.4)], ground='w3r')

S('b37', 'scrivilo', 'commenti', [
    WORLD('b37', HOOK('f1'), [[0, C(0, -60, 0, d=1250, ry=12, rx=-6)], ['DUR', C(0, -60, 0, d=1100, ry=-8, rx=-6), 'none']]),
    DIM('f1-d'), SM('f1-s', 'scrivilo nei commenti', 400, 0.0),
    (commentbar('f1', '3 a settimana', 620, dark=True).replace('border:4px solid #3a3a3c', 'border:4px solid #3a3a3c;background:#111'), commentbar_js('f1', 0.3, 0.05))],
    fx=[('swipe', 'scrivilo', -0.1, 0.3), ('typing', 'scrivilo', 0.3, 0.35), ('click', 'scrivilo', 0.95, 0.35)])

# loop: the exact hook framing again (camera ends where the reel starts)
S('b38', 'commenti', 'END', [
    WORLD('b38', HOOK('f2'), [[0, C(0, -60, 0, d=1150, ry=-20, rx=-8)], ['DUR', OPEN, 'power3.out']]),
    VIG(), HOOKTXT('f2-k')],
    fx=[('whoosh-short', 'commenti', -0.05, 0.3)])

BED = 0.07; ROOT = '#000'
