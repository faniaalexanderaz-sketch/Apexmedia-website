# CARD: the only reel on the Bagnarino red. The loyalty card redrawn from the real one (site and post-2-card.jpg): stamps land, prizes come out.
import sys, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(P, "..", "bagnarino-kit"))
from bag import *
from times import T

SCURO = '#7E1E1A'
def bg(B, sid, k0, k1):
    rings = ''.join(f'<i style="position:absolute;left:{540 - r}px;top:{760 - r}px;width:{2 * r}px;height:{2 * r}px;border-radius:50%;border:3px solid rgba(250,246,238,0.13)"></i>' for r in (380, 520, 660, 800, 940))
    return (f'<div id="{sid}-rg" style="position:absolute;inset:0;transform-origin:540px 760px">{rings}</div>', f'    tl.fromTo("#{sid}-rg", {{ scale: 0.94 }}, {{ scale: 1.08, duration: DUR, ease: "none" }}, 0);\n')
st = dict(ground='radial-gradient(110% 75% at 50% 40%, #C63D35 0%, #B4302A 45%, #8E241F 100%)', root=ROSSO, osh=0.36, gsh=0.3, bg=bg, obj='flip', kw='stamp', kwbg=(AVORIO, INK), kwfg=(ROSSO, AVORIO), cta=(AVORIO, ROSSO), sub=AVORIO)
B = Bag(T, words(P), st, {4.38: '3', 10.24: '10'})
MARK = open(os.path.join(P, 'assets/img/logo-mark.svg')).read()
MARK = re.sub(r'<title>.*?</title>', '', re.sub(r'fill="#[0-9A-Fa-f]{3,6}"', f'fill="{ROSSO}"', MARK))
def CARD(i, x, y, w, on, new=(), t0=0.0, st_=0.09, rot=(-4, 3), hook=False, enter='flip'):
    """the card: logo, name, 10 slots; `on` stamps already there, `new` = slot numbers stamped one after the other from t0"""
    k = w / 900; h = 600 * k; html = ''; js = ''
    for n in range(10):
        cx, cy = (110 + (n % 5) * 170) * k, (285 + (n // 5) * 165) * k; r = 66 * k; prize = n + 1 in (3, 5, 7, 10)
        html += f'<div style="position:absolute;left:{cx - r:.0f}px;top:{cy - r:.0f}px;width:{2 * r:.0f}px;height:{2 * r:.0f}px;border-radius:50%;border:{4 * k:.1f}px {"solid " + OCRA if prize else "dashed rgba(27,42,58,0.45)"};text-align:center;font:500 {40 * k:.0f}px/{2 * r - 8 * k:.0f}px {MONO};color:rgba(27,42,58,0.55)">{n + 1}</div>'
        if n + 1 <= on or n + 1 in new:
            html += (f'<div id="{i}-s{n + 1}" style="position:absolute;left:{cx - r * 0.9:.0f}px;top:{cy - r * 0.9:.0f}px;width:{1.8 * r:.0f}px;height:{1.8 * r:.0f}px;border-radius:50%;border:{6 * k:.1f}px solid {ROSSO};background:#F6EFE2;display:flex;align-items:center;justify-content:center;transform:rotate({(n * 37) % 30 - 15}deg)">'
                     f'<div style="width:{66 * k:.0f}px;height:{66 * k:.0f}px;display:flex;align-items:center">{MARK}</div></div>')
        if n + 1 in new:
            js += f'    tl.fromTo("#{i}-s{n + 1}", {{ opacity: 0, scale: 2.4 }}, {{ opacity: 1, scale: 1, duration: 0.14, ease: "power4.in" }}, {t0} + {list(new).index(n + 1) * st_:.2f});\n'
    out = (f'<div id="{i}" style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h:.0f}px;border-radius:{40 * k:.0f}px;background:linear-gradient(135deg, #FAF4E8, #EADFCB);box-shadow:0 34px 80px rgba(40,6,4,0.5);{"" if hook else "opacity:0"}">'
           f'<img src="assets/img/logo.svg" style="position:absolute;left:{44 * k:.0f}px;top:{42 * k:.0f}px;width:{330 * k:.0f}px"><b style="position:absolute;right:{44 * k:.0f}px;top:{62 * k:.0f}px;font:600 {58 * k:.0f}px/1 {FR};color:{INK};letter-spacing:-0.02em">Bagnarino Card</b>{html}</div>')
    if hook: e = f'    tl.fromTo("#{i}", {{ rotationY: -24, rotation: -9, transformPerspective: 1500 }}, {{ rotationY: 0, rotation: {rot[0]}, transformPerspective: 1500, duration: 0.7, ease: "back.out(1.6)" }}, 0);\n'
    else: e = f'    tl.fromTo("#{i}", {{ opacity: 0, rotationY: 100, rotation: {rot[0]}, transformPerspective: 1500 }}, {{ opacity: 1, rotationY: 0, rotation: {rot[1]}, transformPerspective: 1500, duration: 0.45, ease: "back.out(1.3)" }}, 0);\n'
    return out, e + js
B.S('a01', 'start', 'ogni', [CARD('a-c', 90, 480, 900, 0, hook=True), B.KW('a-k', 'QUESTA È GRATIS', 0, top=290, size=100, hook=True)], fx=[('pop', 'start', 0.02, 0.07)])
STAMP = lambda t: (f'<div id="b-st" style="position:absolute;left:55px;top:150px;width:330px;opacity:0;filter:drop-shadow(0 30px 26px rgba(40,6,4,0.45))"><img src="assets/obj/stamper.png" style="width:100%;display:block"></div>',
    f'    tl.fromTo("#b-st", {{ opacity: 0, y: -420, rotation: 12 }}, {{ opacity: 1, y: -60, rotation: 6, duration: 0.5, ease: "power2.out" }}, 0.5);\n    tl.to("#b-st", {{ y: 305, rotation: 0, duration: 0.16, ease: "power4.in" }}, {t} - 0.16);\n    tl.to("#b-st", {{ y: -620, rotation: -10, duration: 0.34, ease: "power2.in" }}, {t} + 0.1);\n')
B.S('b02', 'ogni', 'tre', [CARD('b-c', 90, 540, 900, 0, new=(1,), t0='«timbro» - 0.14', rot=(-2, 0)), STAMP('«timbro»'), B.KW('b-k', '1 GIORNO = 1 TIMBRO', '«lavorare»', c=0, mode='rise')], fx=[('stamp', 'timbro', 0.0, 0.13)])
def PRIZE(sid, k0, k1, on, new, obj, ow, by, lab, kw, tk, to, fx):
    B.S(sid, k0, k1, [CARD(sid + '-c', 230, 240, 620, on, new=new, t0=0.12, st_=0.1, rot=(-5, -3)), B.OBJ(sid + '-o', obj, 540, by, ow, to, rot=(-3, 3)), B.LAB(sid + '-l', lab, 640, 610, 0.3, c=0, rot=5, size=40), B.KW(sid + '-k', kw, tk, c=0)], fx=fx)
PRIZE('c03', 'tre', 'cinque', 1, (2, 3), 'prints', 640, 1230, '3 TIMBRI', '25 STAMPE GRATIS', '«stampe» - 0.05', '«stampe» - 0.1', [('click-soft', 'tre', 0.2, 0.12)])
PRIZE('d04', 'cinque', 'dieci', 3, (4, 5), 'chairs2', 640, 1230, '5 TIMBRI', 'PORTA UN AMICO', '«amico» - 0.1', '«amico» - 0.25', [('click-soft', 'cinque', 0.2, 0.12)])
PRIZE('e05', 'dieci', 'bagnarino', 5, (6, 7, 8, 9, 10), 'gift', 520, 1240, '10 TIMBRI', "L'11ª È GRATIS", '«undicesima» + 0.1', '«undicesima» - 0.1', [('click-soft', 'dieci', 0.5, 0.12), ('ding', 'undicesima', 0.1, 0.06)])
B.OUTRO('f06', [B.PHOTO('f-p', 'sala', 90, 370, 900, 720, 0.0, push=(1.0, 1.12), rot=1.5), B.TAG('f-t', '€20', 'LA GIORNATA', 580, 930, 1.6, rot=-5)])
B.CLOSE('g07', 'La card è gratis, senza app.')
BED = 0.13
