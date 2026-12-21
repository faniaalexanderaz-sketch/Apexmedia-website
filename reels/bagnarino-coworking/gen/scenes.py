# bagnarino-coworking v2: short conversion reel 9:16 for Bagnarino Coworking (hook on the problem, real space, price, what is included,
# booking, free cancellation, 4 desks, one CTA). No characters, ~50 spoken words, few quiet sounds.
# in the Bagnarino design: night/ink background, ochre grid and particles, Fraunces / Hanken Grotesk / IBM Plex Mono.
# Data checked on 2026-12-21 against https://bagnarinocoworking.it/api/impostazioni (it overrides bagnarino-coworking/config.js):
# half day 10, day 20, carnet 10 entries 180 (valid 3 months), flexible month 240, fixed desk 290, 4 desks,
# Mon-Fri on booking, free cancellation until 20:00 the day before, corso Lamarmora 46 Alessandria, WhatsApp 347 224 9457.
# Clay objects: Higgsfield images cut out (assets/obj). Real clips: Higgsfield image-to-video of the real photos (assets/video).
# Every text is HTML on top of the objects; nothing written is generated inside an image.
import sys, re, json
sys.path.insert(0, '.'); sys.path.insert(0, '../../apex-kit')
from kit import Reel
from times import T, WORDS

OCRA = '#C9973B'; CARTA = '#F1EBE0'; AVORIO = '#FAF6EE'; INK = '#1B2A3A'; NOTTE = '#111922'; ROSSO = '#B4302A'
FR = "'Fraunces'"; HK = "'Hanken Grotesk'"; MONO = "'IBM Plex Mono'"
THEME = '''
    @font-face { font-family: "Fraunces"; src: url("assets/fonts/fraunces-latin-standard-normal.woff2") format("woff2"); font-weight: 100 900; font-style: normal; }
    @font-face { font-family: "Fraunces"; src: url("assets/fonts/fraunces-latin-standard-italic.woff2") format("woff2"); font-weight: 100 900; font-style: italic; }
    @font-face { font-family: "Hanken Grotesk"; src: url("assets/fonts/hanken-grotesk-latin-wght-normal.woff2") format("woff2"); font-weight: 100 900; }
    @font-face { font-family: "IBM Plex Mono"; src: url("assets/fonts/ibm-plex-mono-latin-500-normal.woff2") format("woff2"); font-weight: 500; }
    .st.night { background: radial-gradient(120% 80% at 50% 36%, #1B2A3A 0%, #15212e 45%, #111922 100%); }
    .flr { position: absolute; left: -60%; right: -60%; top: 1080px; height: 1700px; transform: perspective(760px) rotateX(74deg); transform-origin: 50% 0;
      background-image: linear-gradient(rgba(201,151,59,0.15) 3px, transparent 3px), linear-gradient(90deg, rgba(201,151,59,0.15) 3px, transparent 3px);
      background-size: 150px 150px; -webkit-mask-image: linear-gradient(180deg, rgba(0,0,0,0) 0%, #000 35%, #000 100%); }
    .vig { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(110% 75% at 50% 42%, rgba(0,0,0,0) 55%, rgba(5,9,14,0.7) 100%); }
    .pt { position: absolute; border-radius: 50%; background: rgba(201,151,59,0.15); }
    .ob { position: absolute; transform-origin: 50% 85%; }
    .ob img { display: block; width: 100%; filter: drop-shadow(0 28px 26px rgba(0,0,0,0.5)); }
    .sh { position: absolute; height: 40px; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,0,0,0.45), rgba(0,0,0,0)); }
    .cap { position: absolute; left: 70px; right: 130px; top: 1310px; text-align: center; font: italic 400 62px/1.12 "Fraunces"; color: #FAF6EE; text-shadow: 0 4px 22px rgba(0,0,0,0.6); }
    .cap span { display: inline-block; margin: 0 0.12em; }
    .kw { position: absolute; left: 40px; right: 100px; top: 1420px; text-align: center; }
    .kw b { display: inline-block; padding: 14px 34px 18px; border-radius: 18px; font: 900 98px/1 "Hanken Grotesk"; letter-spacing: -0.02em; text-transform: uppercase; color: #1B2A3A; box-shadow: 0 18px 40px rgba(0,0,0,0.35); white-space: nowrap; }
    .lab { position: absolute; padding: 12px 22px; border-radius: 12px; font: 500 34px/1 "IBM Plex Mono"; letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap; }
    .tag { position: absolute; width: 400px; height: 250px; }
    .tag .str { position: absolute; left: 66px; bottom: 150px; width: 4px; height: 1400px; background: rgba(241,235,224,0.7); }
    .tag .bd { position: absolute; inset: 0; border-radius: 26px 26px 26px 26px; background: #FAF6EE; box-shadow: 0 24px 50px rgba(0,0,0,0.45); }
    .tag .hole { position: absolute; left: 50px; top: 84px; width: 36px; height: 36px; border-radius: 50%; background: #1B2A3A; box-shadow: inset 0 3px 6px rgba(0,0,0,0.5); }
    .tag .pr { position: absolute; left: 116px; right: 20px; top: 36px; font: 700 118px/1 "Fraunces"; color: #1B2A3A; letter-spacing: -0.03em; }
    .tag .lb { position: absolute; left: 118px; right: 16px; top: 172px; font: 500 26px/1.2 "IBM Plex Mono"; color: #1B2A3A; letter-spacing: 0.05em; text-transform: uppercase; }
    .frm { position: absolute; overflow: hidden; border-radius: 44px; border: 8px solid #FAF6EE; box-shadow: 0 40px 90px rgba(0,0,0,0.55); background: #000; }
    .frm video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .ttl { position: absolute; left: 60px; right: 60px; text-align: center; font: 600 88px/1.05 "Fraunces"; color: #FAF6EE; letter-spacing: -0.02em; }
    .ttl em { font-style: italic; color: #C9973B; }
    .day { position: absolute; width: 124px; height: 150px; border-radius: 20px; background: #FAF6EE; box-shadow: 0 14px 30px rgba(0,0,0,0.4); text-align: center; }
    .day i { display: block; font: 500 28px/1 "IBM Plex Mono"; font-style: normal; color: #1B2A3A; margin-top: 22px; letter-spacing: 0.06em; }
    .day u { position: absolute; left: 30px; top: 66px; width: 64px; height: 64px; border-radius: 50%; background: #C9973B; text-decoration: none; }
    .box { position: absolute; width: 150px; height: 150px; border-radius: 24px; background: rgba(250,246,238,0.12); border: 4px solid rgba(250,246,238,0.6); }
    .box i { position: absolute; inset: 10px; border-radius: 16px; background: #C9973B; }
    .box s { position: absolute; left: 0; right: 0; top: 46px; text-align: center; font: 700 58px/1 "Fraunces"; color: #1B2A3A; text-decoration: none; }
'''
R = Reel(T, THEME, grounds={'night': (' night', NOTTE)}, cycle=['N'])

def L(t):
    return t if isinstance(t, str) else '%.2f' % t

# ---------------------------------------------------------------- background: grid floor, vignette, floating particles
def BG(sid, seed=1):
    import random
    r = random.Random(seed); pts = ''; js = ''
    for k in range(26):
        s = r.choice([6, 8, 10, 14]); x = r.uniform(30, 1050); y = r.uniform(180, 1700)
        pts += f'<i class="pt" id="{sid}-p{k}" style="left:{x:.0f}px;top:{y:.0f}px;width:{s}px;height:{s}px"></i>'
        js += f'    tl.fromTo("#{sid}-p{k}", {{ y: 0, x: 0 }}, {{ y: {-r.uniform(40, 120):.0f}, x: {r.uniform(-30, 30):.0f}, duration: DUR, ease: "none" }}, 0);\n'
    return (f'<div class="flr" id="{sid}-fl"></div>{pts}<div class="vig"></div>',
            f'    tl.fromTo("#{sid}-fl", {{ backgroundPosition: "0px 0px" }}, {{ backgroundPosition: "0px 300px", duration: DUR, ease: "none" }}, 0);\n' + js)

# ---------------------------------------------------------------- captions: small italic line (words appear on the voice) + keyword block
FIX = {'co-working,': 'Coworking:', 'wifi': 'Wi-fi', 'Cambia': 'Cambi', 'intera,': 'intera.'}
def words_in(k0, k1):
    a, b = T[k0], T[k1]
    out = []
    ws = [w for w in WORDS if a - 0.05 <= w['start'] < b - 0.05]
    k = 0
    while k < len(ws):
        w = dict(ws[k]); tx = FIX.get(w['text'], w['text'])
        if w['text'] == 'la' and k + 1 < len(ws) and ws[k + 1]['text'].startswith('Marmora'):
            tx = 'Lamarmora'; k += 1
        out.append((tx, w['start'] - a)); k += 1
    return out

def CAP(sid, k0, k1, top=1310):
    ws = words_in(k0, k1)
    html = ''.join(f'<span id="{sid}-c{n}" style="opacity:0">{t}</span>' for n, (t, _) in enumerate(ws))
    js = ''.join(f'    tl.fromTo("#{sid}-c{n}", {{ opacity: 0, y: 18 }}, {{ opacity: 1, y: 0, duration: 0.14, ease: "power2.out" }}, {max(0.0, s):.2f});\n' for n, (_, s) in enumerate(ws))
    return f'<div class="cap" style="top:auto;bottom:{1920 - top - 80}px">{html}</div>', js

def KW(i, text, t, bg=OCRA, rot=-2, size=None, top=1420):
    st = f'font-size:{size}px;' if size else ''
    return (f'<div class="kw" id="{i}" style="top:{top}px;opacity:0"><b style="background:{bg};{st}transform:rotate({rot}deg)">{text}</b></div>',
            f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 1.7, rotation: -5 }}, {{ opacity: 1, scale: 1, rotation: 0, duration: 0.18, ease: "power4.in" }}, {L(t)});\n'
            f'    shake(tl, "#{i}", {L(t)} + 0.18, 10);\n')

# ---------------------------------------------------------------- clay objects: bounce in from 0 with overshoot, slow turn, hard cut out
def OBJ(i, f, cx, by, w, t=0.0, rot=(-3, 3), shadow=True, extra='', inner=''):
    """object image centred on cx, bottom at by, width w"""
    sh = f'<div class="sh" style="left:{cx - w * 0.42:.0f}px;top:{by - 26:.0f}px;width:{w * 0.84:.0f}px"></div>' if shadow else ''
    html = (sh + f'<div class="ob" id="{i}" style="left:{cx - w / 2:.0f}px;bottom:{1920 - by:.0f}px;width:{w}px;opacity:0;{extra}"><img src="assets/obj/{f}.png">{inner}</div>')
    js = (f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0 }}, {{ opacity: 1, scale: 1, duration: 0.42, ease: "back.out(2.4)" }}, {L(t)});\n'
          f'    tl.fromTo("#{i} img", {{ rotation: {rot[0]}, y: 0 }}, {{ rotation: {rot[1]}, y: -14, duration: DUR, ease: "sine.inOut" }}, 0);\n')
    return html, js

def LAB(i, text, x, y, t, bg=AVORIO, col=INK, rot=-3, size=34, center=False):
    pos = f'left:{x}px;' if not center else 'left:0;right:0;margin:auto;width:max-content;'
    return (f'<div class="lab" id="{i}" style="{pos}top:{y}px;background:{bg};color:{col};font-size:{size}px;transform:rotate({rot}deg);opacity:0">{text}</div>',
            f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.2 }}, {{ opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.6)" }}, {L(t)});\n')

def TAG(i, price, label, x, y, t, rot=-6):
    """ivory price tag hanging from a string: drops in and swings"""
    return (f'<div class="tag" id="{i}" style="left:{x}px;top:{y}px;transform-origin:68px -400px;opacity:0"><div class="str"></div><div class="bd"></div><div class="hole"></div>'
            f'<div class="pr">{price}</div><div class="lb">{label}</div></div>',
            f'    tl.fromTo("#{i}", {{ opacity: 0, y: -1200 }}, {{ opacity: 1, y: 0, duration: 0.34, ease: "back.out(1.3)" }}, {L(t)});\n'
            f'    tl.fromTo("#{i}", {{ rotation: {rot * 2.4} }}, {{ rotation: {rot}, duration: 1.1, ease: "elastic.out(1.2, 0.35)" }}, {L(t)} + 0.2);\n')

def FRAME(i, src, x, y, w, h, t, ms=0.0, push=(1.0, 1.08)):
    """a real clip inside a rounded frame that springs in"""
    return (f'<div class="frm" id="{i}" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;opacity:0"><video id="{i}-v" class="clip" src="assets/video/{src}.mp4" data-start="0" data-duration="__DUR__" data-media-start="{ms:.2f}" muted playsinline></video></div>',
            f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.55, rotation: -6 }}, {{ opacity: 1, scale: 1, rotation: -1.5, duration: 0.55, ease: "elastic.out(1, 0.55)" }}, {L(t)});\n'
            f'    tl.fromTo("#{i}-v", {{ scale: {push[0]} }}, {{ scale: {push[1]}, duration: DUR, ease: "none" }}, 0);\n')

def PHOTO(i, src, x, y, w, h, t, push=(1.0, 1.1), pos='50% 35%'):
    """a real photo inside the same rounded frame, with a slow push"""
    return (f'<div class="frm" id="{i}" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;opacity:0"><img id="{i}-v" src="assets/img/{src}.jpg" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:{pos};transform-origin:50% 10%"></div>',
            f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.55, rotation: -6 }}, {{ opacity: 1, scale: 1, rotation: -1.5, duration: 0.55, ease: "elastic.out(1, 0.55)" }}, {L(t)});\n'
            f'    tl.fromTo("#{i}-v", {{ scale: {push[0]} }}, {{ scale: {push[1]}, duration: DUR, ease: "none" }}, 0);\n')

def RAW(html, js=''):
    return html, js

def S(sid, k0, k1, parts, fx=(), cap=True, tin=None, tout=None, css='', seed=None, captop=1310):
    parts = [BG(sid, seed if seed is not None else len(R.SC) + 3)] + list(parts)
    if cap: parts.append(CAP(sid, k0, k1, captop))
    html = '\n'.join(p[0] for p in parts); js = ''.join(p[1] for p in parts)
    html = html.replace('__DUR__', '%.2f' % (T[k1] - T[k0]))
    R.add(sid, k0, k1, html, js, css=css, fx=list(fx), ground='night', cam=False, tin=tin, tout=tout)

def WEEK(p, top, on, t, closed=True):
    """LUN-DOM strip; on = list of day indexes that get an ochre dot (in order)"""
    names = ['LUN', 'MAR', 'MER', 'GIO', 'VEN', 'SAB', 'DOM']
    html = ''; js = ''
    for k, n in enumerate(names):
        x = 50 + k * 140
        off = closed and k >= 5
        html += (f'<div class="day" id="{p}-d{k}" style="left:{x}px;top:{top}px;{"opacity:0;background:rgba(250,246,238,0.25)" if off else "opacity:0"}"><i>{n}</i>'
                 + ('' if off else f'<u id="{p}-u{k}" style="transform:scale(0)"></u>') + '</div>')
        js += f'    tl.fromTo("#{p}-d{k}", {{ opacity: 0, y: 80 }}, {{ opacity: 1, y: 0, duration: 0.26, ease: "back.out(2)" }}, {L(t)} + {k * 0.04:.2f});\n'
    for n, (k, tk) in enumerate(on):
        js += f'    tl.fromTo("#{p}-u{k}", {{ scale: 0 }}, {{ scale: 1, duration: 0.22, ease: "back.out(3)" }}, {L(tk)});\n'
    return html, js

# ---------------------------------------------------------------- phone with the real site (screenshot of bagnarinocoworking.it taken on 2026-12-21)
def PHONE(i, x, y, w, t=0.0, rot=-3, tap=None):
    h = int(w * 2.05)
    html = (f'<div id="{i}" style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;border-radius:{int(w * 0.15)}px;background:#0c0f14;'
            f'box-shadow:0 50px 120px rgba(0,0,0,0.7), inset 0 0 0 3px #3a4250;opacity:0">'
            f'<div style="position:absolute;left:14px;right:14px;top:14px;bottom:14px;border-radius:{int(w * 0.13)}px;overflow:hidden;background:#111922">'
            f'<img src="assets/img/site-bagnarino.jpg" style="position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:50% 0">'
            + (f'<i id="{i}-tap" style="position:absolute;left:{tap[0] - 60}px;top:{tap[1] - 60}px;width:120px;height:120px;border-radius:50%;border:8px solid {AVORIO};background:rgba(250,246,238,0.25);opacity:0"></i>' if tap else '')
            + '</div></div>')
    js = f'    tl.fromTo("#{i}", {{ opacity: 0, y: 700, rotation: 9 }}, {{ opacity: 1, y: 0, rotation: {rot}, duration: 0.4, ease: "back.out(1.4)" }}, {L(t)});\n'
    if tap:
        js += (f'    tl.fromTo("#{i}-tap", {{ opacity: 0, scale: 1.6 }}, {{ opacity: 1, scale: 0.7, duration: 0.14, ease: "power2.in" }}, {L(tap[2])});\n'
               f'    tl.fromTo("#{i}-tap", {{ opacity: 1, scale: 0.7 }}, {{ opacity: 0, scale: 1.5, duration: 0.3, ease: "power2.out", immediateRender: false }}, {L(tap[2])} + 0.14);\n'
               f'    tl.fromTo("#{i}", {{ scale: 1 }}, {{ scale: 1.05, duration: 0.1, yoyo: true, repeat: 1, ease: "power2.out", immediateRender: false }}, {L(tap[2])} + 0.12);\n')
    return html, js

GLOW = RAW('<div style="position:absolute;left:90px;top:420px;width:900px;height:760px;border-radius:50%;background:radial-gradient(closest-side, rgba(201,151,59,0.30), rgba(201,151,59,0))"></div>')
SND = 0.14   # keyword click: quiet, one per scene

# ================================================================ 1. HOOK: do you work from home, in Alessandria? (keyword on screen from the first frames)
S('a01', 'start', 'incentro', [GLOW, OBJ('a-s', 'sofa', 540, 1130, 860, 0.0, rot=(-2, 2)),
    KW('a-k', 'LAVORI DA CASA?', 0.0, bg=OCRA, size=104, top=330),
    KW('a-k2', 'AD ALESSANDRIA', '«alessandria» - 0.08', bg=AVORIO, size=90, rot=2)],
    fx=[('pop', 'start', 0.0, 0.10), ('click-soft', 'alessandria', -0.08, SND)])
# ================================================================ 2. the real room: a desk ready for you, in the centre
S('b02', 'incentro', 'da10', [FRAME('b-v', 'sala', 90, 340, 900, 690, 0.0, push=(1.0, 1.1)),
    LAB('b-l', 'CORSO LAMARMORA 46 · IN CENTRO', 0, 236, 0.2, rot=-2, size=32, center=True),
    KW('b-k', 'SCRIVANIA PRONTA', '«scrivania» - 0.1', bg=OCRA, size=88)],
    fx=[('click-soft', 'scrivania', -0.1, SND)])
# ================================================================ 3. from 10 euro (half day)
S('c03', 'da10', 'venti', [OBJ('c-d', 'desk', 330, 1160, 520, 0.0, rot=(-3, 3)),
    TAG('c-t', '€10', 'MEZZA GIORNATA', 520, 520, 0.0, rot=5),
    KW('c-k', 'DA €10', '«dieci» - 0.1', bg=OCRA, size=128)],
    fx=[('ding', 'da10', 0.08, 0.07)])
# ================================================================ 4. 20 the full day
S('d04', 'venti', 'wifi', [TAG('d-t1', '€10', 'MEZZA GIORNATA', 110, 560, 0.0, rot=-6), TAG('d-t2', '€20', 'GIORNATA INTERA', 560, 700, 0.1, rot=5),
    KW('d-k', '€20 AL GIORNO', '«giornata» - 0.1', bg=AVORIO)],
    fx=[('click-soft', 'giornata', -0.1, SND)])
# ================================================================ 5. fibre wi-fi and prints included
S('e05', 'wifi', 'prenoti', [OBJ('e-r', 'router', 300, 880, 400, 0.0, rot=(-4, 4)), OBJ('e-p', 'printer', 750, 1170, 500, '«stampe» - 0.1', rot=(3, -3)),
    LAB('e-l1', 'WI-FI IN FIBRA', 130, 420, 0.12, bg=OCRA, rot=-4), LAB('e-l2', 'STAMPE E SCANSIONI', 500, 730, '«stampe»', rot=4, size=30),
    KW('e-k', 'TUTTO INCLUSO', '«incluse» - 0.1', bg=OCRA)],
    fx=[('pop', 'wifi', 0.0, 0.08), ('click-soft', 'incluse', -0.1, SND)])
# ================================================================ 6. book online (the real site), pay on site
S('f06', 'prenoti', 'cambi', [PHONE('f-ph', 280, 180, 520, 0.0, rot=-3, tap=(168, 666, '«online» - 0.12')),
    LAB('f-l', 'PRENOTI ONLINE', 60, 300, 0.2, bg=OCRA, rot=-5),
    KW('f-k', 'PAGHI IN SEDE', '«paghi» - 0.1', bg=AVORIO)],
    fx=[('click-soft', 'online', -0.02, 0.16), ('click-soft', 'paghi', -0.1, SND)])
# ================================================================ 7. changed your mind? free cancellation (until 20:00 the day before)
CLK = 540  # clock width; image 840x900, hub at (420, 508), face inner radius ~215
sc = CLK / 840
HANDS = (f'<div style="position:absolute;left:{420 * sc - 215 * sc:.0f}px;top:{508 * sc - 215 * sc:.0f}px;width:{430 * sc:.0f}px;height:{430 * sc:.0f}px;border-radius:50%;background:radial-gradient(circle at 45% 40%, #ece2cf, #e2d6bf)"></div>'
         f'<i id="g-h" style="position:absolute;left:{420 * sc - 9:.0f}px;top:{508 * sc - 120:.0f}px;width:18px;height:130px;border-radius:9px;background:{INK};transform-origin:9px 120px;transform:rotate(240deg)"></i>'
         f'<i id="g-m" style="position:absolute;left:{420 * sc - 6:.0f}px;top:{508 * sc - 165:.0f}px;width:12px;height:175px;border-radius:6px;background:{INK};transform-origin:6px 165px"></i>'
         f'<i style="position:absolute;left:{420 * sc - 16:.0f}px;top:{508 * sc - 16:.0f}px;width:32px;height:32px;border-radius:50%;background:{OCRA}"></i>')
S('g07', 'cambi', 'iposti', [OBJ('g-c', 'clock', 540, 1110, CLK, 0.0, inner=HANDS, rot=(-2, 2)),
    RAW('', '    tl.fromTo("#g-m", { rotation: -540 }, { rotation: 0, duration: 0.9, ease: "power3.out" }, 0.05);\n'),
    LAB('g-l', 'ENTRO LE 20:00 DEL GIORNO PRIMA', 0, 400, '«gratis» - 0.15', rot=-2, size=30, center=True),
    KW('g-k', 'DISDETTA GRATIS', '«disdici» - 0.1', bg=OCRA, size=90)],
    fx=[('tick', 'cambi', 0.1, 0.09), ('click-soft', 'disdici', -0.1, SND)])
# ================================================================ 8. only four desks
DESKS = [OBJ(f'h-d{k}', 'desk', 160 + k * 253, 1010 + (k % 2) * 30, 270, 0.07 * k, rot=((-1) ** k * 3, (-1) ** k * -3)) for k in range(4)]
NUMS = [LAB(f'h-n{k}', str(k + 1), 130 + k * 253, 570, 0.2 + k * 0.07, bg=OCRA if k % 2 else AVORIO, rot=(-1) ** k * 5, size=48) for k in range(4)]
S('h08', 'iposti', 'bagnarino', DESKS + NUMS + [KW('h-k', 'SOLO 4 POSTI', '«solo» - 0.1', bg=OCRA, size=112)],
    fx=[('click-soft', 'solo', -0.1, SND)])
# ================================================================ 9. Bagnarino Coworking: book from the link in bio (real entrance + real logo)
S('i09', 'bagnarino', 'close', [PHOTO('i-v', 'esterno', 90, 370, 900, 665, 0.0, push=(1.0, 1.06), pos='50% 3%'),
    RAW(f'<img id="i-logo" src="assets/img/logo-chiaro.svg" style="position:absolute;left:90px;top:200px;width:480px;opacity:0">',
        '    tl.fromTo("#i-logo", { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" }, 0.1);\n'),
    TAG('i-t', '€10', 'DA · MEZZA GIORNATA', 600, 880, 0.5, rot=-5),
    KW('i-k', 'LINK IN BIO', '«link» - 0.15', bg=OCRA, size=110)],
    fx=[('click-soft', 'link', -0.15, SND)])
# ================================================================ close (still): logo, address, CTA, WhatsApp
S('j10', 'close', 'END', [
    RAW(f'<img id="j-logo" src="assets/img/logo-chiaro.svg" style="position:absolute;left:140px;top:560px;width:800px">'
        f'<div style="position:absolute;left:0;right:0;top:880px;text-align:center;font:500 36px/1 {MONO};letter-spacing:0.08em;color:{CARTA}">CORSO LAMARMORA 46 · ALESSANDRIA</div>'
        f'<div style="position:absolute;left:0;right:0;top:980px;text-align:center"><b style="display:inline-block;padding:18px 40px 22px;border-radius:18px;background:{OCRA};color:{INK};font:900 70px/1 {HK};letter-spacing:-0.01em">Prenota dal link in bio</b></div>'
        f'<div style="position:absolute;left:0;right:0;top:1150px;text-align:center;font:500 40px/1 {MONO};color:{AVORIO};letter-spacing:0.04em">WhatsApp 347 224 9457</div>',
        '    tl.fromTo("#j-logo", { scale: 0.92 }, { scale: 1, duration: 0.4, ease: "back.out(2)" }, 0);\n')],
    fx=[('ding', 'close', 0.0, 0.06)], cap=False, seed=99)

BED = 0.13; ROOT = NOTTE
