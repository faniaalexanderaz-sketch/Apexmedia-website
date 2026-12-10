# apex-regalo-v3: same voice as apex-buono-regalo, rebuilt with real-looking photos (assets/img), one Seedance hook clip (assets/video/hook.mp4)
# and interface pieces drawn in code (POS screen, maths card, agenda, Instagram story, comment bar, DM).
# Rule: every line of the voice is shown on screen. A cut (or an in-scene photo change) every 1-1.5 s, big keyword titles, a micro-sound on every cut.
import sys
sys.path.insert(0, '.'); sys.path.insert(0, '../../apex-kit')
from kit import Reel
from ui import keyboard, keys_js, commentbar, commentbar_js, dmcard, KBCSS
from times import T

RED = '#e63946'; YEL = '#ffd60a'; GRN = '#30d158'; INK = '#111'; GOLD = '#e9c46a'
UB = "'Unbounded'"; SER = "'Instrument Serif'"; SF = "'SF Pro Display'"
THEME = '''
    @font-face { font-family: "Unbounded"; src: url("assets/fonts/unbounded-latin-900-normal.woff2") format("woff2"); font-weight: 900; }
    @font-face { font-family: "Unbounded"; src: url("assets/fonts/unbounded-latin-500-normal.woff2") format("woff2"); font-weight: 500; }
    @font-face { font-family: "Instrument Serif"; src: url("assets/fonts/instrument-serif-latin-400-italic.woff2") format("woff2"); font-weight: 400; font-style: italic; }
    .st { background: #000; }
    .ph { position: absolute; inset: -60px; overflow: hidden; }
    .ph img, .ph video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .vig { position: absolute; inset: 0; pointer-events: none; background:
      linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.78) 82%, rgba(0,0,0,0.85) 100%); }
    .sm { position: absolute; left: 40px; right: 40px; text-align: center; font: italic 400 84px/1.0 "Instrument Serif"; color: #fff; text-shadow: 0 4px 24px rgba(0,0,0,0.7); }
    .bg { position: absolute; left: 30px; right: 30px; text-align: center; font: 900 118px/1.02 "Unbounded"; letter-spacing: -0.02em; text-transform: uppercase; color: #fff; text-shadow: 0 8px 40px rgba(0,0,0,0.55); }
    .bg b { display: inline-block; padding: 6px 30px 14px; border-radius: 22px; font-weight: 900; }
    .chip { position: absolute; padding: 16px 30px; border-radius: 16px; background: #ffd60a; color: #111; font: 900 42px/1 "Unbounded"; letter-spacing: 0.02em; white-space: nowrap; box-shadow: 0 10px 30px rgba(0,0,0,0.35); }
    .glass { position: absolute; border-radius: 44px; background: rgba(255,255,255,0.94); box-shadow: 0 40px 120px -20px rgba(0,0,0,0.6); color: #111; }
'''
R = Reel(T, THEME, cycle=['N', 'W', 'N', 'N', 'Z', 'N', 'R', 'N', 'B', 'N'])
FX0 = []  # cut sounds are added per scene

def L(t):
    """scene-local time expression"""
    return t if isinstance(t, str) else '%.2f' % t

# ---------------------------------------------------------------- photo layer: full bleed, slow drift, optional appearance time (in-scene cut)
import os, re
CLIPS = {'salone': 'hook'}  # photos whose moving version is another clip
_ms = {}
def PH(i, img, at=None, x=(0, -30), y=(0, -20), s=(1.0, 1.06), origin='50% 50%', dur='DUR', filt=''):
    """a full-bleed background: the micro-clip made from this photo when it exists (assets/video/<name>.mp4), else the photo"""
    op = '0' if at is not None else '1'
    clip = CLIPS.get(img, img)
    here = os.path.dirname(os.path.abspath(__file__))
    if os.path.exists(os.path.join(here, '..', 'assets', 'video', clip + '.mp4')):
        k = _ms.get(clip, 0); _ms[clip] = k + 1
        ms = [0.0, 1.5, 0.7, 2.2][k % 4]
        media = (f'<video id="{i}-v" class="clip" src="assets/video/{clip}.mp4" data-start="0" data-duration="__DUR__" '
                 f'data-media-start="{ms:.2f}" muted playsinline></video>')
    else:
        media = f'<img src="assets/img/{img}.jpg">'
    html = f'<div class="ph" id="{i}" style="opacity:{op};transform-origin:{origin};{filt}">{media}</div>'
    t0 = L(at) if at is not None else '0'
    js = (f'    tl.fromTo("#{i}", {{ x: {x[0]}, y: {y[0]}, scale: {s[0]} }}, {{ x: {x[1]}, y: {y[1]}, scale: {s[1]}, duration: {dur}, ease: "none" }}, 0);\n')
    if at is not None:
        js += f'    tl.fromTo("#{i}", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.01 }}, {t0});\n'
        js += f'    tl.fromTo("#{i} > *", {{ scale: 1.08 }}, {{ scale: 1, duration: 0.3, ease: "expo.out", immediateRender: false }}, {t0});\n'
    return html, js

def VID(i, src, mstart, dur, s=(1.0, 1.04)):
    html = (f'<div class="ph" id="{i}"><video id="{i}-v" class="clip" src="assets/video/{src}" data-start="0" data-duration="{dur:.2f}" '
            f'data-media-start="{mstart:.2f}" muted playsinline></video></div>')
    js = f'    tl.fromTo("#{i}", {{ scale: {s[0]} }}, {{ scale: {s[1]}, duration: DUR, ease: "none" }}, 0);\n'
    return html, js

# ---------------------------------------------------------------- titles: a small serif line and a BIG word
def SM(i, text, top, t=0.0):
    return (f'<div class="sm wsplit" id="{i}" style="top:{top}px">{text}</div>',
            f'    wordsIn(tl, "#{i}", {L(t)}, 0.06);\n')

def BIG(i, text, top, t=0.0, box=None, col='#fff', size=118, rot=0):
    if box:
        inner = f'<b style="background:{box};color:{col};transform:rotate({rot}deg)">{text}</b>'
    else:
        inner = f'<span style="color:{col}">{text}</span>'
    html = f'<div class="bg" id="{i}" style="top:{top}px;font-size:{size}px;opacity:0">{inner}</div>'
    js = (f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 1.7, rotation: -4 }}, {{ opacity: 1, scale: 1, rotation: 0, duration: 0.2, ease: "power4.in" }}, {L(t)});\n'
          f'    shake(tl, "#{i}", {L(t)} + 0.2, 10);\n')
    return html, js

def CHIP(i, text, x, y, t=0.0, bg=YEL, col=INK, rot=-4):
    return (f'<div class="chip" id="{i}" style="left:{x}px;top:{y}px;background:{bg};color:{col};transform:rotate({rot}deg);opacity:0">{text}</div>',
            f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.3 }}, {{ opacity: 1, scale: 1, duration: 0.26, ease: "back.out(2.6)" }}, {L(t)});\n')

def VIG():
    return '<div class="vig"></div>', ''

def S(sid, k0, k1, parts, fx=(), tin=None, tout=None, css=''):
    """assemble a scene from (html, js) parts; a soft click marks every hard cut"""
    html = '\n'.join(p[0] for p in parts); js = ''.join(p[1] for p in parts)
    d = T[k1] - T[k0]
    html = html.replace('__DUR__', '%.2f' % d)
    html = re.sub(r'data-media-start="([0-9.]+)"(?![^>]*hook-keep)', lambda m: 'data-media-start="%.2f"' % min(float(m.group(1)), max(0.0, 3.95 - d)), html)
    R.add(sid, k0, k1, html, js, css=css, fx=list(fx), ground='dark', cam=False, tin=tin, tout=tout)

# ---------------------------------------------------------------- coded props
def POS(i, x, y, amount_id, t, a=0, b=50, label='APPROVATO', s=1.0):
    html = (f'<div id="{i}" style="position:absolute;left:{x}px;top:{y}px;width:420px;height:640px;border-radius:56px;background:linear-gradient(160deg,#2b2b2f,#0d0d0f);'
            f'box-shadow:0 40px 90px rgba(0,0,0,0.6), inset 0 2px 0 rgba(255,255,255,0.12);transform:scale({s});transform-origin:50% 50%;opacity:0">'
            f'<div style="position:absolute;left:34px;right:34px;top:40px;height:330px;border-radius:26px;background:linear-gradient(180deg,#1fd16a,#12a34f);overflow:hidden">'
            f'<div style="position:absolute;left:0;right:0;top:44px;text-align:center;font:900 100px/1 {UB};color:#fff">✓</div>'
            f'<div style="position:absolute;left:0;right:0;top:166px;text-align:center;font:700 40px/1 {SF};letter-spacing:0.08em;color:#eafff1">{label}</div>'
            f'<div style="position:absolute;left:0;right:0;top:226px;text-align:center;font:900 64px/1 {UB};color:#fff">+<span id="{amount_id}">{a}</span> €</div></div>'
            + ''.join(f'<i style="position:absolute;left:{58 + (k % 3) * 108}px;top:{404 + (k // 3) * 56}px;width:88px;height:40px;border-radius:12px;background:#3a3a40"></i>' for k in range(12))
            + '</div>')
    js = (f'    tl.fromTo("#{i}", {{ opacity: 0, y: 500, rotation: 8 }}, {{ opacity: 1, y: 0, rotation: -3, duration: 0.34, ease: "back.out(1.4)" }}, {L(t)});\n'
          f'    count(tl, "#{amount_id}", {a}, {b}, {L(t)} + 0.2, 0.7);\n')
    return html, js

def SPEECH(i, text, x, y, w, t):
    return (f'<div class="glass" id="{i}" style="left:{x}px;top:{y}px;width:{w}px;padding:44px 50px;font:900 74px/1.1 {UB};letter-spacing:-0.02em;opacity:0">{text}'
            f'<i style="position:absolute;left:90px;bottom:-40px;width:0;height:0;border-left:30px solid transparent;border-right:30px solid transparent;border-top:46px solid rgba(255,255,255,0.94)"></i></div>',
            f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.4, rotation: -6 }}, {{ opacity: 1, scale: 1, rotation: -2, duration: 0.3, ease: "back.out(2.2)" }}, {L(t)});\n')

def IPHONE(i, x, y, w, inner, t, rot=-4):
    h = int(w * 2.05)
    return (f'<div id="{i}" style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;border-radius:{int(w * 0.16)}px;background:#0c0c0e;'
            f'box-shadow:0 60px 140px rgba(0,0,0,0.7), inset 0 0 0 3px #3a3a3e;transform:rotate({rot}deg);opacity:0">'
            f'<div style="position:absolute;left:16px;right:16px;top:16px;bottom:16px;border-radius:{int(w * 0.14)}px;overflow:hidden;background:#000">{inner}'
            f'<div style="position:absolute;left:50%;top:18px;width:{int(w * 0.3)}px;height:40px;margin-left:-{int(w * 0.15)}px;border-radius:20px;background:#000"></div></div></div>',
            f'    tl.fromTo("#{i}", {{ opacity: 0, y: 900, rotation: 10 }}, {{ opacity: 1, y: 0, rotation: {rot}, duration: 0.38, ease: "back.out(1.3)" }}, {L(t)});\n')

def STORY(p, caption_id, img='buono'):
    return (f'<img src="assets/img/{img}.jpg" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">'
            + ''.join(f'<i style="position:absolute;left:{24 + k * 196}px;top:70px;width:180px;height:6px;border-radius:3px;background:{"#fff" if k == 0 else "rgba(255,255,255,0.45)"}"></i>' for k in range(3))
            + f'<div style="position:absolute;left:24px;top:96px;width:64px;height:64px;border-radius:50%;background:linear-gradient(135deg,#feda75,#fa7e1e,#d62976,#962fbf);border:4px solid #fff"></div>'
            f'<div style="position:absolute;left:104px;top:112px;font:700 32px/1 {SF};color:#fff;text-shadow:0 2px 8px rgba(0,0,0,0.5)">il_tuo_salone</div>'
            f'<div id="{caption_id}" style="position:absolute;left:40px;right:40px;top:300px;padding:22px 20px;border-radius:18px;background:#fff;color:#111;text-align:center;font:900 46px/1.1 {UB};transform:rotate(-4deg);opacity:0">REGALO DELL\'ULTIMO MINUTO</div>'
            f'<div style="position:absolute;left:30px;right:30px;bottom:40px;height:84px;border-radius:42px;border:3px solid rgba(255,255,255,0.8);font:500 32px/78px {SF};color:#fff;padding-left:34px">Invia messaggio</div>')

# ================================================================ HOOK (0 - 7.94): the Seedance clip, then the proof
S('r01', 'start', 'incassa', [VID('a-v', 'hook.mp4', 0.0, T['incassa']), VIG(),
    SM('a-s', 'questa parrucchiera', 1010, 0.05), CHIP('a-c', '+2.000 € SENZA SCONTI', 150, 260, 0.0, bg=GRN), BIG('a-t', 'A DICEMBRE', 1110, '«dicembre» - 0.25', box=RED)],
    fx=[('impact-bass-1', 'start', 0.0, 0.5), ('stamp', 'dicembre', -0.25, 0.4)])
S('r02', 'incassa', 'non', [VID('b-v', 'hook.mp4', T['incassa'], T['non'] - T['incassa']), VIG(),
    SM('b-s', 'incassa', 1010, 0.0), BIG('b-t', 'I SOLDI DI<br>FEBBRAIO', 1110, '«febbraio» - 0.3', box=YEL, col=INK, size=104),
    CHIP('b-c', 'FEB 2027', 650, 300, '«febbraio» - 0.1', bg='#fff')],
    fx=[('cash', 'incassa', 0.1, 0.5), ('hit', 'febbraio', -0.3, 0.35)])
S('r03', 'non', 'eppure', [PH('c-p', 'buono', s=(1.08, 1.0)), VIG(),
    ('<div id="c-x" style="position:absolute;left:250px;top:430px;width:580px;height:300px;border-radius:30px;background:#ffd60a;color:#111;'
     f'font:900 170px/300px {UB};text-align:center;transform:rotate(-8deg);opacity:0">-20%</div>'
     '<i id="c-l" style="position:absolute;left:210px;top:560px;width:660px;height:34px;border-radius:17px;background:#e63946;transform:rotate(-20deg);transform-origin:0 50%"></i>',
     '    tl.fromTo("#c-x", { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.24, ease: "back.out(2.5)" }, 0.0);\n'
     '    tl.fromTo("#c-l", { scaleX: 0 }, { scaleX: 1, duration: 0.18, ease: "power3.out" }, «nessuno» + 0.05);\n'),
    SM('c-s', 'non ha fatto', 1010, 0.0), BIG('c-t', 'NESSUNO<br>SCONTO', 1110, '«nessuno»', box=RED)],
    fx=[('pop', 'non', 0.0, 0.3), ('tear', 'nessuno', 0.05, 0.4)])
S('r04', 'eppure', 'quaranta', [PH('d-p', 'salone', s=(1.15, 1.08), origin='45% 30%'), VIG(),
    BIG('d-t', 'EPPURE...', 1110, 0.0)],
    fx=[('whoosh-short', 'eppure', -0.1, 0.3)])
S('r05', 'quaranta', 'resta', [PH('e-p', 'buste', s=(1.0, 1.07)), VIG(),
    ('<div id="e-n" class="bg" style="top:330px;font-size:300px;opacity:0"><span id="e-c" style="color:#ffd60a">0</span></div>',
     '    tl.fromTo("#e-n", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, 0.0);\n'
     '    count(tl, "#e-c", 0, 40, 0.0, 0.6, (v) => Math.round(v));\n'),
    SM('e-s', 'ha già venduto', 1010, 0.0), BIG('e-t', '40 TRATTAMENTI', 1110, '«trattamenti» - 0.1', size=96),
    CHIP('e-c2', "che farà l'anno prossimo", 190, 1370, '«prossimo» - 0.4', bg='#fff')],
    fx=[('counter', 'quaranta', 0.0, 0.4), ('stamp', 'trattamenti', -0.1, 0.35), ('pop', 'prossimo', -0.4, 0.3)])
S('r06', 'resta', 'terzo', [PH('f-p', 'colore', s=(1.05, 1.12)), VIG(),
    ('<div id="f-pb" style="position:absolute;left:110px;top:1460px;width:860px;height:16px;border-radius:8px;background:rgba(255,255,255,0.25)"><i id="f-fill" style="position:absolute;inset:0;border-radius:8px;background:#ffd60a;transform-origin:0 50%"></i></div>',
     '    tl.fromTo("#f-fill", { scaleX: 0.05 }, { scaleX: 0.97, duration: DUR, ease: "power2.inOut" }, 0);\n'),
    SM('f-s', 'resta', 1010, 0.0), BIG('f-t', 'FINO ALLA FINE', 1110, 0.2, size=100)],
    fx=[('riser', 'resta', 0.0, 0.25)])
S('r07', 'terzo', 'dicembre2', [PH('g-p', 'pos', s=(1.0, 1.08), origin='30% 70%'), VIG(),
    SM('g-s', 'il terzo motivo', 1010, 0.0), BIG('g-t', 'PORTA PIÙ<br>SOLDI', 1110, '«soldi1» - 0.3', box=GRN, col=INK),
    CHIP('g-c', '€ € €', 700, 260, '«soldi1»', bg=GRN)],
    fx=[('ding', 'terzo', 0.0, 0.3), ('cash', 'soldi1', -0.2, 0.5)])

# ================================================================ THE IDEA (11.66 - 21.46)
S('r08', 'dicembre2', 'nessuno2', [PH('h-p', 'shopper', s=(1.0, 1.08)), VIG(),
    SM('h-s', 'a dicembre tutti cercano', 1010, 0.0), BIG('h-t', 'UN REGALO', 1110, '«regalo1» - 0.2', box=RED)],
    fx=[('swoosh', 'dicembre2', 0.0, 0.3), ('hit', 'regalo1', -0.2, 0.3)])
S('r09', 'nessuno2', 'lei', [PH('i-p', 'shopper', s=(1.25, 1.32), origin='55% 45%'), VIG(),
    ('<div id="i-q" style="position:absolute;left:720px;top:280px;font:900 280px/1 ' + UB + ';color:#ffd60a;text-shadow:0 10px 40px rgba(0,0,0,0.6);opacity:0">?</div>',
     '    tl.fromTo("#i-q", { opacity: 0, scale: 0.2, rotation: -40 }, { opacity: 1, scale: 1, rotation: 12, duration: 0.3, ease: "back.out(2.4)" }, «prendere» - 0.3);\n'),
    SM('i-s', 'e quasi nessuno sa', 1010, 0.0), BIG('i-t', 'COSA<br>PRENDERE', 1110, '«prendere» - 0.2', box=YEL, col=INK)],
    fx=[('pop', 'prendere', -0.3, 0.3), ('stamp', 'prendere', -0.2, 0.3)])
S('r10', 'lei', 'buono', [PH('j-p', 'salone', s=(1.0, 1.05)), PH('j-p2', 'buono', at='«sola» - 0.1', s=(1.1, 1.04)), VIG(),
    SM('j-s', 'lei mette sul bancone', 1010, 0.0), BIG('j-t', 'UNA COSA SOLA', 1110, '«sola» - 0.15', size=96)],
    fx=[('thud', 'bancone', 0.0, 0.3), ('hit', 'sola', -0.15, 0.3)])
S('r11', 'buono', 'busta', [PH('k-p', 'buono', s=(1.2, 1.12), origin='55% 40%'), VIG(),
    SM('k-s', 'un', 1010, 0.0), BIG('k-t', 'BUONO REGALO', 1110, 0.05, box=RED, size=100),
    CHIP('k-c', '50 €', 760, 300, '«cinquanta» - 0.1', bg=YEL)],
    fx=[('sparkle', 'buono', 0.0, 0.3), ('pop', 'cinquanta', -0.1, 0.3)])
S('r12', 'busta', 'quaranta2', [PH('l-p', 'buono', s=(1.0, 1.05)), PH('l-p2', 'buste', at='«incartare» - 0.15', s=(1.25, 1.18), origin='50% 40%'), VIG(),
    SM('l-s', 'in una busta', 1010, 0.0), BIG('l-t', 'ELEGANTE', 1110, 0.15, box=GOLD, col=INK),
    CHIP('l-c', 'pronta da incartare', 250, 1370, '«incartare» - 0.15', bg='#fff')],
    fx=[('flutter', 'busta', 0.0, 0.4), ('tear', 'incartare', -0.15, 0.3)])

# ================================================================ THE MATHS (21.46 - 26.82)
MATH = (f'<div class="glass" id="m-card" style="left:90px;top:300px;width:900px;height:560px;opacity:0">'
        f'<div style="position:absolute;left:46px;top:40px;font:900 30px/1 {UB};letter-spacing:0.1em;color:#e63946">ESEMPIO</div>'
        f'<div id="m-l1" style="position:absolute;left:46px;top:110px;font:900 86px/1 {UB};opacity:0">40 <span style="font-weight:500;font-size:58px">buoni</span></div>'
        f'<div id="m-l2" style="position:absolute;left:46px;top:220px;font:900 86px/1 {UB};opacity:0">× 50 €</div>'
        f'<i id="m-hr" style="position:absolute;left:46px;right:46px;top:338px;height:8px;border-radius:4px;background:#111;transform-origin:0 50%"></i>'
        f'<div style="position:absolute;left:46px;top:380px;font:900 130px/1 {UB};color:#1aa64a"><span id="m-tot">0</span> €</div></div>')
S('r13', 'quaranta2', 'gennaio', [PH('m-p', 'buste', s=(1.1, 1.0), filt='filter:blur(6px) brightness(0.7)'),
    (MATH, '    tl.fromTo("#m-card", { opacity: 0, y: 300 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(1.4)" }, 0.0);\n'
           '    tl.fromTo("#m-l1", { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.2 }, 0.05);\n'
           '    tl.fromTo("#m-l2", { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.2 }, «buoni» + 0.1);\n'
           '    tl.fromTo("#m-hr", { scaleX: 0 }, { scaleX: 1, duration: 0.25 }, «duemila» - 0.25);\n'
           '    count(tl, "#m-tot", 0, 2000, «duemila» - 0.1, 0.6);\n'),
    VIG(), SM('m-s', 'incassati', 1010, '«incassati» - 0.1'), BIG('m-t', 'ADESSO', 1110, '«adesso» - 0.1', box=GRN, col=INK)],
    fx=[('pop', 'quaranta2', 0.05, 0.3), ('pop', 'buoni', 0.1, 0.3), ('counter', 'duemila', -0.1, 0.4), ('cash', 'adesso', -0.1, 0.5)])
AG = (f'<div class="glass" id="n-ag" style="left:170px;top:280px;width:740px;height:680px;overflow:hidden;opacity:0">'
      f'<div style="position:absolute;left:0;right:0;top:0;height:120px;background:#1d3557;color:#fff;font:900 54px/120px {UB};text-align:center;letter-spacing:0.08em">GENNAIO</div>'
      + ''.join(f'<div style="position:absolute;left:40px;right:40px;top:{150 + k * 88}px;height:70px;border-bottom:3px solid #e5e5ea;font:600 34px/70px {SF};color:#8e8e93">{9 + k}:00'
                f'<i id="n-r{k}" style="position:absolute;left:130px;right:0;top:12px;height:46px;border-radius:12px;background:{["#ff8fab", "#ffd60a", "#8ecae6", "#b5e48c", "#cdb4db", "#ffb703"][k]}"></i></div>' for k in range(6))
      + '</div>')
S('r14', 'gennaio', 'primo', [PH('n-p', 'gennaio', s=(1.0, 1.07)), VIG(),
    (AG, '    tl.fromTo("#n-ag", { opacity: 0, y: -400 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(1.4)" }, 0.0);\n'
         + ''.join(f'    tl.to("#n-r{k}", {{ scaleX: 0, opacity: 0, duration: 0.14, ease: "power2.in" }}, «svuota» - 0.5 + {k * 0.08:.2f});\n' for k in range(6))),
    SM('n-s', "a gennaio l'agenda", 1010, 0.0), BIG('n-t', 'SI SVUOTA', 1110, '«svuota» - 0.15', box='#8ecae6', col=INK)],
    fx=[('swoosh', 'gennaio', 0.0, 0.3), ('tick', 'svuota', -0.5, 0.2), ('tick', 'svuota', -0.34, 0.2), ('tick', 'svuota', -0.18, 0.2), ('thud', 'svuota', 0.0, 0.3)])

# ================================================================ THREE REASONS (26.82 - 40.34)
S('r15', 'primo', 'secondo', [PH('o-p', 'pos', s=(1.0, 1.06), origin='30% 70%'), VIG(),
    CHIP('o-c', 'MOTIVO 1', 80, 230, 0.0), POS('o-pos', 600, 230, 'o-am', '«soldi2» - 0.2', 0, 50, s=0.8),
    SM('o-s', 'i soldi entrano', 1010, '«soldi2» - 0.1'), BIG('o-t', 'SUBITO', 1110, '«subito» - 0.1', box=GRN, col=INK, size=150)],
    fx=[('pop', 'primo', 0.0, 0.3), ('register', 'soldi2', 0.0, 0.5), ('hit', 'subito', -0.1, 0.3)])
S('r16', 'secondo', 'pubblicita', [PH('p-p', 'amiche', s=(1.0, 1.05)), PH('p-p2', 'amiche', at='«cliente» - 0.1', s=(1.45, 1.38), origin='72% 40%'), VIG(),
    CHIP('p-c', 'MOTIVO 2', 80, 230, 0.0),
    SM('p-s', 'chi riceve il buono può essere', 1010, 0.1), BIG('p-t', 'UNA CLIENTE<br>NUOVA', 1110, '«nuova» - 0.25', box=RED, size=104)],
    fx=[('pop', 'secondo', 0.0, 0.3), ('sparkle', 'nuova', -0.25, 0.3)])
S('r17', 'pubblicita', 'terzo2', [PH('q-p', 'amiche', s=(1.3, 1.25), origin='25% 45%'), VIG(),
    ('<div id="q-ad" class="bg" style="top:420px;font-size:110px;opacity:0"><b style="background:#fff;color:#111;position:relative">PUBBLICITÀ<i id="q-x" style="position:absolute;left:-10px;right:-10px;top:50%;height:22px;margin-top:-11px;border-radius:11px;background:#e63946;transform-origin:0 50%"></i></b></div>',
     '    tl.fromTo("#q-ad", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.22, ease: "back.out(2)" }, 0.0);\n'
     '    tl.fromTo("#q-x", { scaleX: 0 }, { scaleX: 1, duration: 0.18, ease: "power3.out" }, 0.45);\n'),
    SM('q-s', "l'ha portata", 1010, '«amica» - 0.6'), BIG('q-t', "UN'AMICA", 1110, '«amica» - 0.2', box=YEL, col=INK, size=140)],
    fx=[('glitch', 'pubblicita', 0.45, 0.3), ('hit', 'amica', -0.2, 0.3)])
S('r18', 'terzo2', 'piega', [PH('r-p', 'buono', s=(1.0, 1.06)), VIG(),
    CHIP('r-c', 'MOTIVO 3', 80, 230, 0.0),
    SM('r-s', 'il buono vale', 1010, 0.2), BIG('r-t', '50 €', 1110, '«cinquanta2» - 0.15', box=YEL, col=INK, size=170)],
    fx=[('pop', 'terzo2', 0.0, 0.3), ('stamp', 'cinquanta2', -0.15, 0.3)])
S('r19', 'piega', 'differenza', [PH('s-p', 'colore', s=(1.0, 1.06)), PH('s-p2', 'colore', at='«settanta» - 0.2', s=(1.5, 1.42), origin='40% 45%'), VIG(),
    SM('s-s', 'ma piega e colore costano', 1010, 0.0), BIG('s-t', '70 €', 1110, '«settanta» - 0.15', box=GRN, col=INK, size=170)],
    fx=[('dryer', 'piega', 0.0, 0.25), ('cash', 'settanta', -0.15, 0.5)])
S('r20', 'differenza', 'mosse', [PH('t-p', 'salone', s=(1.25, 1.18), origin='45% 35%'), VIG(),
    ('<div id="t-n" class="bg" style="top:300px;font-size:200px;opacity:0;color:#30d158">+20 €</div>',
     '    tl.fromTo("#t-n", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.24, ease: "back.out(2.4)" }, 0.0);\n'),
    SM('t-s', 'la differenza', 1010, 0.0), BIG('t-t', 'LA PAGA LEI', 1110, '«paga1» - 0.15', box=RED, size=110),
    CHIP('t-c', 'volentieri', 380, 1370, '«volentieri» - 0.1', bg='#fff')],
    fx=[('ding', 'differenza', 0.0, 0.3), ('hit', 'paga1', -0.15, 0.3), ('pop', 'volentieri', -0.1, 0.25)])

# ================================================================ THREE MOVES (40.34 - 52.46)
S('r21', 'mosse', 'uno', [PH('u-p', 'salone', s=(1.0, 1.05)), VIG(),
    CHIP('u-1', '1', 230, 330, 0.2, bg='#fff'), CHIP('u-2', '2', 470, 330, 0.32, bg='#fff'), CHIP('u-3', '3', 710, 330, 0.44, bg='#fff'),
    SM('u-s', 'tre mosse per farlo', 1010, 0.0), BIG('u-t', 'ANCHE TU', 1110, '«farlo» - 0.1', box=YEL, col=INK, size=130)],
    fx=[('pop', 'mosse', 0.2, 0.25), ('pop', 'mosse', 0.32, 0.25), ('pop', 'mosse', 0.44, 0.25), ('hit', 'farlo', -0.1, 0.3)])
PAPER = ('<div id="v-f" style="position:absolute;left:620px;top:300px;width:300px;height:200px;background:#f4f1ea;box-shadow:0 20px 40px rgba(0,0,0,0.5);transform:rotate(8deg);'
         f'font:600 30px/1.2 {SF};color:#555;padding:24px;opacity:0">buono<br>da 50€<i id="v-x" style="position:absolute;left:-30px;right:-30px;top:90px;height:20px;border-radius:10px;background:#e63946;transform:rotate(-24deg);transform-origin:0 50%"></i></div>')
S('r22', 'uno', 'due', [PH('v-p', 'buono', s=(1.05, 1.0)), PH('v-p2', 'buste', at='«regalare» - 0.1', s=(1.2, 1.14)), VIG(),
    CHIP('v-c', '1', 80, 230, 0.0, bg='#fff'),
    (PAPER, '    tl.fromTo("#v-f", { opacity: 0, y: -300 }, { opacity: 1, y: 0, duration: 0.25, ease: "back.out(1.6)" }, «foglietto» - 0.35);\n'
            '    tl.fromTo("#v-x", { scaleX: 0 }, { scaleX: 1, duration: 0.16, ease: "power3.out" }, «foglietto» + 0.05);\n'),
    SM('v-s', 'il buono deve essere', 1010, 0.0), BIG('v-t', 'BELLO', 1110, '«bello» - 0.15', box=GOLD, col=INK, size=160),
    CHIP('v-c2', 'da regalare, non un foglietto', 160, 1370, '«regalare» - 0.1', bg='#fff')],
    fx=[('pop', 'uno', 0.0, 0.3), ('sparkle', 'bello', -0.15, 0.3), ('tear', 'foglietto', 0.05, 0.35)])
S('r23', 'due', 'chiedi', [PH('w-p', 'pos', s=(1.15, 1.08), origin='35% 70%'), VIG(),
    CHIP('w-c', '2', 80, 230, 0.0, bg='#fff'),
    SM('w-s', 'mettilo', 1010, 0.0), BIG('w-t', 'DOVE SI PAGA', 1110, '«paga2» - 0.15', box=GRN, col=INK, size=104)],
    fx=[('pop', 'due', 0.0, 0.3), ('register', 'paga2', -0.1, 0.4)])
S('r24', 'chiedi', 'tre', [PH('x-p', 'salone', s=(1.35, 1.28), origin='40% 35%'), VIG(),
    SPEECH('x-b', 'Vuoi farne uno<br>per <span style="color:#e63946">Natale</span>?', 120, 300, 840, 0.15),
    SM('x-s', 'e chiedi', 1010, 0.0), BIG('x-t', 'NATALE?', 1110, '«natale» - 0.1', box=RED, size=150)],
    fx=[('notif', 'chiedi', 0.15, 0.3), ('ding', 'natale', -0.1, 0.25)])
PH_BG = PH('y-p', 'salone', s=(1.1, 1.04), filt='filter:blur(10px) brightness(0.55)')
S('r25', 'tre', 'scritto', [PH_BG,
    CHIP('y-c', '3', 80, 230, 0.0, bg='#fff'),
    IPHONE('y-ph', 290, 200, 500, STORY('y', 'y-cap'), 0.1),
    SM('y-s', 'pubblicalo', 1250, 0.0), BIG('y-t', 'NELLE STORIE', 1350, '«storie» - 0.15', box='#d62976', size=100)],
    fx=[('pop', 'tre', 0.0, 0.3), ('swipe', 'tre', 0.1, 0.3), ('hit', 'storie', -0.15, 0.3)])
S('r26', 'scritto', 'tu', [PH('z-p', 'salone', s=(1.1, 1.04), filt='filter:blur(10px) brightness(0.55)'),
    ('<div id="z-w" style="position:absolute;inset:0;transform-origin:50% 30%">' + IPHONE('z-ph', 240, 120, 600, STORY('z', 'z-cap'), -1.0, rot=0)[0] + '</div>',
     '    tl.set("#z-ph", { opacity: 1 }, 0);\n    tl.fromTo("#z-w", { scale: 1.0 }, { scale: 1.06, duration: DUR, ease: "none" }, 0);\n'
     '    stamp(tl, "#z-cap", «minuto» - 0.55, -4);\n'),
    SM('z-s', 'con scritto', 1420, 0.0)],
    fx=[('typing', 'scritto', 0.1, 0.25), ('stamp', 'minuto', -0.55, 0.4)])

# ================================================================ QUESTION, KEYWORD, LOOP (52.46 - END)
S('r27', 'tu', 'scrivilo', [PH('aa-p', 'buste', s=(1.0, 1.06)), VIG(),
    SM('aa-s', 'tu li vendi', 1010, 0.0), BIG('aa-t', 'GIÀ?', 1110, '«gia» - 0.15', box=YEL, col=INK, size=200)],
    fx=[('swoosh', 'tu', 0.0, 0.25), ('hit', 'gia', -0.15, 0.3)])
S('r28', 'scrivilo', 'cta', [PH('ab-p', 'salone', s=(1.0, 1.05), filt='filter:blur(8px) brightness(0.5)'),
    CHIP('ab-1', 'SÌ', 170, 560, 0.25, bg=GRN), CHIP('ab-2', 'NO', 440, 560, 0.35, bg=RED, col='#fff'), CHIP('ab-3', 'NON ANCORA', 640, 560, 0.45, bg='#fff'),
    SM('ab-s', 'scrivilo nei', 1010, 0.0), BIG('ab-t', 'COMMENTI', 1110, 0.1, size=130)],
    fx=[('notif', 'scrivilo', 0.0, 0.3), ('pop', 'scrivilo', 0.25, 0.2), ('pop', 'scrivilo', 0.35, 0.2), ('pop', 'scrivilo', 0.45, 0.2)])
S('r29', 'cta', 'mando', [PH('ac-p', 'buono', s=(1.0, 1.04), filt='filter:brightness(0.6)'),
    ('<div style="position:absolute;left:0;right:0;top:250px;text-align:center;font:italic 400 90px/1 ' + SER + ';color:#fff">scrivi nei commenti</div>', ''),
    BIG('ac-w', 'REGALO', 370, '«regaloK» - 0.2', box=RED, size=170),
    (commentbar('ac', 'REGALO', 760, dark=False).replace('border:4px solid #d2d2d7', 'border:4px solid #d2d2d7;background:#fff'),
     commentbar_js('ac', '«regaloK» - 0.2', 0.08)),
    (keyboard('ac', 1230, dark=False), '    tl.fromTo("#ac-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);\n' + keys_js('ac', 'REGALO', '«regaloK» - 0.2', 0.08)
     + '    tl.fromTo("#ac-pub", { scale: 1 }, { scale: 1.25, duration: 0.08, yoyo: true, repeat: 1 }, «regaloK» + 0.6);\n')],
    css=KBCSS, fx=[('swipe', 'cta', -0.15, 0.24), ('typing', 'regaloK', -0.2, 0.25), ('click', 'regaloK', 0.6, 0.4)])
S('r30', 'mando', 'epensa', [PH('ad-p', 'pos', s=(1.0, 1.05), filt='filter:blur(8px) brightness(0.5)'),
    ('<div style="position:absolute;left:0;right:0;top:250px;text-align:center;font:italic 400 90px/1 ' + SER + ';color:#fff">ti arriva in DM</div>', ''),
    (dmcard('ad', 420, 'Le frasi per venderlo', 'alla cassa, pronte da usare', dark=False, icon=RED),
     '    tl.fromTo("#ad-dm", { y: -900, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: "back.out(1.4)" }, 0.0);\n'
     '    tl.fromTo("#ad-doc", { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.4)" }, 0.45);\n'),
    BIG('ad-t', 'ALLA CASSA', 1110, '«cassa» - 0.15', box=GRN, col=INK, size=120)],
    fx=[('notif', 'mando', 0.0, 0.3), ('pop', 'mando', 0.45, 0.2), ('register', 'cassa', -0.1, 0.4)])
S('r31', 'epensa', 'END', [VID('ae-v', 'hook.mp4', 0.0, T['END'] - T['epensa'], s=(1.0, 1.0)), VIG(),
    SM('ae-s', 'e pensa che', 900, 0.1), BIG('ae-t', 'QUESTA PARRUCCHIERA...', 1010, 0.5, size=78)],
    fx=[('riser', 'epensa', -0.2, 0.2)])

BED = 0.07; ROOT = '#000'
