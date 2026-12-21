# bagnarino-coworking: reel 9:16 for Bagnarino Coworking, same storytelling as apex-regalo-mg (two people compared),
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
FIX = {'Co-Working.': 'Coworking.', 'Wi-Fi': 'wi-fi', 'Carneda': 'Carnet da', 'Eogni': 'E ogni', 'la': 'la'}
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

# ================================================================ 1. two freelancers (hook: motion + keyword in the first 2 s)
S('b01', 'start', 'marco', [OBJ('a-d1', 'desk', 290, 1060, 440, 0.0), OBJ('a-d2', 'desk', 790, 1060, 440, 0.12, rot=(3, -3)),
    LAB('a-m', 'MARCO', 200, 540, 0.3, rot=-4), LAB('a-l', 'LUCA', 720, 540, 0.42, bg=OCRA, rot=4),
    KW('a-k', 'STESSO LAVORO', 0.35, bg=OCRA, size=92)],
    fx=[('pop', 'start', 0.0, 0.5), ('pop', 'start', 0.12, 0.45), ('click', 'start', 0.3, 0.35), ('click', 'start', 0.42, 0.35), ('hit', 'start', 0.35, 0.3)])
# ================================================================ 2. Marco rents an office
S('b02', 'marco', 'contratto', [OBJ('b-o', 'office', 540, 1120, 560, 0.0),
    LAB('b-m', 'MARCO', 0, 400, 0.1, rot=-3, center=True), KW('b-k', 'UFFICIO', '«ufficio» - 0.1', bg=AVORIO, size=110)],
    fx=[('pop', 'marco', 0.0, 0.5), ('click', 'marco', 0.1, 0.3), ('thud', 'ufficio', -0.1, 0.35)])
# ================================================================ 3. fixed costs: sheets fall one on the other
S('b03', 'contratto', 'emese', [OBJ('c-b', 'bills', 540, 1130, 560, 0.0),
    LAB('c-1', 'CONTRATTO', 120, 430, 0.05, rot=-6), LAB('c-2', 'BOLLETTE', 600, 500, '«bollette» - 0.1', bg=OCRA, rot=5),
    LAB('c-3', 'INTERNET', 140, 640, '«internet» - 0.1', rot=4), LAB('c-4', 'STAMPANTE', 590, 720, '«stampante» - 0.1', bg=OCRA, rot=-4),
    RAW('', '    tl.fromTo("#c-b img", { y: -500 }, { y: 0, duration: 0.3, ease: "bounce.out", immediateRender: false }, «bollette» - 0.1);\n'
            '    tl.fromTo("#c-b img", { y: -400 }, { y: 0, duration: 0.3, ease: "bounce.out", immediateRender: false }, «internet» - 0.1);\n'
            '    tl.fromTo("#c-b img", { y: -400 }, { y: 0, duration: 0.3, ease: "bounce.out", immediateRender: false }, «stampante» - 0.1);\n'),
    KW('c-k', 'COSTI FISSI', '«bollette» + 0.25', bg=OCRA)],
    fx=[('flutter', 'contratto', 0.0, 0.4), ('flutter', 'bollette', -0.1, 0.4), ('flutter', 'internet', -0.1, 0.4), ('flutter', 'stampante', -0.1, 0.4), ('hit', 'bollette', 0.25, 0.3)])
# ================================================================ 4. the month he works away: pays anyway
COINS = ''.join(f'<img id="d-c{k}" src="assets/obj/coins.png" style="position:absolute;left:{470 + (k % 2) * 60}px;top:820px;width:150px;opacity:0">' for k in range(5))
CJ = ''.join(f'    tl.fromTo("#d-c{k}", {{ opacity: 0, x: 0, y: 0, scale: 0.4, rotation: 0 }}, {{ opacity: 1, x: {(-1) ** k * (180 + k * 50)}, y: {-260 - k * 40}, scale: 1, rotation: {(-1) ** k * 40}, duration: 0.5, ease: "power2.out" }}, «paga» - 0.2 + {k * 0.09:.2f});\n'
             f'    tl.to("#d-c{k}", {{ opacity: 0, duration: 0.1 }}, «paga» + 0.4 + {k * 0.09:.2f});\n' for k in range(5))
PAGES = ''.join(f'<div id="d-pg{k}" style="position:absolute;left:376px;top:560px;width:300px;height:330px;border-radius:10px 10px 18px 18px;background:#FAF6EE;transform-origin:50% 0;'
                f'font:700 150px/330px {FR};color:{INK};text-align:center;box-shadow:0 6px 14px rgba(0,0,0,0.12)">{n}</div>' for k, n in enumerate(['3', '2', '1']))
PJ = ''.join(f'    tl.to("#d-pg{k}", {{ rotationX: 100, opacity: 0, duration: 0.2, ease: "power2.in" }}, {0.35 + k * 0.32:.2f});\n' for k in range(2))
S('b04', 'emese', 'luca', [OBJ('d-cal', 'calendar', 520, 1100, 470, 0.0, rot=(-2, 2)),
    RAW(f'<div id="d-pw" style="position:absolute;inset:0;opacity:0">{PAGES}</div>' + COINS,
        '    tl.fromTo("#d-pw", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.42, ease: "back.out(2.4)", transformOrigin: "520px 900px" }, 0.0);\n' + PJ + CJ),
    LAB('d-l', 'MESE FUORI', 0, 400, 0.15, rot=3, center=True),
    KW('d-k', 'PAGA LO STESSO', '«paga» - 0.1', bg=AVORIO, size=90)],
    fx=[('pop', 'emese', 0.0, 0.45), ('flutter', 'emese', 0.35, 0.3), ('flutter', 'emese', 0.67, 0.3), ('cash', 'paga', -0.2, 0.55)])
# ================================================================ 5. Luca books at Bagnarino (clay facade, then the real entrance)
SIGN = f'<div style="position:absolute;left:12%;right:24%;top:9%;padding:8px 0;background:{INK};color:{CARTA};font:700 30px/1 {FR};letter-spacing:0.08em;text-align:center;border-radius:6px">BAGNARINO S.R.L.</div>'
S('b05', 'luca', 'bagnarino', [OBJ('e-f', 'facade', 540, 1150, 620, 0.0, inner=SIGN, rot=(-2, 2)),
    LAB('e-l', 'LUCA', 0, 380, 0.1, bg=OCRA, rot=-3, center=True)],
    fx=[('swoosh', 'luca', -0.05, 0.35), ('pop', 'luca', 0.0, 0.5), ('click', 'luca', 0.1, 0.3)])
S('b06', 'bagnarino', 'incentro', [FRAME('f-v', 'esterno', 110, 330, 860, 860, 0.0, push=(1.0, 1.1)),
    KW('f-k', 'BAGNARINO', 0.12, bg=OCRA, size=112)],
    fx=[('swipe', 'bagnarino', -0.1, 0.4), ('hit', 'bagnarino', 0.12, 0.3)])
# ================================================================ 6. in the centre, corso Lamarmora 46 (pin on the facade)
PIN = (f'<div id="g-pin" style="position:absolute;left:470px;top:330px;width:140px;height:190px;opacity:0">'
       f'<svg viewBox="0 0 140 190" width="140" height="190"><path d="M70 186 C40 140 6 104 6 66 A64 64 0 0 1 134 66 C134 104 100 140 70 186Z" fill="{OCRA}"/><circle cx="70" cy="66" r="26" fill="{INK}"/></svg></div>')
S('g07', 'incentro', 'mezza', [OBJ('g-f', 'facade', 540, 1150, 540, 0.0, inner=SIGN.replace('30px', '26px'), rot=(2, -2)),
    RAW(PIN, '    tl.fromTo("#g-pin", { opacity: 0, y: -700 }, { opacity: 1, y: 0, duration: 0.4, ease: "bounce.out" }, «corso» - 0.35);\n'),
    LAB('g-a', 'CORSO LAMARMORA 46 · ALESSANDRIA', 0, 250, '«corso» + 0.1', rot=-2, size=30, center=True),
    KW('g-k', 'CORSO LAMARMORA', '«corso» - 0.05', bg=AVORIO, size=86)],
    fx=[('pop', 'incentro', 0.0, 0.45), ('thud', 'corso', -0.05, 0.4), ('click', 'corso', 0.1, 0.3)])
# ================================================================ 7. half day 10, day 20
S('h08', 'mezza', 'scrivania', [TAG('h-t1', '€10', 'MEZZA GIORNATA', 120, 600, '«mezza» + 0.1', rot=-6), TAG('h-t2', '€20', 'GIORNATA INTERA', 560, 700, '«giornata2» - 0.2', rot=5),
    KW('h-k', '€20 AL GIORNO', '«venti» - 0.1', bg=OCRA)],
    fx=[('swipe', 'mezza', 0.05, 0.35), ('clink', 'mezza', 0.4, 0.4), ('swipe', 'giornata2', -0.25, 0.35), ('clink', 'giornata2', 0.1, 0.4), ('hit', 'venti', -0.1, 0.3)])
# ================================================================ 8. ready desk, fibre wi-fi, prints included (+ real print corner)
S('i09', 'scrivania', 'incluse', [OBJ('i-d', 'desk', 540, 760, 470, 0.0), OBJ('i-r', 'router', 280, 1160, 300, '«wifi» - 0.1', rot=(-4, 4)),
    OBJ('i-p', 'printer', 790, 1180, 380, '«stampe» - 0.1', rot=(3, -3)),
    LAB('i-l1', 'SCRIVANIA PRONTA', 0, 270, 0.15, center=True, rot=-2), LAB('i-l2', 'WI-FI IN FIBRA', 110, 890, '«wifi»', bg=OCRA, rot=-4),
    LAB('i-l3', 'STAMPE E SCANSIONI', 520, 900, '«stampe»', rot=4, size=30)],
    fx=[('pop', 'scrivania', 0.0, 0.45), ('pop', 'wifi', -0.1, 0.45), ('ping', 'wifi', 0.1, 0.3), ('pop', 'stampe', -0.1, 0.45)])
S('i10', 'incluse', 'viene', [FRAME('j-v', 'stampa', 90, 360, 900, 680, 0.0, push=(1.0, 1.1)),
    KW('j-k', 'TUTTO INCLUSO', '«incluse» + 0.4', bg=OCRA)],
    fx=[('swipe', 'incluse', -0.1, 0.4), ('hit', 'incluse', 0.4, 0.3)], cap=True)
# ================================================================ 9. twice a week: carnet 10 entries 180
S('k11', 'viene', 'carnet', [WEEK('k', 640, [(1, '«volte» - 0.1'), (3, '«volte» + 0.15')], 0.0),
    LAB('k-l', '2 VOLTE A SETTIMANA', 0, 430, 0.2, center=True, rot=-2)],
    fx=[('pop', 'viene', 0.0, 0.4), ('click', 'volte', -0.1, 0.4), ('click', 'volte', 0.15, 0.4)])
BOX = ''.join(f'<div class="box" id="l-b{k}" style="left:{110 + (k % 5) * 176}px;top:{380 + (k // 5) * 176}px;opacity:0"><i id="l-f{k}" style="transform:scale(0)"></i><s id="l-n{k}" style="opacity:0">{k + 1}</s></div>' for k in range(10))
BJ = ''.join(f'    tl.fromTo("#l-b{k}", {{ opacity: 0, scale: 0.3 }}, {{ opacity: 1, scale: 1, duration: 0.24, ease: "back.out(2.4)" }}, {k * 0.03:.2f});\n'
             f'    tl.fromTo("#l-f{k}", {{ scale: 0 }}, {{ scale: 1, duration: 0.14, ease: "back.out(2.6)" }}, «ingressi» - 0.45 + {k * 0.075:.2f});\n'
             f'    tl.fromTo("#l-n{k}", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.1 }}, «ingressi» - 0.45 + {k * 0.075:.2f});\n' for k in range(10))
S('l12', 'carnet', 'quasi', [RAW(BOX, BJ),
    TAG('l-t', '€180', 'CARNET 10 INGRESSI', 340, 800, '«c180» - 0.25', rot=-4),
    LAB('l-v', 'VALIDO 3 MESI', 650, 1110, '«c180» + 0.2', bg=OCRA, rot=5, size=28),
    KW('l-k', '€18 AL GIORNO', '«c180» + 0.4', bg=AVORIO)],
    fx=[('tick', 'carnet', 0.1, 0.3)] + [('tick', 'ingressi', -0.45 + k * 0.075, 0.25) for k in range(0, 10, 2)] + [('clink', 'c180', -0.1, 0.45), ('hit', 'c180', 0.4, 0.3)])
# ================================================================ 10. almost every day: flexible month 240
S('m13', 'quasi', 'mese', [WEEK('m', 640, [(k, f'«quasi» + {0.15 + k * 0.12:.2f}') for k in range(5)], 0.0),
    LAB('m-l', 'QUASI TUTTI I GIORNI', 0, 430, 0.1, center=True, rot=2)],
    fx=[('pop', 'quasi', 0.0, 0.4)] + [('click', 'quasi', 0.15 + k * 0.12, 0.3) for k in range(5)])
S('m14', 'mese', 'vuole', [OBJ('n-d', 'desk', 300, 1130, 400, 0.0, rot=(-3, 3)),
    TAG('n-t', '€240', 'AL MESE', 520, 560, '«m240» - 0.25', rot=5),
    KW('n-k', 'MESE FLESSIBILE', 0.1, bg=OCRA, size=88)],
    fx=[('pop', 'mese', 0.0, 0.4), ('hit', 'mese', 0.1, 0.3), ('clink', 'm240', -0.1, 0.45)])
# ================================================================ 11. always the same desk: fixed desk 290
S('o15', 'vuole', 'postazione', [OBJ('o-d', 'deskfix', 540, 1150, 640, 0.0),
    LAB('o-l', 'SEMPRE LA SUA', 0, 360, '«sua» - 0.1', bg=OCRA, rot=-3, center=True),
    LAB('o-c', 'CASSETTIERA', 150, 1180, '«sua» + 0.2', rot=4, size=28)],
    fx=[('pop', 'vuole', 0.0, 0.45), ('click', 'sua', -0.1, 0.3), ('click', 'sua', 0.2, 0.3)])
S('o16', 'postazione', 'se', [OBJ('p-d', 'deskfix', 320, 1150, 470, 0.0, rot=(3, -3)),
    TAG('p-t', '€290', 'AL MESE', 560, 560, '«m290» - 0.25', rot=-5),
    KW('p-k', 'POSTAZIONE FISSA', 0.1, bg=AVORIO, size=84)],
    fx=[('pop', 'postazione', 0.0, 0.4), ('hit', 'postazione', 0.1, 0.3), ('clink', 'm290', -0.1, 0.45)])
# ================================================================ 12. free cancellation until 20:00 the day before
CLK = 560  # clock width; image 840x900, hub at (420, 508), face inner radius ~215
sc = CLK / 840
HANDS = (f'<div style="position:absolute;left:{420 * sc - 215 * sc:.0f}px;top:{508 * sc - 215 * sc:.0f}px;width:{430 * sc:.0f}px;height:{430 * sc:.0f}px;border-radius:50%;background:radial-gradient(circle at 45% 40%, #ece2cf, #e2d6bf)"></div>'
         f'<i id="q-h" style="position:absolute;left:{420 * sc - 9:.0f}px;top:{508 * sc - 120:.0f}px;width:18px;height:130px;border-radius:9px;background:{INK};transform-origin:9px 120px;transform:rotate(300deg)"></i>'
         f'<i id="q-m" style="position:absolute;left:{420 * sc - 6:.0f}px;top:{508 * sc - 170:.0f}px;width:12px;height:180px;border-radius:6px;background:{INK};transform-origin:6px 170px"></i>'
         f'<i style="position:absolute;left:{420 * sc - 16:.0f}px;top:{508 * sc - 16:.0f}px;width:32px;height:32px;border-radius:50%;background:{OCRA}"></i>')
S('q17', 'se', 'eogni', [OBJ('q-c', 'clock', 540, 1120, CLK, 0.0, inner=HANDS, rot=(-2, 2)),
    RAW('', '    tl.fromTo("#q-m", { rotation: -720 }, { rotation: 0, duration: 1.2, ease: "power3.out" }, «disdice» - 0.6);\n'
            '    tl.fromTo("#q-h", { rotation: 240 }, { rotation: 240, duration: 0.01 }, 0);\n    tl.to("#q-h", { rotation: 240, duration: 0.01 }, «disdice»);\n'),
    LAB('q-l', 'ENTRO LE 20:00 DEL GIORNO PRIMA', 0, 360, '«venti2» - 0.1', rot=-2, size=30, center=True),
    KW('q-k', 'DISDETTA GRATIS', '«disdice» - 0.05', bg=OCRA, size=90)],
    fx=[('pop', 'se', 0.0, 0.45), ('tick', 'disdice', -0.6, 0.3), ('tick', 'disdice', -0.3, 0.3), ('ding', 'venti2', -0.1, 0.35)])
# ================================================================ 13. every 10 days the 11th is a gift (Bagnarino Card, red stamps)
CW = 820; cs = CW / 900
HOLES = [(156, 309), (297, 294), (438, 267), (579, 237), (717, 207), (192, 459), (330, 438), (471, 411), (612, 381), (750, 351)]
ST = ''.join(f'<i id="r-s{k}" style="position:absolute;left:{x * cs - 46:.0f}px;top:{y * cs - 46:.0f}px;width:92px;height:92px;border-radius:50%;background:{ROSSO};opacity:0;'
             f'box-shadow:inset 0 0 0 6px rgba(250,246,238,0.35);font:700 46px/92px {FR};font-style:normal;color:{AVORIO};text-align:center">B</i>' for k, (x, y) in enumerate(HOLES))
SJ = ''.join(f'    tl.fromTo("#r-s{k}", {{ opacity: 0, scale: 2.2, rotation: -30 }}, {{ opacity: 0.95, scale: 1, rotation: {(-1) ** k * 8}, duration: 0.12, ease: "power4.in" }}, «dieci2» - 0.15 + {k * 0.1:.2f});\n' for k in range(10))
S('r18', 'eogni', 'leposti', [OBJ('r-c', 'card', 540, 1080, CW, 0.0, inner=ST, rot=(-2, 1)), RAW('', SJ),
    LAB('r-n', 'BAGNARINO CARD', 0, 380, 0.1, rot=-2, center=True),
    RAW(f'<div id="r-g" class="lab" style="left:620px;top:1110px;background:{ROSSO};color:{AVORIO};font-size:40px;transform:rotate(-6deg);opacity:0">11ª IN REGALO</div>',
        '    tl.fromTo("#r-g", { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.6)" }, «undicesima» - 0.05);\n'),
    KW('r-k', 'IN REGALO', '«regalo» - 0.1', bg=AVORIO, size=110)],
    fx=[('pop', 'eogni', 0.0, 0.45)] + [('stamp', 'dieci2', -0.15 + k * 0.1, 0.22) for k in range(0, 10, 2)] + [('sparkle', 'undicesima', -0.05, 0.4), ('hit', 'regalo', -0.1, 0.3)])
# ================================================================ 14. four desks, Monday to Friday on booking
DESKS = [OBJ(f's-d{k}', 'desk', 160 + k * 253, 1010 + (k % 2) * 30, 270, 0.08 * k, rot=((-1) ** k * 3, (-1) ** k * -3)) for k in range(4)]
NUMS = [LAB(f's-n{k}', str(k + 1), 130 + k * 253, 560, f'«postazioni» + {k * 0.12:.2f}', bg=OCRA if k % 2 else AVORIO, rot=(-1) ** k * 5, size=48) for k in range(4)]
S('s19', 'leposti', 'dal', DESKS + NUMS + [KW('s-k', '4 POSTAZIONI', '«quattro» - 0.1', bg=OCRA)],
    fx=[('pop', 'leposti', 0.08 * k, 0.4) for k in range(4)] + [('click', 'postazioni', k * 0.12, 0.3) for k in range(4)] + [('hit', 'quattro', -0.1, 0.3)])
S('t20', 'dal', 'marco2', [WEEK('t', 600, [(k, f'«dal» + {0.15 + k * 0.1:.2f}') for k in range(5)], 0.0),
    RAW(f'<div id="t-c" class="lab" style="left:745px;top:790px;background:rgba(250,246,238,0.18);color:{CARTA};font-size:26px;opacity:0">CHIUSO</div>',
        '    tl.fromTo("#t-c", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.6);\n'),
    LAB('t-l', 'SU PRENOTAZIONE', 0, 420, '«prenotazione» - 0.1', bg=OCRA, rot=-2, center=True),
    KW('t-k', 'LUN - VEN', 0.2, bg=AVORIO, size=110)],
    fx=[('pop', 'dal', 0.0, 0.4)] + [('click', 'dal', 0.15 + k * 0.1, 0.25) for k in range(5)] + [('ding', 'prenotazione', -0.1, 0.3)])
# ================================================================ 15. split: Marco pays even when he is away, Luca only the days he works
SPLIT = (f'<div style="position:absolute;left:538px;top:300px;width:4px;height:830px;background:rgba(201,151,59,0.5)"></div>')
MC = ''.join(f'<img id="u-mc{k}" src="assets/obj/coins.png" style="position:absolute;left:{60 + k * 90}px;top:955px;width:100px;opacity:0">' for k in range(5))
LC = ''.join(f'<img id="u-lc{k}" src="assets/obj/coins.png" style="position:absolute;left:{640 + k * 130}px;top:955px;width:100px;opacity:0">' for k in range(2))
UJ = (''.join(f'    tl.fromTo("#u-mc{k}", {{ opacity: 0, y: -300 }}, {{ opacity: 1, y: 0, duration: 0.3, ease: "bounce.out" }}, 0.35 + {k * 0.14:.2f});\n' for k in range(5))
      + ''.join(f'    tl.fromTo("#u-lc{k}", {{ opacity: 0, y: -300 }}, {{ opacity: 1, y: 0, duration: 0.3, ease: "bounce.out" }}, «luca2» + 0.6 + {k * 0.3:.2f});\n' for k in range(2)))
S('u21', 'marco2', 'prenotaf', [RAW(SPLIT), OBJ('u-o', 'office', 270, 885, 380, 0.0), OBJ('u-d', 'desk', 810, 885, 400, '«luca2» - 0.05', rot=(3, -3)),
    LAB('u-m', 'MARCO', 170, 310, 0.05, rot=-3), LAB('u-l', 'LUCA', 740, 310, '«luca2»', bg=OCRA, rot=3),
    LAB('u-m2', 'ANCHE QUANDO NON C\'È', 40, 1070, '«quando» - 0.1', rot=-2, size=24),
    LAB('u-l2', 'SOLO I GIORNI CHE LAVORA', 570, 1070, '«giorni» - 0.1', bg=OCRA, rot=2, size=24),
    RAW(MC + LC, UJ),
    KW('u-k', 'SOLO QUANDO LAVORI', '«solo» - 0.1', bg=OCRA, size=78)],
    fx=[('pop', 'marco2', 0.0, 0.45)] + [('clink', 'marco2', 0.35 + k * 0.14, 0.22) for k in range(5)] + [('pop', 'luca2', -0.05, 0.45), ('clink', 'luca2', 0.6, 0.3), ('clink', 'luca2', 0.9, 0.3), ('hit', 'solo', -0.1, 0.3)], captop=1290)
# ================================================================ 16. book your desk from the link in bio (real room + logo + "Da €10")
S('v22', 'prenotaf', 'close', [FRAME('v-v', 'sala', 90, 360, 900, 670, 0.0, push=(1.0, 1.1)),
    RAW(f'<img id="v-logo" src="assets/img/logo-chiaro.svg" style="position:absolute;left:90px;top:200px;width:460px;opacity:0">',
        '    tl.fromTo("#v-logo", { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" }, 0.2);\n'),
    TAG('v-t', '€10', 'DA · MEZZA GIORNATA', 600, 880, 0.45, rot=-5),
    KW('v-k', 'LINK IN BIO', '«link» - 0.15', bg=OCRA, size=110)],
    fx=[('swipe', 'prenotaf', -0.1, 0.4), ('clink', 'prenotaf', 0.6, 0.35), ('hit', 'link', -0.15, 0.35)])
# ================================================================ close (2 s, still): logo, address, CTA, WhatsApp
S('w23', 'close', 'END', [
    RAW(f'<img id="w-logo" src="assets/img/logo-chiaro.svg" style="position:absolute;left:140px;top:560px;width:800px">'
        f'<div style="position:absolute;left:0;right:0;top:880px;text-align:center;font:500 36px/1 {MONO};letter-spacing:0.08em;color:{CARTA}">CORSO LAMARMORA 46 · ALESSANDRIA</div>'
        f'<div style="position:absolute;left:0;right:0;top:980px;text-align:center"><b style="display:inline-block;padding:18px 40px 22px;border-radius:18px;background:{OCRA};color:{INK};font:900 70px/1 {HK};letter-spacing:-0.01em">Prenota dal link in bio</b></div>'
        f'<div style="position:absolute;left:0;right:0;top:1150px;text-align:center;font:500 40px/1 {MONO};color:{AVORIO};letter-spacing:0.04em">WhatsApp 347 224 9457</div>',
        '    tl.fromTo("#w-logo", { scale: 0.92 }, { scale: 1, duration: 0.4, ease: "back.out(2)" }, 0);\n')],
    fx=[('ding', 'close', 0.0, 0.35)], cap=False, seed=99)

BED = 0.16; ROOT = NOTTE
