# MESE: a blueprint. Lines are drawn first, then the office fills in. For people with a VAT number who need a stable place.
import sys, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(P, "..", "bagnarino-kit"))
from bag import *
from times import T

LIN = 'rgba(214,228,240,0.85)'
def bg(B, sid, k0, k1):
    return ('<div style="position:absolute;inset:0;background-image:linear-gradient(rgba(190,212,232,0.10) 2px, transparent 2px), linear-gradient(90deg, rgba(190,212,232,0.10) 2px, transparent 2px), linear-gradient(rgba(190,212,232,0.16) 3px, transparent 3px), linear-gradient(90deg, rgba(190,212,232,0.16) 3px, transparent 3px);background-size:45px 45px, 45px 45px, 225px 225px, 225px 225px"></div>'
            '<div style="position:absolute;left:40px;right:40px;top:150px;bottom:300px;border:3px solid rgba(214,228,240,0.35)"></div>', '')
st = dict(ground='#1D3A5A', root='#1D3A5A', osh=0.4, gsh=0.35, bg=bg, obj='build', kw='rise', kwbg=(AVORIO, OCRA), kwfg=(INK, INK), string='rgba(214,228,240,0.7)')
B = Bag(T, words(P), st, {3.39: 'Ad', 3.64: 'Alessandria', 4.36: "ce", 4.54: "n'è", 4.62: 'uno'})
def ISO(i, t, d=0.7):
    """isometric room: floor and two walls drawn as lines"""
    ps = ['M540 1160 L980 930 L540 700 L100 930 Z', 'M100 930 L100 560 L540 330 L540 700', 'M540 330 L980 560 L980 930', 'M200 750 L200 610 L330 542 L330 682 Z']
    return ('<svg viewBox="0 0 1080 1920" style="position:absolute;inset:0">' + ''.join(f'<path class="{i}" d="{p}" fill="{"rgba(214,228,240,0.07)" if k < 3 else "rgba(214,228,240,0.18)"}" stroke="{LIN}" stroke-width="5" stroke-linejoin="round"/>' for k, p in enumerate(ps)) + '</svg>',
            f'    draw(tl, ".{i}", {num(t)}, {d});\n')
def DIM(i, x0, x1, y, text, t):
    """dimension line with a measure, as on a technical drawing"""
    return (f'<svg viewBox="0 0 1080 1920" style="position:absolute;inset:0"><path class="{i}" d="M{x0} {y - 22} V{y + 22} M{x0} {y} H{x1} M{x1} {y - 22} V{y + 22}" fill="none" stroke="{OCRA}" stroke-width="5"/></svg>'
            f'<div style="position:absolute;left:0;right:0;top:{y - 28}px;text-align:center"><span id="{i}-t" style="display:inline-block;padding:10px 22px;background:#1D3A5A;font:500 36px/1 {MONO};color:{OCRA};letter-spacing:0.05em;opacity:0">{text}</span></div>',
            f'    draw(tl, ".{i}", {num(t)}, 0.4);\n    tl.fromTo("#{i}-t", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.2 }}, {num(t)} + 0.2);\n')
B.S('a01', 'start', 'etuo', [B.OBJ('a-o', 'laptop', 540, 1130, 700, hook=True), DIM('a-d', 180, 900, 1215, 'PARTITA IVA', 0.35), B.KW('a-k', 'HAI LA PARTITA IVA?', 0, top=290, hook=True, c=1)], fx=[('pop', 'start', 0.02, 0.06)])
B.S('b02', 'etuo', 'adal', [B.OBJ('b-o', 'kitchen', 540, 1130, 860, 0.0), DIM('b-d', 130, 950, 330, 'UFFICIO ATTUALE', 0.15), B.KW('b-k', 'IN CUCINA?', '«cucina» - 0.1', c=0, size=116)], fx=[('click-soft', 'cucina', -0.05, 0.12)])
B.S('c03', 'adal', 'duecento', [ISO('c-i', 0.0, 0.8), B.OBJ('c-o', 'desk', 560, 1090, 600, 1.1, rot=(0, 0), dy=0), B.LAB('c-l', 'ALESSANDRIA · IN CENTRO', 0, 225, 0.5, c=1, center=True), B.KW('c-k', 'UFFICIO PRONTO', '«pronto» - 0.15', c=1)], fx=[('click-soft', 'pronto', -0.1, 0.13)])
B.S('d04', 'duecento', 'circa', [B.BIG('d-b', '€<span id="d-n">240</span>', 460, 390, 0.0, mode='up'), ('', '    count(tl, "#d-n", 100, 240, 0.02, 0.7);\n'), DIM('d-d', 130, 950, 1050, 'MESE FLESSIBILE', 0.2), B.KW('d-k', 'AL MESE', '«almese» - 0.1', c=1, size=118)], fx=[('ding', 'duecento', 0.6, 0.055)])
def GRID(t):
    h = j = ''
    for k in range(22):
        x, y = 150 + (k % 5) * 160, 320 + (k // 5) * 126
        h += f'<i id="e-c{k}" style="position:absolute;left:{x}px;top:{y}px;width:140px;height:110px;border-radius:16px;border:4px solid {LIN};background:rgba(201,151,59,0.85);opacity:0"></i>'
        j += f'    tl.fromTo("#e-c{k}", {{ opacity: 0, scale: 0.5 }}, {{ opacity: 1, scale: 1, duration: 0.18 }}, {t + k * 0.022:.2f});\n'
    return h, j
B.S('e05', 'circa', 'vuoi', [GRID(0.0), B.BIG('e-b', '≈ €11', 985, 230, '«undici» - 0.15', mode='up'), B.KW('e-k', 'AL GIORNO', '«undici» + 0.15', c=0, size=118)], fx=[('click-soft', 'undici', -0.05, 0.12)])
B.S('f06', 'vuoi', 'duenovanta', [B.OBJ('f-o', 'deskfix', 540, 1120, 780, 0.0, rot=(-1.5, 1.5)), B.LAB('f-l', 'CASSETTIERA TUA', 90, 330, '«cassettiera» - 0.1', c=1, size=38), DIM('f-d', 150, 930, 1215, 'RISERVATA A TE', 0.4), B.KW('f-k', 'SCRIVANIA FISSA', '«fissa» - 0.1', c=1)], fx=[('click-soft', 'fissa', -0.05, 0.12)])
B.S('g07', 'duenovanta', 'bagnarino', [B.BIG('g-b', '€290', 330, 380, 0.0, mode='up'), B.LAB('g-l', 'AL MESE', 0, 270, 0.15, c=0, center=True, size=40), B.OBJ('g-o', 'bills', 540, 1200, 480, '«fattura» - 0.05'), B.KW('g-k', 'CON FATTURA', '«fattura» + 0.2', c=1, size=112)], fx=[('click-soft', 'fattura', 0.2, 0.12)])
B.OUTRO('h08', [B.PHOTO('h-p', 'stampa', 90, 370, 900, 720, 0.0, push=(1.0, 1.1), rot=0, mode='up', pos='50% 50%'), B.TAG('h-t', '€240', 'AL MESE', 580, 930, 0.6, rot=-5)])
B.CLOSE('i09', 'Il tuo ufficio, da €240 al mese.')
BED = 0.12
