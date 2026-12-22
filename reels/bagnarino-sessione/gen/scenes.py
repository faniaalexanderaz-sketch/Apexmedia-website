# SESSIONE: a notebook page, highlighter keywords, objects rising from the page. For students before an exam.
import sys, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(P, "..", "bagnarino-kit"))
from bag import *
from times import T

GIALLO = '#F2C14E'; VERDE = '#8FC7A4'
def bg(B, sid, k0, k1):
    holes = ''.join(f'<i style="position:absolute;left:28px;top:{y}px;width:44px;height:44px;border-radius:50%;background:#1B2A3A;box-shadow:inset 0 6px 10px rgba(0,0,0,0.6)"></i>' for y in (260, 780, 1300, 1720))
    return ('<div style="position:absolute;inset:0;background-image:linear-gradient(rgba(60,100,150,0.26) 3px, transparent 3px);background-size:100% 78px;background-position:0 24px"></div>'
            f'<div style="position:absolute;left:104px;top:0;bottom:0;width:4px;background:{OCRA}"></div>' + holes, '')
st = dict(ground='#FBF8F0', root='#FBF8F0', text=INK, sub=INK, osh=0.3, gsh=0.26, string='rgba(27,42,58,0.6)', logo='logo', frame='#FFFFFF', kwbg=(GIALLO, VERDE), kwfg=(INK, INK), bg=bg, obj='rise', kw='marker',
          cta=(INK, AVORIO), css='\n    .cap { left: 130px; }\n    .kw { left: 120px; right: 60px; }\n', enter='    tl.fromTo("#SID-st", { rotationY: -28, transformOrigin: "0% 50%", transformPerspective: 2200 }, { rotationY: 0, transformPerspective: 2200, duration: 0.34, ease: "power3.out" }, 0);\n')
B = Bag(T, words(P), st, {11.07: '180'})
B.S('a01', 'start', 'acasa', [B.OBJ('a-o', 'books', 560, 1200, 640, hook=True, rot=(-4, 4)), B.KW('a-k', 'HAI UN ESAME?', 0, top=290, size=110, hook=True)], fx=[('pop', 'start', 0.0, 0.07)])
B.S('b02', 'acasa', 'incentro', [B.OBJ('b-o', 'sleep', 560, 1170, 720, 0.0, rot=(-5, 5)), B.LAB('b-l', 'MODALITÀ CASA', 330, 330, 0.12, c=0, rot=-4), B.KW('b-k', 'A CASA NON STUDI', 0.25, c=0)], fx=[('click-soft', 'acasa', 0.2, 0.11)])
B.S('c03', 'incentro', 'silenzio', [B.PHOTO('c-p', 'sala', 130, 360, 880, 760, 0.0, push=(1.0, 1.14), mode='up', rot=1.2), B.LAB('c-l', 'CORSO LAMARMORA 46 · ALESSANDRIA', 0, 240, 0.25, c=0, rot=-2, size=32, center=True),
    B.KW('c-k', 'UNA SCRIVANIA TUA', '«scrivania» - 0.05', c=1)], fx=[('click-soft', 'scrivania', -0.02, 0.12)])
B.S('d04', 'silenzio', 'wifi', [B.OBJ('d-o', 'phones', 560, 1160, 680, 0.0, rot=(-6, 6)), B.KW('d-k', 'IN SILENZIO', 0.08, c=0)])
B.S('e05', 'wifi', 'appunti', [B.OBJ('e-o', 'router', 560, 1120, 640, 0.0, rot=(-3, 3)), B.KW('e-k', 'WI-FI IN FIBRA', '«fibra» - 0.1', c=1)], fx=[('click-soft', 'fibra', -0.05, 0.12)])
B.S('f06', 'appunti', 'dieci', [B.OBJ('f-p', 'printer', 700, 830, 560, 0.0, rot=(2, -2)), B.OBJ('f-n', 'notes', 400, 1210, 520, 0.35, rot=(-7, 4)), B.KW('f-k', 'STAMPE COMPRESE', '«compreso» - 0.1', c=0)], fx=[('click-soft', 'compreso', -0.05, 0.12)])
def DAYS(t):
    h = j = ''
    for k in range(10):
        x, y = 150 + (k % 5) * 170, 420 + (k // 5) * 190
        h += (f'<div id="g-d{k}" style="position:absolute;left:{x}px;top:{y}px;width:150px;height:165px;border-radius:20px;background:#fff;border:5px solid {INK};text-align:center;opacity:0"><b style="display:block;margin-top:26px;font:700 84px/1 {FR};color:{INK}">{k + 1}</b></div>')
        j += f'    tl.fromTo("#g-d{k}", {{ opacity: 0, scale: 0.4 }}, {{ opacity: 1, scale: 1, duration: 0.24, ease: "back.out(2)" }}, {t + k * 0.055:.2f});\n'
    return h, j
B.S('g07', 'dieci', 'diciotto', [DAYS(0.0), B.BIG('g-b', '€180', 860, 300, '«centottanta» - 0.1', mode='up'), B.LAB('g-l', 'VALIDO 3 MESI', 0, 300, 0.5, c=0, center=True), B.KW('g-k', '10 INGRESSI', 0.15, c=1, size=112)], fx=[('tick', 'dieci', 0.1, 0.07)])
B.S('h08', 'diciotto', 'bagnarino', [B.BIG('h-b', '€18', 460, 520, 0.0, mode='slam'), B.LAB('h-l', 'INVECE DI €20', 0, 360, 0.3, c=0, center=True, size=40), B.KW('h-k', 'AL GIORNO', 0.12, c=0, size=118)], fx=[('ding', 'diciotto', 0.1, 0.055)])
B.OUTRO('i09', [B.PHONE('i-ph', 300, 180, 500, 0.0, rot=3, tap=(161, 641, '«link» - 0.4'))], logo=False)
B.CLOSE('j10', 'Il tuo posto per studiare.')
BED = 0.13
