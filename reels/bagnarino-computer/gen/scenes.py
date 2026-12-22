# SOLO IL COMPUTER: solid ochre, ink blocks, a conveyor belt that never stops: one object per word, one tick per object.
import sys, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(P, "..", "bagnarino-kit"))
from bag import *
from times import T

V = 420  # belt speed, px per second
def bg(B, sid, k0, k1):
    a, b = -B.T[k0] * V, -B.T[k1] * V
    return (f'<div style="position:absolute;left:-40px;right:-40px;top:1190px;height:86px;background:{INK};border-radius:20px;box-shadow:0 30px 50px rgba(70,45,5,0.35)"></div>'
            f'<div id="{sid}-b" style="position:absolute;left:0;right:0;top:1206px;height:54px;background-image:repeating-linear-gradient(100deg, rgba(250,246,238,0.22) 0 26px, transparent 26px 105px)"></div>',
            f'    tl.fromTo("#{sid}-b", {{ backgroundPosition: "{a:.0f}px 0px" }}, {{ backgroundPosition: "{b:.0f}px 0px", duration: DUR, ease: "none" }}, 0);\n')
def plain(B, sid, k0, k1): return '', ''
st = dict(ground='linear-gradient(180deg, #D3A247 0%, #C9973B 60%, #BC8A2F 100%)', root=OCRA, text=INK, sub=INK, osh=0.3, gsh=0.0, string='rgba(27,42,58,0.7)', logo='logo', kwbg=(INK, AVORIO), kwfg=(AVORIO, INK), bg=bg, bg2=plain, obj='belt', kw='slide', cta=(INK, AVORIO))
B = Bag(T, words(P), st, {5.28: 'wi-fi', 11.82: 'Lamarmora', 11.97: '', 12.31: ''})
NAMES = ['SCRIVANIA', 'SEDIA', 'PRESA', 'WI-FI', 'STAMPANTE', 'CAFFÈ']
def LIST(i, n):
    """six boxes at the top, ticked one by one"""
    h = j = ''
    for k, nm in enumerate(NAMES):
        x, y = 60 + (k % 3) * 325, 200 + (k // 3) * 104; on = k <= n
        h += (f'<div style="position:absolute;left:{x}px;top:{y}px;width:310px;height:88px;border-radius:20px;background:{INK if on else "rgba(27,42,58,0.14)"}">'
              f'<svg id="{i}-t{k}" viewBox="0 0 24 24" width="46" height="46" style="position:absolute;left:16px;top:21px;{"" if on else "opacity:0"}"><path d="M4 13l5 5L20 7" fill="none" stroke="{OCRA}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
              f'<span style="position:absolute;left:74px;top:29px;font:500 32px/1 {MONO};color:{AVORIO if on else INK}">{nm}</span></div>')
        if k == n: j += f'    tl.fromTo("#{i}-t{k}", {{ scale: 0 }}, {{ scale: 1, duration: 0.25, ease: "back.out(3)" }}, 0.12);\n'
    return h, j
B.S('a01', 'start', 'alresto', [B.OBJ('a-o', 'backpack', 540, 1200, 620, hook=True, rot=(-2, 2), dy=0, shadow=False), B.KW('a-k', 'PORTA SOLO', 0, top=230, size=112, hook=True, c=1), B.KW('a-k2', 'IL COMPUTER', '«computer» - 0.1', c=0, size=112)], fx=[('click-soft', 'computer', -0.06, 0.13)])
B.S('b02', 'alresto', 'scrivania', [LIST('b-l', -1), B.OBJ('b-o', 'backpack', 540, 1200, 620, 0, hook=True, rot=(2, 2), dy=0, shadow=False, out='DUR - 0.2'), B.KW('b-k', 'AL RESTO PENSIAMO NOI', 0.15, c=1)])
for n, (sid, k0, k1, o, w, kw) in enumerate([('c03', 'scrivania', 'sedia', 'table', 780, 'SCRIVANIA'), ('d04', 'sedia', 'presa', 'chair', 470, 'SEDIA'), ('e05', 'presa', 'wifi', 'socket', 700, 'PRESA'),
        ('f06', 'wifi', 'stampante', 'router', 620, 'WI-FI IN FIBRA'), ('g07', 'stampante', 'caffe', 'printer', 700, 'STAMPANTE'), ('h08', 'caffe', 'venti', 'coffee', 640, 'CAFFÈ')]):
    B.S(sid, k0, k1, [LIST(sid + '-l', n), B.OBJ(sid + '-o', o, 540, 1200, w, 0.0, rot=(0, 0), dy=0, shadow=False, out='DUR - 0.16'), B.KW(sid + '-k', kw, 0.05, c=n % 2, size=None if len(kw) > 10 else 112)], fx=[('tick', k0, 0.12, 0.07)])
B.S('i09', 'venti', 'incentro', [B.BIG('i-b', '€20', 400, 540, 0.0, mode='slam', col=INK), B.LAB('i-l', 'LA GIORNATA INTERA', 0, 300, 0.25, c=1, center=True, size=40), B.KW('i-k', 'TUTTO COMPRESO', '«tutto» - 0.1', c=0)], fx=[('ding', 'venti', 0.12, 0.06)])
B.S('j10', 'incentro', 'bagnarino', [B.PHOTO('j-p', 'esterno', 90, 300, 900, 840, 0.0, push=(1.0, 1.1), pos='50% 6%', mode='side', rot=0), B.KW('j-k', 'CORSO LAMARMORA 46', '«corso» - 0.1', c=1)], fx=[('click-soft', 'corso', -0.05, 0.12)], bg=plain)
B.OUTRO('k11', [B.PHONE('k-ph', 290, 180, 500, 0.0, rot=2, tap=(161, 641, '«link» - 0.4'))], logo=False)
# the ochre stripe of the logo would vanish on ochre: the closing card is on ink, with the light logo
B.s.update(logo='logo-chiaro', text=AVORIO, sub=CARTA, cta=(OCRA, INK), bg2=lambda B, sid, k0, k1: (f'<div style="position:absolute;inset:0;background:{INK}"></div>', ''))
B.CLOSE('l12', 'Porta solo il computer.')
BED = 0.12
