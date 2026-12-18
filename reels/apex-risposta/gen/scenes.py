# apex-risposta: who answers first gets the customer (Harvard Business Review 2011, "The Short Life of Online Sales Leads").
# Black 3D world, stacked kinetic titles at the top, one 3D object in the middle, a cut every ~1 s, a sound on every cut.
# Hook: two beauticians, same message: one answers in 5 minutes, the other at night. Who gets the client? (paid off at "vince").
from head import *

PURP = '#b388ff'; CYAN = '#00e5ff'

def _sz(txt, pill):
    n = max(len(txt.replace('&#39;', "'")), 1)
    return int(min(118, (900 if pill else 960) / (0.8 * n)))

def KT(i, lines, top=190, static=False):
    """stacked uppercase lines; each line = (text, time, pill=None, size=None). static=True: already visible at frame 0"""
    html = [f'<div id="{i}" style="position:absolute;left:60px;right:60px;top:{top}px;display:flex;flex-direction:column;align-items:center;gap:10px">']
    js = ''
    for k, ln in enumerate(lines):
        txt, t, pill, size = (list(ln) + [None, None])[:4]
        size = size or _sz(txt, pill)
        col = ('#fff' if pill in (RED, '#e63946') else INK) if pill else '#fff'
        st = f'background:{pill};padding:6px 28px 14px;border-radius:18px;' if pill else 'text-shadow:0 6px 30px rgba(0,0,0,0.9);'
        html.append(f'<div id="{i}-{k}" style="{st}font:900 {size}px/1.02 Unbounded;letter-spacing:-0.02em;text-transform:uppercase;color:{col};text-align:center;white-space:nowrap;opacity:{1 if static else 0}">{txt}</div>')
        if static:
            js += f'    tl.fromTo("#{i}-{k}", {{ scale: 1.14 }}, {{ scale: 1, duration: 0.35, ease: "expo.out" }}, 0);\n'
        else:
            js += (f'    tl.fromTo("#{i}-{k}", {{ opacity: 0, y: 70, scale: 1.4, filter: "blur(14px)" }}, {{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.16, ease: "power4.out" }}, {L(t)});\n'
                   + (f'    shake(tl, "#{i}-{k}", {L(t)} + 0.16, 10);\n' if pill else ''))
    html.append('</div>')
    return (''.join(html), js)

def CHIPS(i, text, x, y, bg=YEL, col=INK, rot=-4, size=64, op=1):
    return (f'<div class="chip" id="{i}" style="left:{x}px;top:{y}px;background:{bg};color:{col};transform:rotate({rot}deg);font-size:{size}px;opacity:{op}">{text}</div>',
            f'    tl.fromTo("#{i}", {{ scale: 1.15 }}, {{ scale: 1, duration: 0.35, ease: "expo.out" }}, 0);\n' if op else '')

ESEMPIO = lambda i, t=0.0: CHIPS(i, 'ESEMPIO', 60, 96, bg='#fff', col=INK, rot=-5, size=34)

def CK(y0=0, d0=650, d1=560, ry0=-14, ry1=10, rx=-6, ease='power2.out', x=0):
    """camera keys that keep the object in the middle-lower part of the frame (titles live at the top)"""
    d0, d1 = max(d0 - 300, 200), max(d1 - 300, 180)
    return [[0, C(x, y0 - 230, 0, d=d0, ry=ry0, rx=rx)], ['DUR', C(x, y0 - 230, 0, d=d1, ry=ry1, rx=rx + 2), ease]]

OPEN = C(0, -250, 0, d=430, ry=-10, rx=-6)
PH = lambda p, x=0, y=40, z=0, w=330, rz=0, ry=0: obj(p, x, y, z, IMG('phone', w), rz=rz, ry=ry)
IM = lambda p, name, x=0, y=40, z=0, w=420, rz=0, ry=0: obj(p, x, y, z, IMG(name, w), rz=rz, ry=ry)

def HOOKW(p):
    return (PH(p + 'pa', -230, 60, 0, 320, -4) + PH(p + 'pb', 230, 60, 0, 320, 4)
            + IM(p + 'bo', 'bolt', -230, -240, 140, 140, -10) + IM(p + 'sn', 'snail', 230, -210, 140, 220))
def HOOKCHIPS(p, op=1):
    return [CHIPS(p + 'c1', '5 MIN', 130, 1330, bg=GRN, rot=-5, op=op), CHIPS(p + 'c2', 'LA SERA', 590, 1330, bg=RED, col='#fff', rot=4, op=op)]
HOOKTITLE = lambda i, static=True: KT(i, [('DUE', 0.0), ('ESTETISTE', 0.0, PURP)], static=static)

BUB = lambda text, w=760, h=200, bg='#fff', col=INK, size=46, tail='l': bubble(text, w=w, h=h, bg=bg, col=col, size=size, tail=tail)
XA, XB = xmark(560, RED, 56)
def SPIN(i, t=0.0, a=-180, d=0.42):
    return J(f'    tl.fromTo("#{i}", {{ rotationY: {a}, scale: 0.5 }}, {{ rotationY: 0, scale: 1, duration: {d}, ease: "back.out(1.7)" }}, {L(t)});\n')
def DROP(i, t=0.0):
    return J(f'    tl.fromTo("#{i}", {{ y: -900 }}, {{ y: 0, duration: 0.42, ease: "bounce.out" }}, {L(t)});\n')
def POPIN(i, t=0.0, s=0.2):
    return J(f'    tl.fromTo("#{i}", {{ scale: {s}, rotationZ: -20 }}, {{ scale: 1, rotationZ: 0, duration: 0.34, ease: "back.out(2.6)" }}, {L(t)});\n')
def FLOAT(i, t=0.3):
    return J(f'    tl.to("#{i}", {{ y: -26, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: 3 }}, {L(t)});\n')

# ================================================================ HOOK 0 - 10.04
S('r01', 'start', 'stessa', [
    WORLD('r01', HOOKW('a1'), [[0, OPEN], ['DUR', C(0, -250, 0, d=390, ry=-4, rx=-5), 'power2.out']]),
    VIG(), HOOKTITLE('a1-k'), *HOOKCHIPS('a1-'), ESEMPIO('a1-e', 0.0)],
    fx=[('whoosh-cinematic', 'start', 0.0, 0.5), ('impact-bass-1', 'start', 0.0, 0.5), ('notif', 'start', 0.3, 0.35)])

S('r02', 'stessa', 'messaggio', [
    WORLD('r02', PH('a2-a', -200, 40, 0, 300, -8) + PH('a2-b', 200, 40, 0, 300, 8),
          CK(ry0=26, ry1=-6, d0=720, d1=600)),
    SPIN('a2-a', 0.0, -120), SPIN('a2-b', 0.08, 120),
    VIG(), KT('a2-k', [('STESSA', 0.0), ('CITTÀ', 0.25, CYAN)])],
    fx=[('swipe', 'stessa', -0.05, 0.35), ('pop', 'stessa', 0.25, 0.3)])

Q = 'Quanto costa una pulizia del viso?'
S('r03', 'messaggio', 'quanto', [
    WORLD('r03', obj('a3-b1', -150, -60, 60, BUB(Q, 560, 190, size=40), rz=-4) + obj('a3-b2', 150, 160, 0, BUB(Q, 560, 190, size=40, tail='r'), rz=4),
          CK(ry0=-18, ry1=8, d0=700, d1=560), fl=False),
    POPIN('a3-b1', 0.0, 0.3), POPIN('a3-b2', 0.15, 0.3),
    VIG(), KT('a3-k', [('STESSO', 0.0), ('MESSAGGIO', 0.2, YEL)])],
    fx=[('notif', 'messaggio', 0.0, 0.4), ('notif', 'messaggio', 0.15, 0.3)])

S('r04', 'quanto', 'pulizia', [
    WORLD('r04', PH('a4-p', 0, 80, 0, 340) + obj('a4-b', 0, -120, 120, BUB(Q, 640, 200, size=44)),
          CK(ry0=16, ry1=-8, d0=640, d1=520), fl=False),
    POPIN('a4-b', 0.05, 0.3),
    VIG(), KT('a4-k', [('QUANTO', 0.0), ('COSTA?', 0.35, CYAN)])],
    fx=[('typing', 'quanto', 0.0, 0.3), ('pop', 'quanto', 0.35, 0.3)])

S('r05', 'pulizia', 'una', [
    WORLD('r05', IM('a5-s', 'spa', 0, 60, 0, 600), CK(ry0=-22, ry1=10, d0=700, d1=560)),
    DROP('a5-s', 0.0),
    VIG(), KT('a5-k', [('UNA PULIZIA', 0.0), ('DEL VISO', 0.4, PURP)])],
    fx=[('swoosh', 'pulizia', -0.05, 0.35), ('sparkle', 'pulizia', 0.35, 0.3)])

S('r06', 'una', 'cinque', [
    WORLD('r06', PH('a6-p', -60, 50, 0, 340, -6) + IM('a6-b', 'bolt', 230, -80, 160, 200, -12),
          CK(ry0=20, ry1=-6, d0=660, d1=540), fl=False),
    POPIN('a6-b', 0.3, 0.1),
    VIG(), KT('a6-k', [('UNA', 0.0), ('RISPONDE', 0.25)])],
    fx=[('whoosh', 'una', -0.05, 0.3), ('ping', 'una', 0.3, 0.35)], ground='w3g')

S('r07', 'cinque', 'laltra', [
    WORLD('r07', IM('a7-b', 'bolt', -230, 30, 0, 300, -10) + obj('a7-n', 170, 10, 120, extrude('5′', 300, GRN, '#0d5a26', layers=14, step=6)),
          CK(ry0=-26, ry1=8, d0=700, d1=560), fl=False),
    POPIN('a7-n', 0.0), J('    tl.fromTo("#a7-b", { x: -500, opacity: 0 }, { x: 0, opacity: 1, duration: 0.25, ease: "expo.out" }, 0);\n'),
    VIG(), KT('a7-k', [('DOPO', 0.0), ('5 MINUTI', 0.1, GRN)])],
    fx=[('ding', 'cinque', 0.0, 0.45), ('whoosh-short', 'cinque', 0.0, 0.3)], ground='w3g')

S('r08', 'laltra', 'indovina', [
    WORLD('r08', IM('a8-s', 'snail', 0, 60, 0, 520), CK(ry0=18, ry1=-6, d0=700, d1=600, ease='sine.inOut')),
    J('    tl.fromTo("#a8-s", { x: 260 }, { x: 0, duration: 1.2, ease: "power1.out" }, 0);\n'),
    VIG(), KT('a8-k', [("L'ALTRA", 0.0), ('LA SERA', '«sera»', RED)])],
    fx=[('swipe', 'laltra', -0.05, 0.3), ('thud', 'sera', 0.0, 0.4)], ground='w3r')

TROPHY_SIL = lambda p, x=0, y=40, z=-120, w=380: obj(p, x, y, z, f'<div class="g3" style="filter:brightness(0) drop-shadow(0 0 2px rgba(255,255,255,0.5))">{IMG("trophy", w, depth=0)}</div>')
S('r09', 'indovina', 'se', [
    WORLD('r09', TROPHY_SIL('a9-t') + obj('a9-q', 0, 40, 140, extrude('?', 520, YEL, '#7a5c00', layers=16, step=6)),
          CK(ry0=-30, ry1=14, d0=760, d1=560, ease='expo.out'), fl=False),
    J('    tl.fromTo("#a9-q", { rotationY: -200, scale: 0.4 }, { rotationY: 0, scale: 1, duration: 0.5, ease: "back.out(1.6)" }, 0);\n'
      '    tl.to("#a9-q", { rotationZ: 8, duration: 0.12, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.6);\n'),
    VIG(), KT('a9-k', [('INDOVINA', 0.0), ('CHI PRENDE', 0.45), ('LA CLIENTE', '«cliente0» - 0.2', YEL)])],
    fx=[('riser', 'indovina', 0.0, 0.3), ('glitch', 'indovina', 0.45, 0.3), ('hit', 'cliente0', -0.2, 0.35)])

# ================================================================ mid-roll CTA 10.04 - 14.08
DIM = ('<div style="position:absolute;inset:0;background:rgba(0,0,0,0.62)"></div>', '')
S('r10', 'se', 'video', [
    WORLD('r10', HOOKW('b1'), [[0, C(0, -250, 0, d=900, ry=12, rx=-6)], ['DUR', C(0, -250, 0, d=760, ry=-6, rx=-5), 'sine.inOut']]),
    DIM, SM('b1-s', 'se vuoi sapere', 330, 0.0), SM('b1-s2', 'come creo', 440, 0.6)],
    fx=[('swoosh', 'se', -0.05, 0.3), ('click-soft', 'se', 0.6, 0.3)])

S('r11', 'video', 'scrivi', [
    WORLD('r11', HOOKW('b2'), [[0, C(0, -250, 0, d=760, ry=-6, rx=-5)], ['DUR', C(0, -250, 0, d=680, ry=6, rx=-5), 'sine.inOut']]),
    DIM, SM('b2-s', 'questi video', 330, 0.0), BIG('b2-t', '3D', 430, 0.2, box='#fff', col=INK, size=120)],
    fx=[('pop', 'video', 0.2, 0.3)])

S('r12', 'scrivi', 'nel', [
    WORLD('r12', HOOKW('b3'), [[0, C(0, -250, 0, d=900, ry=8, rx=-5)], ['DUR', C(0, -250, 0, d=1000, ry=-8, rx=-5), 'none']]),
    DIM, SM('b3-s', 'scrivi nei commenti', 220, 0.0), BIG('b3-t', 'MOTION', 330, '«motion» - 0.05', box=RED, col='#fff', size=150),
    (commentbar('b3', 'MOTION', 640, dark=True).replace('border:4px solid #3a3a3c', 'border:4px solid #3a3a3c;background:#111'), commentbar_js('b3', '«motion» + 0.1', 0.07)),
    (keyboard('b3', 1230, dark=True), '    tl.fromTo("#b3-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);\n' + keys_js('b3', 'MOTION', '«motion» + 0.1', 0.07)
     + '    tl.fromTo("#b3-pub", { scale: 1 }, { scale: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, «motion» + 0.75);\n')],
    css=KBCSS, fx=[('swipe', 'scrivi', -0.1, 0.3), ('typing', 'motion', 0.1, 0.3), ('click', 'motion', 0.75, 0.4)])

# ================================================================ the study 14.08 - 35.2
S('r13', 'nel', 'harvard', [
    WORLD('r13', obj('c1-y', 0, 40, 0, extrude('2011', 300, '#fff', '#3a3a40', layers=16, step=6)),
          [[0, C(0, -210, 0, d=1300, ry=34, rx=-6)], [0.35, C(0, -210, 0, d=380, ry=-4, rx=-3), 'expo.out'], ['DUR', C(0, -210, 0, d=320, ry=-12, rx=-3), 'none']]),
    VIG(), KT('c1-k', [('NEL', 0.0), ('2011', 0.2, CYAN)])],
    fx=[('whoosh-cinematic', 'nel', -0.1, 0.35), ('thud', 'anno', 0.2, 0.4)])

COVER = flat(460, 600, f'<div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:44px 40px">'
                       f'<div style="font:900 64px/1.02 {UB};color:#fff;letter-spacing:-0.03em">HARVARD<br>BUSINESS<br>REVIEW</div>'
                       f'<div style="font:italic 400 54px/1 {SER};color:#ffd9de">studio del 2011</div></div>',
             'background:linear-gradient(160deg,#c8102e,#7a0f24);border-radius:20px;box-shadow:0 40px 80px rgba(0,0,0,0.6)')
S('r14', 'harvard', 'analizza', [
    WORLD('r14', obj('c2-c', 0, 60, 0, COVER), CK(ry0=-30, ry1=10, d0=680, d1=560), fl=False),
    SPIN('c2-c', 0.0, -160, 0.45),
    VIG(), KT('c2-k', [('HARVARD', 0.0, RED), ('BUSINESS REVIEW', 0.3)])],
    fx=[('cards', 'harvard', 0.0, 0.4), ('stamp', 'harvard', 0.3, 0.3)])

S('r15', 'analizza', 'duemila', [
    WORLD('r15', obj('c3-c', -60, 60, 0, COVER, rz=-6) + obj('c3-m', 130, 20, 160, magnifier(330)),
          CK(ry0=14, ry1=-8, d0=640, d1=540), fl=False),
    J('    tl.fromTo("#c3-m", { x: -260, y: 120 }, { x: 40, y: -40, duration: 0.85, ease: "power2.inOut" }, 0);\n'),
    VIG(), KT('c3-k', [('ANALIZZA', 0.0, YEL)])],
    fx=[('scan', 'analizza', 0.0, 0.4)])

NUM = flat(900, 220, f'<div style="text-align:center;font:900 200px/220px {UB};color:#fff;letter-spacing:-0.05em;white-space:nowrap">+<span id="c4-n">0</span></div>')
SHOPS = ''.join(obj(f'c4-b{k}', -440 + (k % 6) * 176, 300 - (k // 6) * 0, -200 - (k // 6) * 260, box(120, 120, 120, col='#2a2a30', side='#1a1a1e', top='#3a3a42', r=10)) for k in range(18))
S('r16', 'duemila', 'chi', [
    WORLD('r16', obj('c4-n0', 0, -40, 120, NUM) + SHOPS, CK(ry0=-16, ry1=12, d0=760, d1=620, rx=-10)),
    J('    count(tl, "#c4-n", 0, 2000, 0.0, 0.7);\n'
      + ''.join(f'    tl.fromTo("#c4-b{k}", {{ y: -700, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.3, ease: "bounce.out" }}, {0.05 + k * 0.035:.2f});\n' for k in range(18))),
    VIG(), KT('c4-k', [('AZIENDE', 0.25), ('AMERICANE', '«americane»', CYAN)])],
    fx=[('counter', 'duemila', 0.0, 0.4), ('tick', 'duemila', 0.3, 0.25), ('tick', 'duemila', 0.5, 0.25), ('pop', 'americane', 0.0, 0.3)])

S('r17', 'chi', 'quasi', [
    WORLD('r17', IM('d1-w', 'watch', 0, 60, 0, 440), CK(ry0=22, ry1=-10, d0=700, d1=560)),
    J('    tl.fromTo("#d1-w", { rotationZ: -40, scale: 0.5 }, { rotationZ: 0, scale: 1, duration: 0.4, ease: "back.out(2)" }, 0);\n'),
    VIG(), KT('d1-k', [('CHI RISPONDE', 0.0), ("ENTRO UN'ORA", '«entro»', GRN)])],
    fx=[('tick', 'chi', 0.0, 0.35), ('tick', 'chi', 0.3, 0.3), ('ding', 'entro', 0.0, 0.4)], ground='w3g')

S('r18', 'quasi', 'probabilita', [
    WORLD('r18', obj('d2-n', 0, 30, 0, extrude('7×', 460, GRN, '#0d5a26', layers=18, step=6)),
          [[0, C(0, -220, 0, d=1100, ry=-40, rx=-6)], [0.3, C(0, -220, 0, d=330, ry=-6, rx=-3), 'expo.out'], ['DUR', C(0, -220, 0, d=280, ry=8, rx=-3), 'none']], fl=False),
    VIG(), KT('d2-k', [('QUASI', 0.0), ('7 VOLTE', '«sette»', GRN)])],
    fx=[('whoosh-cinematic', 'quasi', -0.1, 0.35), ('impact-bass-1', 'sette', 0.0, 0.4)], ground='w3g')

S('r19', 'probabilita', 'parlare', [
    WORLD('r19', obj('d3-a', -170, 330, 0, bar(220, 90, 200, '#4a4a52', '#2a2a30', '#6a6a74', '1×')) + obj('d3-b', 170, 330, 0, bar(220, 630, 200, GRN, '#1a8a3a', '#7dffa4', '7×')),
          [[0, C(0, -40, 0, d=700, ry=-24, rx=-8)], ['DUR', C(0, -40, 0, d=560, ry=10, rx=-6), 'power2.out']]),
    J('    tl.fromTo("#d3-b", { scaleY: 0.14 }, { scaleY: 1, duration: 0.55, ease: "back.out(1.5)" }, 0.05);\n'),
    VIG(), KT('d3-k', [('PIÙ', 0.0), ('PROBABILITÀ', 0.2, GRN)])],
    fx=[('rev', 'probabilita', 0.0, 0.3), ('pop', 'probabilita', 0.5, 0.3)], ground='w3g')

CHATS = (obj('d4-m1', -110, -100, 80, BUB('Quanto costa?', 440, 130, size=40)) + obj('d4-m2', 120, 90, 120, BUB('Ciao! 45 €, vuoi venire sabato?', 560, 190, bg=GRN, size=40, tail='r')))
S('r20', 'parlare', 'cliente1', [
    WORLD('r20', PH('d4-p', 0, 60, -80, 360) + CHATS, CK(ry0=-14, ry1=10, d0=660, d1=540), fl=False),
    POPIN('d4-m1', 0.0, 0.3), POPIN('d4-m2', 0.45, 0.3),
    VIG(), KT('d4-k', [('DI PARLARE', 0.0), ('DAVVERO', 0.45, YEL)])],
    fx=[('notif', 'parlare', 0.0, 0.35), ('notif', 'parlare', 0.45, 0.35)])

S('r21', 'cliente1', 'rispetto', [
    WORLD('r21', obj('d5-a', -170, 140, 0, person('#8a8094', 300)) + obj('d5-b', 170, 140, 0, person(GRN, 300)) + obj('d5-ck', 170, -90, 60, flat(130, 130, CHECK.replace('width="64" height="64"', 'width="130" height="130"'))),
          CK(ry0=16, ry1=-8, d0=680, d1=560)),
    POPIN('d5-ck', 0.25, 0.1),
    VIG(), KT('d5-k', [('CON IL', 0.0), ('CLIENTE', 0.2, GRN)])],
    fx=[('pop', 'cliente1', 0.0, 0.3), ('ding', 'cliente1', 0.25, 0.35)], ground='w3g')

S('r22', 'rispetto', 'echi', [
    WORLD('r22', IM('d6-w', 'watch', 0, 60, 0, 400), CK(ry0=-20, ry1=10, d0=660, d1=560, ease='sine.inOut')),
    J('    tl.to("#d6-w", { rotationZ: 360, duration: 1.8, ease: "power2.inOut" }, 0);\n'),
    VIG(), KT('d6-k', [('RISPETTO A CHI', 0.0), ('RISPONDE', 0.5), ("UN'ORA DOPO", '«dopo» - 0.45', PURP)])],
    fx=[('swipe', 'rispetto', -0.05, 0.3), ('tick', 'rispetto', 0.5, 0.25), ('tick', 'rispetto', 0.9, 0.25), ('pop', 'dopo', -0.45, 0.3)])

S('r23', 'echi', 'piu', [
    WORLD('r23', IM('d7-s', 'snail', 0, 60, 0, 580), CK(ry0=22, ry1=-6, d0=720, d1=600, ease='sine.inOut')),
    J('    tl.fromTo("#d7-s", { x: 220 }, { x: -40, duration: 1.5, ease: "none" }, 0);\n'),
    VIG(), KT('d7-k', [('E CHI ASPETTA', 0.0), ('UN GIORNO?', '«giorno»', RED)])],
    fx=[('whoosh', 'echi', -0.05, 0.3), ('thud', 'giorno', 0.0, 0.4)], ground='w3r')

S('r24', 'piu', 'perche', [
    WORLD('r24', obj('d8-n', 0, 30, 0, extrude('60×', 400, RED, '#6e0f18', layers=18, step=6)),
          [[0, C(0, -220, 0, d=1100, ry=36, rx=-6)], [0.3, C(0, -220, 0, d=360, ry=4, rx=-3), 'expo.out'], ['DUR', C(0, -220, 0, d=310, ry=-10, rx=-3), 'none']], fl=False),
    J('    tl.fromTo("#d8-n", { rotationZ: 0 }, { rotationZ: -6, duration: 0.1, yoyo: true, repeat: 3, immediateRender: false }, «meno» - «piu»);\n'),
    VIG(), KT('d8-k', [('PIÙ DI 60 VOLTE', '«sessanta»'), ('MENO', '«meno»', RED)])],
    fx=[('whoosh-cinematic', 'piu', -0.1, 0.35), ('bass-drop', 'sessanta', 0.0, 0.4), ('glitch', 'meno', 0.0, 0.35)], ground='w3r')

S('r25', 'perche', 'scrive1', [
    WORLD('r25', obj('e1-q', 0, 30, 0, extrude('?', 420, '#fff', '#3a3a40', layers=14, step=6)), CK(ry0=-30, ry1=10, d0=700, d1=560, ease='expo.out'), fl=False),
    VIG(), KT('e1-k', [('PERCHÉ', 0.0, YEL)])],
    fx=[('swoosh', 'perche', -0.05, 0.35)])

S('r26', 'scrive1', 'scrive2', [
    WORLD('r26', PH('e2-p', 0, 60, 0, 360) + obj('e2-b', 0, -110, 120, BUB('Quanto costa?', 460, 130, size=42)),
          CK(ry0=16, ry1=-8, d0=640, d1=540), fl=False),
    POPIN('e2-b', 0.1, 0.3),
    VIG(), KT('e2-k', [('CHI TI SCRIVE', 0.0)])],
    fx=[('typing', 'scrive1', 0.0, 0.3), ('notif', 'scrive1', 0.4, 0.3)])

FAN = ''.join(PH(f'e3-p{k}', x, 80, z, 250, rz=r) for k, (x, z, r) in enumerate([(-320, -60, -10), (0, 40, 0), (320, -60, 10)]))
S('r27', 'scrive2', 'eil', [
    WORLD('r27', FAN + ''.join(obj(f'e3-n{k}', x, -150, 160, flat(70, 70, '', 'background:#ff3b30;border-radius:50%;box-shadow:0 0 30px #ff3b30')) for k, x in enumerate([-230, 90, 410])),
          CK(ry0=-18, ry1=10, d0=760, d1=620)),
    J(''.join(f'    tl.fromTo("#e3-p{k}", {{ y: 600, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.3, ease: "back.out(1.6)" }}, {k * 0.12:.2f});\n'
              f'    tl.fromTo("#e3-n{k}", {{ scale: 0 }}, {{ scale: 1, duration: 0.2, ease: "back.out(3)" }}, «altri» - «scrive2» + {k * 0.1:.2f});\n' for k in range(3))),
    VIG(), KT('e3-k', [('SCRIVE ANCHE', 0.0), ('AGLI ALTRI', '«altri»', RED)])],
    fx=[('cards', 'scrive2', 0.0, 0.35)] + [('notif', 'altri', k * 0.1, 0.25) for k in range(3)])

S('r28', 'eil', 'vince', [
    WORLD('r28', IM('e4-b', 'bolt', 0, 60, 0, 420, -8), CK(ry0=-24, ry1=12, d0=720, d1=540, ease='expo.out')),
    J('    tl.fromTo("#e4-b", { x: -900, rotationZ: -40 }, { x: 0, rotationZ: 0, duration: 0.3, ease: "expo.out" }, 0);\n'),
    VIG(), KT('e4-k', [('IL PRIMO', '«primo»', YEL), ('CHE RISPONDE BENE', '«bene» - 0.25')])],
    fx=[('whoosh-short', 'eil', 0.0, 0.35), ('hit', 'primo', 0.0, 0.3), ('pop', 'bene', -0.25, 0.3)])

S('r29', 'vince', 'quindi', [
    WORLD('r29', IM('e5-t', 'trophy', 0, 60, 0, 440), [[0, C(0, -190, 0, d=480, ry=-30, rx=-6)], ['DUR', C(0, -190, 0, d=300, ry=0, rx=-4), 'expo.out']]),
    J('    tl.fromTo("#e5-t", { y: 500, scale: 0.6 }, { y: 0, scale: 1, duration: 0.3, ease: "back.out(2)" }, 0);\n'),
    VIG(), KT('e5-k', [('VINCE', 0.0, GRN, 150)])],
    fx=[('cash', 'vince', 0.0, 0.45), ('sparkle', 'vince', 0.05, 0.3)], ground='w3g')

# ================================================================ what to do 35.2 - 45.6
S('r30', 'quindi', 'risposte', [
    WORLD('r30', PH('f1-p', 0, 60, 0, 360, 0, -10), CK(ry0=26, ry1=-8, d0=700, d1=560)),
    SPIN('f1-p', 0.0, -200, 0.45),
    VIG(), KT('f1-k', [('QUINDI', 0.0), ('PREPARA', '«prepara»', YEL)])],
    fx=[('swoosh', 'quindi', -0.05, 0.35), ('pop', 'prepara', 0.0, 0.3)])

ANS = ''.join(obj(f'f2-m{k}', 0, -150 + k * 170, 60 - k * 40, BUB(t, 620, 130, bg=c, size=38, tail='r')) for k, (t, c) in enumerate([('Prezzi: da 45 €', '#fff'), ('Aperti 9-19, lun-sab', GRN), ('Prenoti qui ↓', YEL)]))
S('r31', 'risposte', 'prezzi', [
    WORLD('r31', ANS, CK(y0=20, ry0=-16, ry1=10, d0=760, d1=620), fl=False),
    J(''.join(f'    tl.fromTo("#f2-m{k}", {{ x: 600, opacity: 0 }}, {{ x: 0, opacity: 1, duration: 0.25, ease: "back.out(1.6)" }}, {0.1 + k * 0.28:.2f});\n' for k in range(3))),
    VIG(), KT('f2-k', [('LE RISPOSTE', 0.0), ('ALLE DOMANDE', '«domande»'), ('DI SEMPRE', '«domande» + 0.45', CYAN)])],
    fx=[('notif', 'risposte', 0.1, 0.3), ('notif', 'risposte', 0.38, 0.3), ('notif', 'risposte', 0.66, 0.3)])

def QCHIPS(p, n, t_new):
    out = []
    for k, (txt, bg, x, y, r) in enumerate([('PREZZI', YEL, 110, 230, -4), ('ORARI', CYAN, 560, 330, 4), ('COME PRENOTARE', GRN, 80, 450, -3)][:n]):
        if k == n - 1: out.append(CHIP(f'{p}{k}', txt, x, y, t_new, bg=bg, col=INK, rot=r, size=64))
        else: out.append(CHIPS(f'{p}{k}', txt, x, y, bg=bg, rot=r, size=64))
    return out
for n, (sid, a, b, ry0, ry1) in enumerate([('r32', 'prezzi', 'orari', -14, -4), ('r33', 'orari', 'come', -4, 6), ('r34', 'come', 'metti', 6, 16)], 1):
    S(sid, a, b, [
        WORLD(sid, PH(f'f3{n}-p', 0, 90, 0, 360), [[0, C(0, -200, 0, d=400 - n * 30, ry=ry0, rx=-6)], ['DUR', C(0, -200, 0, d=370 - n * 30, ry=ry1, rx=-5), 'none']], fl=False),
        VIG(), *QCHIPS(f'f3{n}-c', n, 0.0)],
        fx=[('pop', a, 0.0, 0.4), ('key-press', a, 0.05, 0.3)])

S('r35', 'metti', 'ti', [
    WORLD('r35', PH('f4-p', -80, 60, 0, 340, -6) + IM('f4-b', 'bolt', 220, -60, 160, 180, 10), CK(ry0=18, ry1=-8, d0=660, d1=560), fl=False),
    POPIN('f4-b', 0.3, 0.1),
    VIG(), KT('f4-k', [('UN MESSAGGIO', 0.0), ('AUTOMATICO', '«automatico» - 0.2', PURP)])],
    fx=[('swipe', 'metti', -0.05, 0.3), ('ping', 'automatico', -0.2, 0.35)])

AUTO = BUB('Ciao! Ti rispondo entro 10 minuti.', 680, 200, bg=GRN, size=44, tail='r')
S('r36', 'ti', 'dieci', [
    WORLD('r36', PH('f5-p', 0, 80, -60, 360) + obj('f5-m', 0, -90, 120, AUTO), CK(ry0=-16, ry1=8, d0=660, d1=560), fl=False),
    POPIN('f5-m', 0.0, 0.3),
    VIG(), KT('f5-k', [('TI RISPONDO', 0.0)])],
    fx=[('notif', 'ti', 0.0, 0.4), ('typing', 'ti', 0.15, 0.25)], ground='w3g')

S('r37', 'dieci', 'tieni', [
    WORLD('r37', IM('f6-w', 'watch', -240, 60, 0, 330, -8) + obj('f6-n', 220, 30, 140, extrude('10′', 260, GRN, '#0d5a26', layers=14, step=6)),
          CK(ry0=20, ry1=-8, d0=700, d1=560), fl=False),
    POPIN('f6-n', 0.0),
    VIG(), KT('f6-k', [('ENTRO', 0.0), ('10 MINUTI', 0.1, GRN)])],
    fx=[('ding', 'dieci', 0.0, 0.4)], ground='w3g')

S('r38', 'tieni', 'ilc', [
    WORLD('r38', IM('f7-b', 'bell', 0, 60, 0, 460), CK(ry0=-20, ry1=10, d0=700, d1=560)),
    J('    tl.fromTo("#f7-b", { rotationZ: -16 }, { rotationZ: 16, duration: 0.09, yoyo: true, repeat: 9, ease: "sine.inOut" }, «notifiche» - «tieni»);\n'),
    VIG(), KT('f7-k', [('TIENI LE', 0.0), ('NOTIFICHE', '«notifiche»', YEL), ('ACCESE', '«notifiche» + 0.55')])],
    fx=[('whoosh', 'tieni', -0.05, 0.3), ('notif', 'notifiche', 0.0, 0.45), ('ding', 'notifiche', 0.5, 0.3)])

# ================================================================ the line 45.6 - 49.6
S('r39', 'ilc', 'non', [
    WORLD('r39', obj('g1-p', 0, 120, 0, person('#d9d9df', 360)), CK(ry0=14, ry1=-8, d0=680, d1=560)),
    J('    tl.fromTo("#g1-p", { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)" }, 0);\n'),
    VIG(), KT('g1-k', [('IL CLIENTE', 0.0)])],
    fx=[('swoosh', 'ilc', -0.05, 0.35)])

S('r40', 'non', 'sceglie2', [
    WORLD('r40', IM('g2-t', 'trophy', 0, 60, 0, 420) + obj('g2-x1', 0, 60, 120, XA, rz=40) + obj('g2-x2', 0, 60, 120, XB, rz=-40),
          CK(ry0=-18, ry1=8, d0=680, d1=560)),
    J('    tl.fromTo("#g2-x1", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, «migliore» - «non» + 0.1);\n'
      '    tl.fromTo("#g2-x2", { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "power3.out" }, «migliore» - «non» + 0.24);\n'),
    VIG(), KT('g2-k', [('NON SCEGLIE', 0.0), ('IL MIGLIORE', '«migliore»', RED)])],
    fx=[('glitch', 'non', 0.0, 0.3), ('stamp', 'migliore', 0.1, 0.4)], ground='w3r')

S('r41', 'sceglie2', 'risponde3', [
    WORLD('r41', IM('g3-b', 'bolt', 0, 60, 0, 380, -8), CK(ry0=22, ry1=-6, d0=700, d1=560, ease='expo.out')),
    J('    tl.fromTo("#g3-b", { y: -900 }, { y: 0, duration: 0.25, ease: "expo.out" }, 0);\n'),
    VIG(), KT('g3-k', [('SCEGLIE', 0.0), ('IL PRIMO', '«primo2»', YEL)])],
    fx=[('whoosh-short', 'sceglie2', 0.0, 0.35), ('hit', 'primo2', 0.0, 0.3)])

S('r42', 'risponde3', 'tu', [
    WORLD('r42', IM('g4-t', 'trophy', 0, 60, 0, 420), CK(ry0=-16, ry1=10, d0=660, d1=540)),
    J('    tl.fromTo("#g4-t", { y: 500, scale: 0.6 }, { y: 0, scale: 1, duration: 0.3, ease: "back.out(2)" }, 0.2);\n'),
    VIG(), KT('g4-k', [('CHE RISPONDE', 0.0), ('BENE', 0.3, GRN, 140)])],
    fx=[('cash', 'risponde3', 0.3, 0.4), ('sparkle', 'risponde3', 0.35, 0.3)], ground='w3g')

# ================================================================ question + loop 49.6 - END
S('r43', 'tu', 'scrivilo', [
    WORLD('r43', IM('h1-w', 'watch', 0, 60, 0, 420), CK(ry0=20, ry1=-10, d0=700, d1=560)),
    J('    tl.to("#h1-w", { rotationZ: -12, duration: 0.1, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.2);\n'),
    VIG(), KT('h1-k', [('TU IN QUANTO', 0.0), ('TEMPO', '«tempo»', YEL), ('RISPONDI?', '«tempo» + 0.4')])],
    fx=[('tick', 'tu', 0.0, 0.3), ('tick', 'tu', 0.3, 0.3), ('pop', 'tempo', 0.0, 0.3)])

S('r44', 'scrivilo', 'END', [
    WORLD('r44', HOOKW('h2'), [[0, C(0, -250, 0, d=900, ry=10, rx=-6)], ['DUR', OPEN, 'power2.inOut']]),
    ('<div id="h2-ov" style="position:absolute;inset:0;background:rgba(0,0,0,0.6)"></div>', '    tl.to("#h2-ov", { opacity: 0, duration: 0.25 }, DUR - 0.5);\n'),
    SM('h2-s', 'scrivilo nei commenti', 300, 0.0),
    (commentbar('h2', '10 MINUTI', 520, dark=True).replace('border:4px solid #3a3a3c', 'border:4px solid #3a3a3c;background:#111'), commentbar_js('h2', 0.25, 0.06)),
    J('    tl.to(["#h2-s", "#h2-bar"], { opacity: 0, y: -40, duration: 0.22, ease: "power2.in" }, DUR - 0.5);\n'),
    HOOKTITLE('h2-k', static=False), J('    tl.set("#h2-k-0, #h2-k-1", { opacity: 0 }, 0);\n'
                                       '    tl.fromTo(["#h2-k-0", "#h2-k-1"], { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1.14, duration: 0.2, ease: "power3.out", immediateRender: false }, DUR - 0.42);\n'),
    CHIP('h2-e', 'ESEMPIO', 60, 96, 'DUR - 0.4', bg='#fff', col=INK, rot=-5, size=34),
    *HOOKCHIPS('h2-', op=0), J('    tl.fromTo(["#h2-c1", "#h2-c2"], { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1.15, duration: 0.22, ease: "back.out(2)" }, DUR - 0.4);\n')],
    fx=[('swipe', 'scrivilo', -0.1, 0.3), ('typing', 'scrivilo', 0.25, 0.3), ('whoosh', 'END', -0.5, 0.3)])

BED = 0.07; ROOT = '#000'
