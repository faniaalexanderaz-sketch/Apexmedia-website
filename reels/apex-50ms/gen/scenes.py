# apex-50ms: "50 millisecondi" - first reel of the Apex 2027 style.
# Voice: Callum (assets/audio/vo.mp3). Clips: Higgsfield (assets/video). Facts: Lindgaard et al. 2006 (Behaviour & IT 25:2),
# Tuch et al. 2012 (Google Research, IJHCS 70:11). See SPEC.md.
# Rules: triple hook (clip + voice + text in the first 3 s), phrase captions (never word by word), a cut every 1-2 s,
# a transition and a micro-sound on every cut, CTA "scrivi SITO", last line loops into the first.
import sys, re
sys.path.insert(0, '.'); sys.path.insert(0, '../../apex-kit')
from kit import Reel
from ui import keyboard, keys_js, commentbar, commentbar_js, KBCSS
from times import T

RED = '#ff3b30'; YEL = '#ffd60a'; GRN = '#30d158'; INK = '#111'
UB = "'Unbounded'"; SER = "'Instrument Serif'"; SF = "'SF Pro Display'"
THEME = '''
    @font-face { font-family: "Unbounded"; src: url("assets/fonts/unbounded-latin-900-normal.woff2") format("woff2"); font-weight: 900; }
    @font-face { font-family: "Unbounded"; src: url("assets/fonts/unbounded-latin-500-normal.woff2") format("woff2"); font-weight: 500; }
    @font-face { font-family: "Instrument Serif"; src: url("assets/fonts/instrument-serif-latin-400-italic.woff2") format("woff2"); font-weight: 400; font-style: italic; }
    .st { background: #000; }
    .ph { position: absolute; inset: -40px; overflow: hidden; }
    .ph img, .ph video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .vig { position: absolute; inset: 0; pointer-events: none; background:
      linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.75) 72%, rgba(0,0,0,0.85) 100%); }
    .sm { position: absolute; left: 50px; right: 50px; text-align: center; font: italic 400 82px/1.02 "Instrument Serif"; color: #fff; text-shadow: 0 4px 24px rgba(0,0,0,0.8); }
    .bg { position: absolute; left: 30px; right: 30px; text-align: center; font: 900 112px/1.04 "Unbounded"; letter-spacing: -0.02em; text-transform: uppercase; color: #fff; text-shadow: 0 8px 40px rgba(0,0,0,0.6); }
    .bg b { display: inline-block; padding: 8px 30px 16px; border-radius: 22px; font-weight: 900; text-shadow: none; }
    .chip { position: absolute; padding: 16px 28px; border-radius: 16px; background: #ffd60a; color: #111; font: 900 40px/1 "Unbounded"; letter-spacing: 0.02em; white-space: nowrap; box-shadow: 0 10px 30px rgba(0,0,0,0.45); }
    .tag { position: absolute; left: 56px; top: 150px; font: 900 26px/1 "Unbounded"; letter-spacing: 0.2em; color: rgba(255,255,255,0.75); }
    .tag i { display: inline-block; width: 14px; height: 14px; border-radius: 50%; background: #ffd60a; margin-right: 14px; vertical-align: 2px; }
    .grid { position: absolute; inset: 0; overflow: hidden; background: radial-gradient(ellipse 80% 55% at 50% 42%, #1b1608 0%, #050505 55%, #000 100%); }
    .grid .fl { position: absolute; left: -60%; right: -60%; top: 1180px; height: 1800px; transform: perspective(700px) rotateX(74deg); transform-origin: 50% 0;
      background-image: linear-gradient(rgba(255,214,10,0.22) 3px, transparent 3px), linear-gradient(90deg, rgba(255,214,10,0.22) 3px, transparent 3px);
      background-size: 140px 140px; -webkit-mask-image: linear-gradient(180deg, rgba(0,0,0,0) 0%, #000 30%, #000 100%); }
    .grid .hz { position: absolute; left: 0; right: 0; top: 1170px; height: 4px; background: linear-gradient(90deg, transparent, rgba(255,214,10,0.6), transparent); filter: blur(2px); }
    .fl2 { position: absolute; inset: 0; background: #fff; opacity: 0; }
    .src { position: absolute; left: 0; right: 0; text-align: center; font: 500 30px/1.3 "SF Pro Display"; color: rgba(255,255,255,0.55); letter-spacing: 0.02em; }
'''
R = Reel(T, THEME, cycle=['W', 'Z', 'I', 'R', 'B', 'U', 'S', 'K', 'D', 'L'])
CLIPLEN = {'hook': 4.0, 'drop': 4.0}

def L(t):
    return t if isinstance(t, str) else '%.2f' % t

# ---------------------------------------------------------------- layers
def VID(i, src, mstart, s=(1.0, 1.05), origin='50% 50%', shade=0.0):
    sh = f'<div style="position:absolute;inset:0;background:rgba(0,0,0,{shade})"></div>' if shade else ''
    html = (f'<div class="ph" id="{i}" style="transform-origin:{origin}"><video id="{i}-v" class="clip" src="assets/video/{src}.mp4" data-start="0" data-duration="__DUR__" '
            f'data-media-start="{mstart:.2f}" data-clip="{src}" muted playsinline></video></div>' + sh)
    js = f'    tl.fromTo("#{i}", {{ scale: {s[0]} }}, {{ scale: {s[1]}, duration: DUR, ease: "none" }}, 0);\n'
    return html, js

def GRID(i):
    return (f'<div class="grid"><div class="fl" id="{i}-fl"></div><div class="hz"></div></div>',
            f'    tl.fromTo("#{i}-fl", {{ backgroundPosition: "0px 0px" }}, {{ backgroundPosition: "0px 420px", duration: DUR, ease: "none" }}, 0);\n')

def VIG():
    return '<div class="vig"></div>', ''

def FLASH(i, t, k=0.85):
    return f'<div class="fl2" id="{i}"></div>', f'    flash(tl, "#{i}", {L(t)}, {k});\n'

def SM(i, text, top, t=0.0, size=None):
    st = f';font-size:{size}px' if size else ''
    return (f'<div class="sm wsplit" id="{i}" style="top:{top}px{st}">{text}</div>',
            f'    wordsIn(tl, "#{i}", {L(t)}, 0.05);\n')

def BIG(i, text, top, t=0.0, box=None, col='#fff', size=112, rot=0):
    inner = f'<b style="background:{box};color:{col};transform:rotate({rot}deg)">{text}</b>' if box else f'<span style="color:{col}">{text}</span>'
    html = f'<div class="bg" id="{i}" style="top:{top}px;font-size:{size}px;opacity:0">{inner}</div>'
    js = (f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 1.7, rotation: -4 }}, {{ opacity: 1, scale: 1, rotation: 0, duration: 0.2, ease: "power4.in" }}, {L(t)});\n'
          f'    shake(tl, "#{i}", {L(t)} + 0.2, 10);\n')
    return html, js

def CHIP(i, text, x, y, t=0.0, bg=YEL, col=INK, rot=-4, size=40):
    return (f'<div class="chip" id="{i}" style="left:{x}px;top:{y}px;background:{bg};color:{col};font-size:{size}px;transform:rotate({rot}deg);opacity:0">{text}</div>',
            f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.3 }}, {{ opacity: 1, scale: 1, duration: 0.26, ease: "back.out(2.6)" }}, {L(t)});\n')

def SRC(i, text, top=1540, t=0.3):
    return (f'<div class="src" id="{i}" style="top:{top}px;opacity:0">{text}</div>',
            f'    tl.fromTo("#{i}", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3 }}, {L(t)});\n')

def RAW(html, js=''):
    return html, js

def IPHONE(i, x, y, w, inner, t, rot=-3, rise=True):
    h = int(w * 2.05)
    js = (f'    tl.fromTo("#{i}", {{ opacity: 0, y: 900, rotation: 10 }}, {{ opacity: 1, y: 0, rotation: {rot}, duration: 0.38, ease: "back.out(1.3)" }}, {L(t)});\n' if rise
          else f'    tl.set("#{i}", {{ opacity: 1 }}, 0);\n')
    return (f'<div id="{i}" style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;border-radius:{int(w * 0.15)}px;background:#0c0c0e;'
            f'box-shadow:0 60px 160px rgba(0,0,0,0.85), 0 0 120px rgba(255,214,10,0.08), inset 0 0 0 3px #3a3a3e;transform:rotate({rot}deg);opacity:0">'
            f'<div style="position:absolute;left:14px;right:14px;top:14px;bottom:14px;border-radius:{int(w * 0.13)}px;overflow:hidden;background:#000">{inner}'
            f'<div style="position:absolute;left:50%;top:16px;width:{int(w * 0.28)}px;height:34px;margin-left:-{int(w * 0.14)}px;border-radius:17px;background:#000"></div></div></div>', js)

# ---------------------------------------------------------------- the two websites (inner width ~ phone width - 28)
def UGLY(p):
    """a restaurant site that loses the visitor: dark photo, tiny text, everything crammed"""
    tiny = 'Benvenuti nel nostro ristorante dal 1987 cucina tipica tradizionale e innovativa menu alla carta e menu fisso pranzo e cena eventi feste di compleanno comunioni cresime lauree catering asporto consegna a domicilio parcheggio convenzionato'
    return (f'<div style="position:absolute;inset:0;background:#2b211b;font-family:Georgia,serif">'
            f'<div style="position:absolute;left:0;right:0;top:56px;height:44px;background:#4a1d12;color:#c9a27a;font:11px/44px Georgia;text-align:center;white-space:nowrap;overflow:hidden">HOME | CHI SIAMO | MENU | VINI | EVENTI | GALLERIA | NEWS | ORARI | DOVE SIAMO | CONTATTI | PRENOTA</div>'
            f'<div style="position:absolute;left:14px;right:14px;top:110px;font:italic 700 30px/1 Georgia;color:#b8860b;text-align:center">Ristorante</div>'
            f'<div id="{p}-img" style="position:absolute;left:14px;right:14px;top:156px;height:300px;background:url(assets/img/resto.jpg) center/cover;filter:brightness(0.3) contrast(0.8) saturate(0.6)"></div>'
            f'<div style="position:absolute;left:30px;top:180px;padding:6px 10px;background:#a00;color:#ff0;font:bold 15px/1 Arial;transform:rotate(-8deg)">OFFERTA!!!</div>'
            f'<div style="position:absolute;right:24px;top:400px;padding:6px 10px;background:#ff0;color:#a00;font:bold 13px/1 Arial;transform:rotate(6deg)">NOVITÀ MENU</div>'
            f'<div id="{p}-txt" style="position:absolute;left:14px;right:14px;top:470px;font:10px/1.25 Georgia;color:#7d6a5a;text-align:justify">' + (tiny + ' ') * 4 + '</div>'
            + ''.join(f'<div style="position:absolute;left:{14 + (k % 3) * 146}px;top:{650 + (k // 3) * 110}px;width:138px;height:100px;background:url(assets/img/resto.jpg) {k * 30}% {k * 20}%/400%;filter:brightness(0.28)"></div>' for k in range(6))
            + f'<div style="position:absolute;left:14px;right:14px;top:880px;font:9px/1.3 Arial;color:#6b5a4c">' + (tiny + ' ') * 2 + '</div>'
            f'<div id="{p}-cram" style="position:absolute;left:0;right:0;top:470px;height:420px"></div>'
            '</div>')

def CLEAN(p):
    """the same restaurant done right: one bright photo, one name, one button"""
    return (f'<div style="position:absolute;inset:0;background:#fbfaf7">'
            f'<div style="position:absolute;left:0;right:0;top:0;height:560px;background:url(assets/img/resto.jpg) 50% 45%/cover;filter:brightness(1.25) saturate(1.1)"></div>'
            f'<div style="position:absolute;left:0;right:0;top:300px;height:260px;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,0.55))"></div>'
            f'<div style="position:absolute;left:36px;top:430px;font:900 50px/1 {UB};color:#fff;letter-spacing:-0.02em">Trattoria</div>'
            f'<div style="position:absolute;left:36px;top:492px;font:600 26px/1 {SF};color:rgba(255,255,255,0.9)">Cucina di casa · aperto stasera</div>'
            f'<div style="position:absolute;left:36px;right:36px;top:600px;font:600 30px/1.3 {SF};color:#1d1d1f">Pasta fatta a mano, forno a legna, a due passi da te.</div>'
            f'<div id="{p}-btn" style="position:absolute;left:36px;right:36px;top:730px;height:96px;border-radius:48px;background:#1d1d1f;color:#fff;font:700 34px/96px {SF};text-align:center">Prenota un tavolo</div>'
            f'<div style="position:absolute;left:36px;right:36px;top:850px;height:84px;border-radius:42px;border:3px solid #1d1d1f;color:#1d1d1f;font:600 30px/78px {SF};text-align:center">Guarda il menu</div>'
            + ''.join(f'<div style="position:absolute;left:{36 + k * 150}px;top:964px;font:600 22px/1 {SF};color:#86868b">{w}</div>' for k, w in enumerate(['★ 4,8', 'Centro', '20-23'])) +
            '</div>')

def MOCK(k):
    """a generic web page thumbnail, for the 2006 experiment"""
    pal = [('#ff6b6b', '#fff3e0'), ('#4d96ff', '#eef4ff'), ('#2b2d42', '#edf2f4'), ('#6bcb77', '#f4fff5'), ('#ffd93d', '#222'), ('#9d4edd', '#f6efff')][k % 6]
    a, b = pal
    return (f'<div style="position:absolute;inset:0;background:{b}">'
            f'<div style="position:absolute;left:0;right:0;top:0;height:70px;background:{a}"></div>'
            + ''.join(f'<i style="position:absolute;left:{40 + j * 120}px;top:26px;width:90px;height:18px;border-radius:9px;background:rgba(255,255,255,0.7)"></i>' for j in range(4))
            + f'<div style="position:absolute;left:40px;right:40px;top:110px;height:{260 + (k % 3) * 60}px;border-radius:18px;background:{a};opacity:0.85"></div>'
            + ''.join(f'<i style="position:absolute;left:40px;width:{560 - (j * 97 + k * 31) % 240}px;top:{440 + (k % 3) * 60 + j * 46}px;height:22px;border-radius:11px;background:rgba(127,127,127,0.35)"></i>' for j in range(6))
            + ''.join(f'<i style="position:absolute;left:{40 + j * 210}px;top:760px;width:190px;height:150px;border-radius:14px;background:{a};opacity:0.5"></i>' for j in range(3))
            + '</div>')

def S(sid, k0, k1, parts, fx=(), tin=None, tout=None, css='', tag=True):
    """assemble a scene from (html, js) parts"""
    if tag: parts = list(parts) + [RAW('<div class="tag"><i></i>APEX MEDIA</div>')]
    html = '\n'.join(p[0] for p in parts); js = ''.join(p[1] for p in parts)
    d = T[k1] - T[k0]
    html = html.replace('__DUR__', '%.2f' % d)
    def clamp(m):
        ln = CLIPLEN.get(m.group(2), 5.0)
        return 'data-media-start="%.2f" data-clip="%s"' % (max(0.0, min(float(m.group(1)), ln - d - 0.08)), m.group(2))
    html = re.sub(r'data-media-start="([0-9.]+)" data-clip="(\w+)"', clamp, html)
    R.add(sid, k0, k1, html, js, css=css, fx=list(fx), ground='dark', cam=False, tin=tin, tout=tout)

# ================================================================ HOOK (0 - 9.06)
S('s01', 'start', 'battito', [VID('a', 'hook', 0.0, s=(1.12, 1.02), origin='50% 30%'), VIG(),
    SM('a-s', 'il tuo cliente decide', 750, 0.05), BIG('a-t', 'SE FIDARSI<br>DI TE', 880, '«fidarsi» - 0.12', box=RED, size=104)],
    fx=[('impact-bass-1', 'start', 0.0, 0.6), ('stamp', 'fidarsi', -0.12, 0.45)])
S('s02', 'battito', 'cinq', [VID('b', 'eye', 0.3, s=(1.0, 1.12)), VIG(),
    SM('b-s', 'prima di un', 1250, 0.0), BIG('b-t', 'BATTITO<br>DI CIGLIA', 1350, '«ciglia» - 0.15', size=104),
    CHIP('b-c', 'un battito = 100-400 ms', 250, 300, 0.25, bg='#fff', size=36)],
    fx=[('swoosh', 'battito', 0.0, 0.3), ('hit', 'ciglia', -0.15, 0.35), ('pop', 'battito', 0.25, 0.25)])
S('s03', 'cinq', 'enon', [GRID('c'),
    RAW(f'<div id="c-n" class="bg" style="top:470px;font-size:420px;line-height:1;opacity:0"><span id="c-c" style="color:{YEL}">0</span></div>',
        '    tl.fromTo("#c-n", { opacity: 0, scale: 2.2 }, { opacity: 1, scale: 1, duration: 0.22, ease: "power4.in" }, 0.0);\n'
        '    count(tl, "#c-c", 0, 50, 0.05, 0.45, (v) => Math.round(v));\n    shake(tl, "#c-n", 0.22, 22);\n'),
    BIG('c-t', 'MILLISECONDI', 960, '«secondi» - 0.25', size=96),
    FLASH('c-f', 0.0)],
    fx=[('bass-drop', 'cinq', -0.05, 0.9), ('counter', 'cinq', 0.05, 0.5), ('hit', 'secondi', -0.25, 0.35)], tin='N')
S('s04', 'enon', 'nel06', [VID('d', 'watch', 1.0, s=(1.0, 1.15), origin='50% 55%'), VIG(),
    SM('d-s', 'e non è un modo di dire', 1250, 0.0), BIG('d-t', "L'HANNO<br>MISURATO", 1350, '«hanno» - 0.15', box=YEL, col=INK, size=100)],
    fx=[('tick', 'enon', 0.2, 0.4), ('tick', 'enon', 0.7, 0.4), ('tick', 'enon', 1.2, 0.4), ('stamp', 'hanno', -0.15, 0.45)])

# ================================================================ THE 2006 EXPERIMENT (9.06 - 22.82)
S('s05', 'nel06', 'pagine', [VID('e', 'lab', 0.5, s=(1.25, 1.1), origin='50% 48%'), VIG(),
    RAW(f'<div id="e-y" class="bg" style="top:300px;font-size:230px;opacity:0;color:{YEL}">2006</div>',
        '    tl.fromTo("#e-y", { opacity: 0, scale: 0.5, filter: "blur(20px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.3, ease: "expo.out" }, «y06» - 0.05);\n'),
    SM('e-s', 'alcuni ricercatori', 1250, '«ricerc» - 0.35'), BIG('e-t', 'UN ESPERIMENTO', 1350, '«ricerc» - 0.1', size=92),
    SRC('e-src', 'Lindgaard et al., Behaviour &amp; Information Technology, 2006', 1560, '«ricerc»')],
    fx=[('whoosh-cinematic', 'nel06', -0.2, 0.35), ('hit', 'y06', -0.05, 0.35), ('scan', 'ricerc', 0.0, 0.3)])
PAGES = ''.join(f'<div class="pg" id="f-p{k}" style="position:absolute;left:190px;top:330px;width:700px;height:950px;border-radius:26px;overflow:hidden;box-shadow:0 50px 140px rgba(0,0,0,0.8);opacity:0">{MOCK(k)}</div>' for k in range(5))
PJ = ''.join(f'    tl.fromTo("#f-p{k}", {{ opacity: 0, scale: 1.08, rotation: {(-1) ** k * 3} }}, {{ opacity: 1, scale: 1, rotation: 0, duration: 0.05 }}, {0.05 + k * 0.46:.2f});\n'
             + (f'    tl.to("#f-p{k}", {{ opacity: 0, duration: 0.03 }}, {0.05 + k * 0.46 + 0.44:.2f});\n' if k < 4 else '') for k in range(5))
S('s06', 'pagine', 'un_lampo', [GRID('f'), RAW(PAGES, PJ),
    RAW(f'<div id="f-ms" class="chip" style="left:660px;top:290px;background:{RED};color:#fff;opacity:0">0,05 s</div>',
        '    tl.fromTo("#f-ms", { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2.6)" }, 0.05);\n'),
    SM('f-s', 'pagine web mostrate per', 1330, 0.0), BIG('f-t', '50 MILLISECONDI', 1430, '«p50» - 0.12', box=YEL, col=INK, size=84)],
    fx=[('click', 'pagine', 0.05, 0.4), ('click', 'pagine', 0.51, 0.4), ('click', 'pagine', 0.97, 0.4), ('click', 'pagine', 1.43, 0.4), ('click', 'pagine', 1.89, 0.4), ('hit', 'p50', -0.12, 0.3)])
S('s07', 'un_lampo', 'eppure', [GRID('g'),
    RAW(f'<div id="g-t" class="bg" style="top:700px;font-size:190px;opacity:0">UN<br><span style="color:{YEL}">LAMPO.</span></div>',
        '    tl.fromTo("#g-t", { opacity: 0, scale: 1.8, filter: "blur(24px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.16, ease: "power4.in" }, 0.0);\n    shake(tl, "#g-t", 0.16, 26);\n'),
    FLASH('g-f', 0.0, 1.0)],
    fx=[('glitch', 'un_lampo', 0.0, 0.45), ('impact-bass-1', 'un_lampo', 0.0, 0.5)], tin='N')
S('s08', 'eppure', 'quasi', [VID('h', 'lab', 2.6, s=(1.05, 1.18), origin='50% 48%'), VIG(),
    SM('h-s', 'eppure le persone avevano', 1150, 0.05), BIG('h-t', 'GIÀ DECISO', 1250, '«deciso» - 0.12', box=YEL, col=INK, size=104),
    SM('h-s2', 'se gli piacevano', 1420, '«piacevano» - 0.1')],
    fx=[('swipe', 'eppure', -0.1, 0.25), ('stamp', 'deciso', -0.12, 0.45), ('pop', 'piacevano', -0.1, 0.25)])
COL = lambda i, lab, x, t: RAW(
    f'<div id="{i}" style="position:absolute;left:{x}px;top:520px;width:380px;height:560px;border-radius:36px;background:rgba(255,255,255,0.06);border:2px solid rgba(255,255,255,0.14);opacity:0">'
    f'<div style="position:absolute;left:0;right:0;top:40px;text-align:center;font:900 52px/1 {UB};color:#fff">{lab}</div>'
    f'<div style="position:absolute;left:40px;right:40px;top:130px;height:230px;border-radius:18px;overflow:hidden">{MOCK(1)}</div>'
    f'<div style="position:absolute;left:40px;right:40px;top:420px;height:26px;border-radius:13px;background:rgba(255,255,255,0.15)"><i id="{i}-b" style="position:absolute;left:0;top:0;bottom:0;width:100%;border-radius:13px;background:{GRN};transform-origin:0 50%"></i></div>'
    f'<div style="position:absolute;left:0;right:0;top:476px;text-align:center;font:600 30px/1 {SF};color:rgba(255,255,255,0.7)">giudizio</div></div>',
    f'    tl.fromTo("#{i}", {{ opacity: 0, y: 200 }}, {{ opacity: 1, y: 0, duration: 0.3, ease: "back.out(1.5)" }}, {L(t)});\n'
    f'    tl.fromTo("#{i}-b", {{ scaleX: 0 }}, {{ scaleX: 0.8, duration: 0.5, ease: "power3.out" }}, {L(t)} + 0.2);\n')
S('s09', 'quasi', 'pensa', [GRID('i'),
    SM('i-s', 'quasi lo stesso giudizio', 280, 0.0), COL('i-a', '50 ms', 90, 0.15), COL('i-b2', 'con calma', 610, '«calma» - 0.35'),
    RAW(f'<div id="i-eq" style="position:absolute;left:0;right:0;top:700px;text-align:center;font:900 150px/1 {UB};color:{YEL};opacity:0">≈</div>',
        '    tl.fromTo("#i-eq", { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)" }, «calma» + 0.05);\n'),
    BIG('i-t', 'STESSO VOTO', 1200, '«giudizio» - 0.1', size=100),
    SRC('i-src', 'Lindgaard et al., 2006', 1400, '«giudizio»')],
    fx=[('whoosh-short', 'quasi', 0.0, 0.3), ('pop', 'quasi', 0.15, 0.3), ('stamp', 'giudizio', -0.1, 0.4), ('pop', 'calma', -0.35, 0.3), ('ding', 'calma', 0.05, 0.35)])

# ================================================================ THE STORY (22.82 - 33.65)
SB = (f'<div id="j-bar" style="position:absolute;left:90px;top:300px;width:900px;height:120px;border-radius:60px;background:rgba(255,255,255,0.95);box-shadow:0 30px 80px rgba(0,0,0,0.5);opacity:0">'
      f'<div style="position:absolute;left:44px;top:34px;width:46px;height:46px;border-radius:50%;border:6px solid #86868b"></div>'
      f'<div id="j-q" class="split" style="position:absolute;left:120px;top:0;font:600 50px/120px {SF};color:#1d1d1f">ristorante vicino a me</div></div>')
S('s10', 'pensa', 'apre', [VID('j', 'sofa', 0.6, s=(1.0, 1.1), origin='70% 50%'), VIG(),
    RAW(SB, '    tl.fromTo("#j-bar", { opacity: 0, y: -80 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(1.8)" }, 0.1);\n    typeIn(tl, "#j-q", «ristorante» - 0.4, 0.04);\n'),
    SM('j-s', 'pensa a chi cerca un ristorante', 1250, 0.0), BIG('j-t', 'LA SERA', 1350, '«sera» - 0.12', size=120)],
    fx=[('whoosh-cinematic', 'pensa', -0.2, 0.35), ('typing', 'ristorante', -0.4, 0.35), ('hit', 'sera', -0.12, 0.3)])
LBL = lambda i, text, x, y, t, rot: RAW(
    f'<div class="chip" id="{i}" style="left:{x}px;top:{y}px;background:{RED};color:#fff;font-size:44px;transform:rotate({rot}deg);opacity:0">✕ {text}</div>',
    f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 2.2, rotation: {rot - 14} }}, {{ opacity: 1, scale: 1, rotation: {rot}, duration: 0.2, ease: "power4.in" }}, {L(t)});\n    shake(tl, "#{i}", {L(t)} + 0.2, 12);\n')
S('s11', 'apre', 'nonlegge', [GRID('k'),
    RAW('<div id="k-w" style="position:absolute;inset:0;transform-origin:50% 45%">' + IPHONE('k-ph', 250, 170, 580, UGLY('k'), 0.0, rot=-2)[0] + '</div>',
        IPHONE('k-ph', 250, 170, 580, '', 0.0, rot=-2)[1] + '    tl.fromTo("#k-w", { scale: 1.0 }, { scale: 1.1, duration: DUR, ease: "none" }, 0);\n'),
    SM('k-s', 'apre il tuo sito', 1430, 0.25),
    LBL('k-l1', 'FOTO SCURE', 90, 420, '«foto» - 0.1', -6), LBL('k-l2', 'SCRITTE MINUSCOLE', 330, 760, '«minuscole» - 0.15', 4),
    LBL('k-l3', 'TUTTO AMMASSATO', 120, 1060, '«tutto» - 0.1', -4)],
    fx=[('swipe', 'apre', 0.0, 0.3), ('stamp', 'foto', -0.1, 0.45), ('stamp', 'minuscole', -0.15, 0.45), ('stamp', 'tutto', -0.1, 0.45)])
S('s12', 'nonlegge', 'torna', [VID('l', 'thumb', 1.0, s=(1.1, 1.2)), VIG(),
    SM('l-s', 'non legge', 1250, 0.0), BIG('l-t', 'UNA RIGA', 1350, '«riga» - 0.12', box=RED, size=130)],
    fx=[('swoosh', 'nonlegge', 0.0, 0.25), ('hit', 'riga', -0.12, 0.35)])
S('s13', 'torna', 'prenota', [GRID('m'),
    RAW(f'<svg id="m-a" viewBox="0 0 100 60" style="position:absolute;left:290px;top:480px;width:500px;height:300px"><path d="M4 30 L40 4 L40 20 L96 20 L96 40 L40 40 L40 56 Z" fill="{RED}"/></svg>',
        '    tl.fromTo("#m-a", { x: 500, opacity: 0 }, { x: -60, opacity: 1, duration: 0.3, ease: "expo.out" }, 0.0);\n    tl.to("#m-a", { x: -160, duration: 0.8, ease: "none" }, 0.3);\n'),
    BIG('m-t', 'TORNA<br>INDIETRO', 980, '«indietro» - 0.15', size=120)],
    fx=[('swipe', 'torna', 0.0, 0.35), ('hit', 'indietro', -0.15, 0.3)], tin='N')
S('s14', 'prenota', 'nel12', [VID('n', 'resto', 1.0, s=(1.18, 1.05), origin='50% 45%'), VIG(),
    SM('n-s', 'e prenota da', 1250, 0.0), BIG('n-t', 'QUELLO<br>ACCANTO', 1350, '«accanto» - 0.15', box=YEL, col=INK, size=104)],
    fx=[('whoosh-short', 'prenota', -0.1, 0.3), ('stamp', 'accanto', -0.15, 0.45)])

# ================================================================ THE 2012 STUDY (33.65 - 42.84)
S('s15', 'nel12', 'cervello', [GRID('o'),
    RAW(f'<div id="o-y" class="bg" style="top:560px;font-size:260px;opacity:0"><span id="o-c" style="color:{YEL}">2006</span></div>',
        '    tl.fromTo("#o-y", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, 0.0);\n'
        '    count(tl, "#o-c", 2006, 2012, 0.05, 0.4, (v) => Math.round(v));\n'),
    CHIP('o-g', 'GOOGLE RESEARCH', 300, 900, '«google» - 0.1', bg='#fff', size=46, rot=-3),
    SM('o-s', 'ha scoperto cosa guarda il cervello', 1150, '«cosa» - 0.3', size=74),
    SRC('o-src', 'Tuch et al., International Journal of Human-Computer Studies, 2012', 1400, '«google»')],
    fx=[('whoosh-cinematic', 'nel12', -0.2, 0.35), ('counter', 'nel12', 0.05, 0.45), ('pop', 'google', -0.1, 0.35)])
S('s16', 'cervello', 'due', [VID('p', 'brain', 1.5, s=(1.0, 1.25)), VIG(),
    SM('p-s', 'il cervello, in quel', 1250, 0.0), BIG('p-t', 'LAMPO', 1350, '«lampo2» - 0.12', col=YEL, size=150), FLASH('p-f', '«lampo2» - 0.1', 0.5)],
    fx=[('sparkle', 'cervello', 0.0, 0.35), ('hit', 'lampo2', -0.12, 0.35)])
S('s17', 'due', 'se', [GRID('q'),
    RAW(f'<div id="q-n" class="bg" style="top:470px;font-size:520px;line-height:1;opacity:0;color:{YEL}">2</div>',
        '    tl.fromTo("#q-n", { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.18, ease: "power4.in" }, 0.0);\n    shake(tl, "#q-n", 0.18, 24);\n'),
    BIG('q-t', 'COSE', 1080, '«cose» - 0.2', size=130)],
    fx=[('impact-bass-1', 'due', 0.0, 0.5), ('hit', 'cose', -0.2, 0.3)], tin='N')
S('s18', 'se', 'esese', [VID('r', 'table', 3.0, s=(1.0, 1.08)), VIG(),
    CHIP('r-c', '1', 80, 240, 0.0, bg='#fff', size=56),
    SM('r-s', 'se il sito è', 1250, 0.0), BIG('r-t', 'SEMPLICE', 1350, '«semplice» - 0.12', box=GRN, col=INK, size=120)],
    fx=[('pop', 'se', 0.0, 0.3), ('ding', 'semplice', -0.12, 0.4)])
S('s19', 'esese', 'iltuo', [GRID('s'),
    IPHONE('s-ph', 270, 160, 540, CLEAN('s'), 0.0, rot=2),
    CHIP('s-c', '2', 80, 240, 0.0, bg='#fff', size=56),
    SM('s-s', 'e se sembra', 1290, 0.1), BIG('s-t', 'QUELLO CHE<br>SI ASPETTA', 1390, '«aspetta» - 0.4', box=GRN, col=INK, size=86)],
    fx=[('swipe', 'esese', 0.0, 0.3), ('pop', 'esese', 0.0, 0.25), ('ding', 'aspetta', -0.4, 0.4)])

# ================================================================ PAYOFF (42.84 - 47.48)
S('t20', 'iltuo', 'ha', [GRID('t'),
    SM('t-s', 'il tuo sito non ha', 520, 0.0),
    RAW(f'<div id="t-m" class="bg" style="top:660px;font-size:120px;opacity:0;white-space:nowrap"><b style="background:#fff;color:#111;position:relative">UN MINUTO<i id="t-x" style="position:absolute;left:-16px;right:-16px;top:50%;height:26px;margin-top:-13px;border-radius:13px;background:{RED};transform-origin:0 50%"></i></b></div>',
        '    tl.fromTo("#t-m", { opacity: 0, scale: 1.7 }, { opacity: 1, scale: 1, duration: 0.2, ease: "power4.in" }, «minuto» - 0.15);\n'
        '    tl.fromTo("#t-x", { scaleX: 0 }, { scaleX: 1, duration: 0.2, ease: "power3.out" }, «convincere» - 0.1);\n'),
    SM('t-s2', 'per convincere', 880, '«convincere» - 0.2')],
    fx=[('whoosh-short', 'iltuo', 0.0, 0.3), ('hit', 'minuto', -0.15, 0.35), ('tear', 'convincere', -0.1, 0.5)])
S('t21', 'ha', 'vuoi', [VID('u', 'eye', 2.0, s=(1.3, 1.1), shade=0.55),
    RAW(f'<div id="u-n" class="bg" style="top:430px;font-size:430px;line-height:1;opacity:0;color:{YEL}">50</div>',
        '    tl.fromTo("#u-n", { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.18, ease: "power4.in" }, «h50» - 0.15);\n    shake(tl, "#u-n", «h50» + 0.03, 26);\n'),
    BIG('u-t', 'MILLISECONDI', 930, '«msec» - 0.15', size=96), FLASH('u-f', '«h50» - 0.12', 0.7)],
    fx=[('bass-drop', 'h50', -0.17, 0.9), ('hit', 'msec', -0.15, 0.3)], tin='N')

REALS = ''.join(f'<img id="v-r{k}" src="assets/img/site-{n}.jpg" style="position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:50% 0;opacity:{1 if k == 0 else 0}">' for k, n in enumerate(['bagnarino', 'fioreria', 'essenza']))
REALS_JS = ''.join(f'    tl.fromTo("#v-r{k}", {{ opacity: 0, x: 460 }}, {{ opacity: 1, x: 0, duration: 0.22, ease: "power3.out" }}, {t});\n' for k, t in ((1, 1.05), (2, 2.0)))
# ================================================================ CTA AND LOOP (47.48 - END)
S('t22', 'vuoi', 'scrivi', [GRID('v'),
    IPHONE('v-ph', 300, 180, 480, REALS, 0.05, rot=-3),
    RAW('', REALS_JS),
    CHIP('v-a', 'SITI VERI · APEX MEDIA', 450, 92, 0.35, bg='#fff', size=34, rot=-2),
    CHIP('v-e', '€ ?', 700, 300, '«costa» - 0.1', bg=YEL, size=80, rot=6),
    SM('v-s', 'vuoi sapere', 1220, 0.1), BIG('v-t', 'QUANTO COSTA?', 1320, '«costa» - 0.12', size=92),
    SM('v-s2', 'un sito così per la tua attività', 1470, '«sito» - 2.2', size=64)],
    fx=[('whoosh-cinematic', 'vuoi', -0.2, 0.3), ('cash', 'costa', -0.1, 0.4)])
S('t23', 'scrivi', 'perche', [GRID('w'),
    RAW(f'<div style="position:absolute;left:0;right:0;top:240px;text-align:center;font:italic 400 92px/1 {SER};color:#fff">scrivi nei commenti</div>', ''),
    BIG('w-w', 'SITO', 360, '«sito» - 0.2', box=YEL, col=INK, size=190),
    RAW(commentbar('w', 'SITO', 720, dark=True), commentbar_js('w', '«sito» - 0.1', 0.09)),
    SM('w-s', 'e ti dico quanto può costare il tuo', 1010, '«edico» - 0.15', size=66),
    RAW(keyboard('w', 1230, dark=True), '    tl.fromTo("#w-kb", { y: 700 }, { y: 0, duration: 0.3, ease: "expo.out" }, 0.0);\n' + keys_js('w', 'SITO', '«sito» - 0.1', 0.09)
        + '    tl.fromTo("#w-pub", { scale: 1 }, { scale: 1.3, duration: 0.08, yoyo: true, repeat: 1 }, «sito» + 0.45);\n')],
    css=KBCSS, fx=[('swipe', 'scrivi', -0.1, 0.3), ('typing', 'sito', -0.1, 0.3), ('stamp', 'sito', -0.2, 0.35), ('click', 'sito', 0.45, 0.4), ('notif', 'edico', 0.0, 0.3)])
S('t24', 'perche', 'END', [VID('x', 'drop', 1.2, s=(1.15, 1.0)), VIG(),
    SM('x-s', 'perché ricorda:', 820, 0.1, size=96)],
    fx=[('riser', 'perche', -0.1, 0.25), ('whoosh-short', 'END', -0.25, 0.3)])

BED = 0.075; ROOT = '#000'
