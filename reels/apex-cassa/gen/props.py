# props.py: extra CSS-3D props for the PERCHÉ and POST-IT reels (built on three.py).
from three import *

BLUE = '#3a86ff'; PINK = '#ff8fab'; GREY = '#6b6178'

def copier():
    """an office photocopier: light grey body, dark lid, a display that says COPIA and a green button"""
    w, h, d = 560, 360, 440
    front = (f'<div style="position:absolute;inset:0;background:linear-gradient(180deg,#eef0f3,#c9ced6)"></div>'
             f'<div style="position:absolute;left:40px;top:40px;width:230px;height:90px;border-radius:14px;background:#1b2330;box-shadow:inset 0 0 0 4px #0e141c;font:900 44px/90px {UB};color:{GRN};text-align:center">COPIA</div>'
             f'<i style="position:absolute;left:300px;top:52px;width:66px;height:66px;border-radius:50%;background:{GRN};box-shadow:0 0 24px {GRN}"></i>'
             f'<i style="position:absolute;left:390px;top:58px;width:120px;height:54px;border-radius:12px;background:#9aa3b0"></i>'
             f'<i style="position:absolute;left:40px;right:40px;top:180px;height:16px;border-radius:8px;background:#9aa3b0"></i>'
             f'<i style="position:absolute;left:40px;right:40px;top:236px;height:90px;border-radius:12px;background:#d7dbe2;box-shadow:inset 0 0 0 4px #aab1bc"></i>')
    body = box(w, h, d, front=front, col='#e3e6eb', side='#aab1bc', top='#5a6270', bottom='#3a404a')
    lid = f'<div class="g3" style="transform:translate3d(0px,{-h / 2 - 14}px,0px)">' + box(w - 20, 24, d - 20, col='#3a404a', side='#2a2f38', top='linear-gradient(180deg,#4a5260,#2f3540)') + '</div>'
    return body + lid

def bubble(text, w=620, h=240, bg='#fff', col=INK, size=52, tail='l'):
    """a chat / speech bubble with a tail at the bottom"""
    tx = 70 if tail == 'l' else w - 150
    tl_ = f'<i style="position:absolute;left:{tx}px;top:{h - 4}px;width:0;height:0;border-left:40px solid transparent;border-right:40px solid transparent;border-top:58px solid {bg}"></i>'
    return flat(w, h + 60, f'<div style="position:absolute;left:0;top:0;width:{w}px;height:{h}px;border-radius:56px;background:{bg}"></div>{tl_}'
                f'<div style="position:absolute;left:46px;right:46px;top:0;height:{h}px;display:flex;align-items:center;font:900 {size}px/1.14 {UB};color:{col};letter-spacing:-0.02em"><span>{text}</span></div>')

CHECK = f'<svg viewBox="0 0 64 64" width="64" height="64"><circle cx="32" cy="32" r="30" fill="#fff"/><path d="M18 33 L28 43 L47 22" fill="none" stroke="{GRN}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>'

def crowd(p, n=10, cols=5, w=170, dx=200, dy=270, y0=-135):
    """a grid of people; each has a grey and a green version (id p{k}-on, opacity 0) and a check badge (id p{k}-ck)"""
    out = ''
    for k in range(n):
        x = (k % cols - (cols - 1) / 2) * dx; y = y0 + (k // cols) * dy
        out += obj(f'{p}{k}', x, y, 0, person(GREY, w)
                   + f'<div class="g3" style="transform:translate3d(0px,0px,3px)"><div class="g3" id="{p}{k}-on" style="opacity:0">{person(GRN, w)}</div></div>'
                   + f'<div class="g3" style="transform:translate3d({w * 0.3:.0f}px,{-w * 0.5:.0f}px,6px)"><div class="g3" id="{p}{k}-ck" style="opacity:0">{flat(64, 64, CHECK)}</div></div>')
    return out

def crowd_js(p, idx, t, st=0.07):
    return ''.join(f'    tl.to("#{p}{k}-on", {{ opacity: 1, duration: 0.12 }}, {t} + {j * st:.2f});\n'
                   f'    tl.fromTo("#{p}{k}-ck", {{ opacity: 0, scale: 0.2 }}, {{ opacity: 1, scale: 1, duration: 0.22, ease: "back.out(3)" }}, {t} + {j * st:.2f});\n' for j, k in enumerate(idx))

def sheet(w=300, h=420, lines=6, col='#fff', ink='#c9c9d2'):
    """a sheet of paper with grey text lines"""
    ls = ''.join(f'<i style="position:absolute;left:34px;width:{[220, 190, 230, 160, 210, 180, 226, 150][k % 8] * w / 300:.0f}px;top:{60 + k * 52}px;height:14px;border-radius:7px;background:{ink}"></i>' for k in range(lines))
    return flat(w, h, ls, f'background:{col};border-radius:6px;box-shadow:0 10px 30px rgba(0,0,0,0.25)')

def stack(n, w=300, h=420, gap=6):
    """a vertical pile of sheets lying flat, seen as edges (n sheets, bottom at the group origin)"""
    return ''.join(face(w, h, f'translate3d({-w / 2}px,{-k * gap - h / 2}px,0px) rotateX(90deg)', 'background:#fff;box-shadow:inset 0 0 0 2px #ddd;backface-visibility:visible') for k in range(n))

BRAIN_SVG = ('<svg viewBox="0 0 200 160" width="{w}" height="{h}"><path d="M100 18 C80 2 48 6 40 28 C18 30 8 52 18 70 C4 86 12 116 36 120 C44 144 76 150 92 136 L100 130 L108 136 C124 150 156 144 164 120 '
             'C188 116 196 86 182 70 C192 52 182 30 160 28 C152 6 120 2 100 18 Z" fill="{c}"/>{lines}</svg>')
BRAIN_LINES = ('<path d="M100 22 L100 128 M60 40 C70 52 62 64 72 74 M48 90 C62 86 70 98 84 94 M140 40 C130 52 138 64 128 74 M152 90 C138 86 130 98 116 94 M70 116 C80 108 90 118 96 110 '
               'M130 116 C120 108 110 118 104 110" fill="none" stroke="#c2456a" stroke-width="6" stroke-linecap="round"/>')
def brain(w=440):
    h = int(w * 0.8)
    return layers(lambda k: BRAIN_SVG.format(w=w, h=h, c='#ff9ab5' if k == 0 else '#b8456a', lines=BRAIN_LINES if k == 0 else ''), n=12, step=5)

def warn(w=460):
    h = int(w * 0.88)
    tri = lambda k: (f'<svg viewBox="0 0 100 88" width="{w}" height="{h}"><path d="M50 4 L96 84 L4 84 Z" fill="{YEL if k == 0 else "#9a7d00"}" stroke="{YEL if k == 0 else "#9a7d00"}" stroke-width="6" stroke-linejoin="round"/>'
                     + ('<rect x="45" y="30" width="10" height="30" rx="5" fill="#1b1420"/><circle cx="50" cy="70" r="6" fill="#1b1420"/>' if k == 0 else '') + '</svg>')
    return layers(tri, n=12, step=5)

def poster(inner, w=560, h=700, bg='#fff', border=None):
    bd = f'box-shadow:inset 0 0 0 12px {border};' if border else ''
    return flat(w, h, inner, f'background:{bg};border-radius:24px;{bd}')

CAKE_SVG = ('<svg viewBox="0 0 200 200" width="{w}" height="{w}"><rect x="30" y="100" width="140" height="80" rx="14" fill="{a}"/><rect x="30" y="100" width="140" height="22" rx="10" fill="{b}"/>'
            '{candles}</svg>')
def cake(w=380):
    c = ''.join(f'<rect x="{50 + k * 25}" y="60" width="10" height="40" rx="4" fill="#5ec8ff"/><ellipse cx="{55 + k * 25}" cy="50" rx="7" ry="11" fill="#ffd60a"/>' for k in range(5))
    return layers(lambda k: CAKE_SVG.format(w=w, a='#ff8fab' if k == 0 else '#b04a66', b='#fff' if k == 0 else '#c9a0ae', candles=c if k == 0 else ''), n=10, step=5)

def slots_cal(month, n_full, col=RED, w=440, h=480, total=16):
    grid = ''.join(f'<i class="slot" style="position:absolute;left:{40 + (k % 4) * 92}px;top:{150 + (k // 4) * 74}px;width:76px;height:58px;border-radius:10px;background:{col if k < n_full else "#e9e2d6"}"></i>' for k in range(total))
    front = (f'<div style="position:absolute;inset:0;border-radius:30px;background:#fbf7f0"></div>'
             f'<div style="position:absolute;left:0;right:0;top:0;height:120px;border-radius:30px 30px 0 0;background:{col};text-align:center;font:900 70px/124px {UB};color:#fff;letter-spacing:0.06em">{month}</div>'
             + ''.join(f'<i style="position:absolute;left:{80 + k * 90}px;top:-22px;width:22px;height:56px;border-radius:11px;background:#3b3340"></i>' for k in range(4)) + grid)
    return box(w, h, 24, front=front, col='transparent', side='#d8cfc2', top='#e8e0d4', r=30)

def idcard(name, role, extra='', w=760, h=420, col=BLUE):
    av = f'<svg viewBox="0 0 100 120" width="190" height="228"><circle cx="50" cy="40" r="28" fill="#fff"/><path d="M8 120 C8 78 92 78 92 120 Z" fill="#fff"/></svg>'
    front = (f'<div style="position:absolute;inset:0;border-radius:34px;background:#fbf7f0"></div>'
             f'<div style="position:absolute;left:0;top:0;bottom:0;width:250px;border-radius:34px 0 0 34px;background:{col};display:flex;align-items:flex-end;justify-content:center;overflow:hidden">{av}</div>'
             f'<div style="position:absolute;left:290px;top:84px;font:900 64px/1.05 {UB};color:#1b1420;letter-spacing:-0.03em">{name}</div>'
             f'<div style="position:absolute;left:292px;top:250px;font:italic 400 60px/1 {SER};color:#4a4054">{role}</div>'
             f'<div style="position:absolute;left:292px;top:330px;font:500 30px/1 {UB};letter-spacing:0.14em;color:#8a8094">{extra}</div>')
    return box(w, h, 14, front=front, col='transparent', side='#d8cfc2', r=34)

def clipboard(w=480, h=640, title='ESPERIMENTO'):
    rows = ''.join(f'<i style="position:absolute;left:70px;top:{200 + k * 92}px;width:44px;height:44px;border-radius:10px;box-shadow:inset 0 0 0 5px #1b1420"></i>'
                   f'<i style="position:absolute;left:140px;top:{214 + k * 92}px;width:{[230, 190, 250, 170][k]}px;height:16px;border-radius:8px;background:#c9c9d2"></i>' for k in range(4))
    front = (f'<div style="position:absolute;inset:0;border-radius:30px;background:#b07a45"></div>'
             f'<div style="position:absolute;left:30px;right:30px;top:60px;bottom:30px;border-radius:10px;background:#fbf8f2"></div>'
             f'<div style="position:absolute;left:150px;top:18px;width:180px;height:70px;border-radius:16px;background:#8a8f99;box-shadow:inset 0 0 0 6px #6b707a"></div>'
             f'<div style="position:absolute;left:0;right:0;top:120px;text-align:center;font:900 40px/1 {UB};letter-spacing:0.06em;color:#1b1420">{title}</div>' + rows)
    return box(w, h, 16, front=front, col='transparent', side='#8a5a2e', r=30)

def magnifier(w=300):
    return flat(w, w, f'<svg viewBox="0 0 100 100" width="{w}" height="{w}"><circle cx="40" cy="40" r="28" fill="rgba(180,220,255,0.35)" stroke="#fff" stroke-width="8"/><path d="M61 61 L90 90" stroke="#fff" stroke-width="12" stroke-linecap="round"/></svg>')

def xmark(w=760, col=RED, th=70):
    return (flat(w, th, '', f'background:{col};border-radius:{th // 2}px'), flat(w, th, '', f'background:{col};border-radius:{th // 2}px'))

# ---------------------------------------------------------------- 3D hero images (glossy clay renders, transparent PNG in assets/img)
from PIL import Image as _Im
import os as _os
_HERE = _os.path.dirname(_os.path.abspath(__file__))
def IMG(name, w=520, depth=6, step=4, glow=None):
    """a cut-out 3D render as a billboard with fake thickness (darker copies stacked backwards) and a soft drop shadow"""
    iw, ih = _Im.open(_os.path.join(_HERE, '..', 'assets', 'img', name + '.png')).size
    h = round(w * ih / iw)
    g = f'drop-shadow(0 0 40px {glow}) ' if glow else ''
    def lay(k):
        f = f'filter:{g}drop-shadow(0 30px 40px rgba(0,0,0,0.55))' if k == 0 else 'filter:brightness(0.28)'
        return f'<img src="assets/img/{name}.png" style="display:block;width:{w}px;height:{h}px;{f}">'
    return layers(lay, n=depth, step=step)
