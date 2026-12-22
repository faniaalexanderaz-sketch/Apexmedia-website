# CALL: a dark video-call window (no real app is imitated). Noisy tiles fill the call one by one, then one quiet tile: the coworking.
import sys, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(P, "..", "bagnarino-kit"))
from bag import *
from times import T

def bg(B, sid, k0, k1):
    p = particles(sid, 'rgba(201,151,59,0.16)', 14, len(sid) + ord(sid[0]))
    return ('<div style="position:absolute;inset:0;background:radial-gradient(90% 60% at 50% 35%, rgba(60,86,112,0.45), rgba(0,0,0,0))"></div>' + p[0], p[1])
st = dict(ground='#0E141B', root='#0E141B', osh=0.45, bg=bg, obj='bounce', kw='pop', kwbg=(OCRA, AVORIO))
B = Bag(T, words(P), st, {0.32: 'call', 1.43: '9', 1.71: 'uno'})
def TILE(i, f, x, y, w, h, t, name, shake=None, col='#24384C', ow=0.66, hook=False):
    """one participant tile: object inside, name chip, mic icon"""
    iw = int(min(w * ow, h * 0.78))
    mic = f'<svg viewBox="0 0 24 24" width="38" height="38" style="position:absolute;right:20px;top:20px"><rect x="9" y="3" width="6" height="11" rx="3" fill="{OCRA if shake else AVORIO}"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" stroke="{OCRA if shake else AVORIO}" stroke-width="2" fill="none"/></svg>'
    h_ = (f'<div id="{i}" style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;border-radius:36px;background:{col};border:5px solid {OCRA if shake else "rgba(250,246,238,0.35)"};overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.5);{"" if hook else "opacity:0"}">'
          f'<div id="{i}-o" style="position:absolute;left:{(w - iw) // 2 - 5}px;top:16px;bottom:58px;width:{iw}px;display:flex;align-items:center"><img src="assets/obj/{f}.png" style="width:100%;max-height:100%;object-fit:contain"></div>'
          f'<div style="position:absolute;left:18px;bottom:16px;padding:9px 16px;border-radius:10px;background:rgba(10,15,20,0.75);font:500 28px/1 {MONO};color:{AVORIO};letter-spacing:0.04em">{name}</div>{mic}</div>')
    j = '' if hook else f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.3 }}, {{ opacity: 1, scale: 1, duration: 0.32, ease: "back.out(1.8)" }}, {num(t)});\n'
    if shake: j += f'    tl.fromTo("#{i}-o", {{ x: -7, rotation: -2.5 }}, {{ x: 7, rotation: 2.5, duration: 0.07, repeat: {shake}, yoyo: true, ease: "none" }}, {num(t)} + 0.2);\n'
    return h_, j
def CLOCKBAR(i, a, b=None, t=None):
    h = f'<div style="position:absolute;left:60px;right:60px;top:190px;height:96px;border-radius:26px;background:#1B2A3A"><i style="position:absolute;left:34px;top:36px;width:24px;height:24px;border-radius:50%;background:{OCRA}"></i><span style="position:absolute;left:80px;top:32px;font:500 34px/1 {MONO};color:{AVORIO};letter-spacing:0.05em">CALL IN CORSO</span><b id="{i}" style="position:absolute;right:34px;top:22px;font:500 52px/1 {MONO};color:{AVORIO}">{a}</b></div>'
    j = ''
    if b: h = h.replace('</div>', f'<b id="{i}2" style="position:absolute;right:34px;top:22px;font:500 52px/1 {MONO};color:{OCRA};opacity:0">{b}</b></div>'); j = f'    tl.set("#{i}", {{ opacity: 0 }}, {t});\n    tl.set("#{i}2", {{ opacity: 1 }}, {t});\n'
    return h, j
B.S('a01', 'start', 'unminuto', [CLOCKBAR('a-c', '09:00'), TILE('a-t', 'laptop', 60, 320, 960, 860, 0, 'TU', hook=True), B.KW('a-k', 'CALL ALLE 9:00?', 0, hook=True)], fx=[('pop', 'start', 0.02, 0.07)])
L4 = lambda k: (60 + (k % 2) * 490, 320 + (k // 2) * 440, 470, 420)
B.S('b02', 'unminuto', 'prossima', [CLOCKBAR('b-c', '09:00', '09:01', 0.3), TILE('b-1', 'laptop', *L4(0), 0.0, 'TU', hook=True), TILE('b-2', 'washer', *L4(1), '«lavatrice» - 0.12', 'LAVATRICE', 44),
    TILE('b-3', 'dog', *L4(2), '«cane» - 0.12', 'CANE', 28), TILE('b-4', 'drill', *L4(3), '«trapano» - 0.1', 'TRAPANO', 18), B.KW('b-k', 'NON SI SENTE NIENTE', '«trapano» + 0.45', c=1)],
    fx=[('pop', 'lavatrice', -0.1, 0.08), ('pop', 'cane', -0.1, 0.08), ('pop', 'trapano', -0.08, 0.08)])
B.S('c03', 'prossima', 'wifi', [B.PHOTO('c-p', 'sala', 60, 320, 960, 860, 0.0, push=(1.0, 1.08), mode='zoom', rot=0), B.LAB('c-l', 'MICROFONO LIBERO', 0, 225, 0.25, c=1, center=True), B.KW('c-k', 'FALLA DA QUI', '«daqui» - 0.15', c=0, size=116)], fx=[('click-soft', 'daqui', -0.1, 0.13)])
B.S('d04', 'wifi', 'mezza', [TILE('d-1', 'router', 60, 320, 960, 420, 0.0, 'WI-FI IN FIBRA', ow=0.5), TILE('d-2', 'desk', 60, 760, 470, 420, '«scrivania» - 0.1', 'SCRIVANIA'), TILE('d-3', 'coffee', 550, 760, 470, 420, '«caffe» - 0.1', 'CAFFÈ'),
    B.KW('d-k', 'TUTTO INCLUSO', '«tutta» - 0.1', c=0)], fx=[('click-soft', 'scrivania', -0.05, 0.12)])
B.S('e05', 'mezza', 'incentro', [B.BIG('e-b', '€10', 420, 520, '«dieci» - 0.2', mode='up', col=OCRA), B.LAB('e-l', 'WI-FI E CAFFÈ COMPRESI', 0, 1060, '«dieci» + 0.1', center=True), B.KW('e-k', 'MEZZA GIORNATA', 0.08, c=1)], fx=[('ding', 'dieci', -0.05, 0.06)])
B.S('f06', 'incentro', 'bagnarino', [B.PHOTO('f-p', 'esterno', 60, 320, 960, 860, 0.0, push=(1.0, 1.08), pos='50% 10%', mode='zoom', rot=0), B.LAB('f-l', 'CORSO LAMARMORA 46', 0, 225, 0.2, c=1, center=True), B.KW('f-k', 'IN CENTRO', 0.15, c=0, size=118)])
B.OUTRO('g07', [B.PHONE('g-ph', 290, 180, 500, 0.0, rot=-3, tap=(161, 641, '«link» - 0.4'))], logo=False)
B.CLOSE('h08', 'La prossima call, falla da qui.')
BED = 0.11
