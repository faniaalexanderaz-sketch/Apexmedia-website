# ZERO: ivory paper, giant ink zeros. The three things you do NOT pay or sign, each closed by a rolling "0"; then the only price.
import sys, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(P, "..", "bagnarino-kit"))
from bag import *
from times import T

def bg(B, sid, k0, k1):
    return ('<div style="position:absolute;inset:0;background-image:radial-gradient(rgba(27,42,58,0.16) 2.5px, transparent 3px);background-size:54px 54px"></div>'
            '<div style="position:absolute;left:60px;right:60px;top:150px;height:4px;background:#1B2A3A"></div>', '')
st = dict(ground='radial-gradient(120% 80% at 50% 40%, #EFE6D4 0%, #E3D6BC 100%)', root='#E3D6BC', text=INK, sub=INK, osh=0.34, gsh=0.3, string='rgba(27,42,58,0.6)', logo='logo',
          kwbg=(INK, OCRA), kwfg=(AVORIO, INK), bg=bg, obj='bounce', kw='slam', cta=(INK, AVORIO))
B = Bag(T, words(P), st, {2.35: '', 2.49: "d'iscrizione?"})
def SCORE(i, n, t):
    """three slots at the top: the zeros collected so far"""
    h = j = ''
    for k in range(3):
        on = k <= n
        h += (f'<div style="position:absolute;left:{330 + k * 150}px;top:190px;width:120px;height:120px;border-radius:26px;border:5px solid {INK};overflow:hidden;text-align:center">'
              f'<b id="{i}-{k}" style="display:block;font:700 104px/106px {FR};color:{INK};{"" if on else "opacity:0"}">0</b></div>')
        if k == n: j += f'    tl.fromTo("#{i}-{k}", {{ yPercent: 120 }}, {{ yPercent: 0, duration: 0.3, ease: "expo.out" }}, {t} + 0.12);\n'
    return h, j
def NO(sid, k0, k1, z, f, w, by, lab, n):
    obj = B.OBJ(sid + '-o', f, 540, by, w, 0.0)
    obj = (obj[0], obj[1] + f'    tl.to("#{sid}-o", {{ scale: 0, rotation: 40, duration: 0.2, ease: "power3.in" }}, «{z}» - 0.16);\n    tl.to("#{sid}-o-s", {{ opacity: 0, duration: 0.15 }}, «{z}» - 0.16);\n')
    B.S(sid, k0, k1, [obj, B.BIG(sid + '-z', '€0' if n != 1 else '0', 420, 700 if n != 1 else 860, f'«{z}» - 0.06', mode='roll', col=INK), SCORE(sid + '-sc', n, f'«{z}»'),
        B.KW(sid + '-k', lab, 0.12, c=0)], fx=[('click-soft', z, 0.0, 0.14)])
B.S('a01', 'start', 'quota', [B.OBJ('a-f', 'facade', 540, 1180, 720, hook=True, rot=(-1.5, 1.5)), B.KW('a-k', 'UFFICIO IN CENTRO', 0, top=300, size=88, hook=True),
    B.KW('a-k2', 'AD ALESSANDRIA', '«alessandria» - 0.08', c=1, size=92, rot=2)], fx=[('click-soft', 'alessandria', -0.06, 0.13)])
NO('b02', 'quota', 'contratto', 'zero1', 'piggy', 600, 1130, 'ISCRIZIONE', 0)
NO('c03', 'contratto', 'pagamento', 'zero2', 'contract', 720, 1140, 'CONTRATTO', 1)
NO('d04', 'pagamento', 'paghi', 'zero3', 'pos', 580, 1140, 'PAGAMENTO ONLINE', 2)
B.S('e05', 'paghi', 'venti', [B.OBJ('e-k', 'key', 540, 1090, 800, 0.0, rot=(-8, 6)), B.LAB('e-l', 'IN SEDE · CONTANTI O CARTA', 0, 380, 0.2, c=0, center=True, size=36), B.KW('e-kw', 'PAGHI QUI', '«paghi» + 0.1', c=0, size=118)])
B.S('f06', 'venti', 'scrivania', [B.TAG('f-1', '€20', 'GIORNATA INTERA', 110, 520, 0.0, rot=-6), B.TAG('f-2', '€10', 'MEZZA GIORNATA', 540, 760, '«dieci» - 0.15', rot=5), B.KW('f-k', '€20 AL GIORNO', 0.3, c=1)],
    fx=[('ding', 'venti', 0.05, 0.06)])
B.S('g07', 'scrivania', 'bagnarino', [B.OBJ('g-d', 'desk', 540, 860, 600, 0.0), B.OBJ('g-r', 'router', 270, 1200, 360, '«wifi» - 0.1', rot=(4, -4)), B.OBJ('g-p', 'printer', 790, 1200, 430, '«stampe» - 0.1'),
    B.KW('g-k', 'TUTTO COMPRESO', '«compresi» - 0.1', c=0)], fx=[('click-soft', 'compresi', -0.06, 0.13)])
B.OUTRO('h08', [B.PHOTO('h-p', 'esterno', 90, 370, 900, 700, 0.0, push=(1.0, 1.07), pos='50% 3%'), B.TAG('h-t', '€20', 'AL GIORNO', 580, 900, 0.5, rot=-5)])
B.CLOSE('i09', 'Zero iscrizione. Zero contratto.')
BED = 0.13
