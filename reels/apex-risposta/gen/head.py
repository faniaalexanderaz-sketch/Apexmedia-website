# head.py: theme and title helpers shared by the 3D motion-graphics reels (same look as apex-regalo-mg)
import sys
sys.path.insert(0, '.'); sys.path.insert(0, '../../apex-kit')
from kit import Reel
from ui import keyboard, keys_js, commentbar, commentbar_js, dmcard, KBCSS
from times import T
from props import *

THEME = '''
    @font-face { font-family: "Unbounded"; src: url("assets/fonts/unbounded-latin-900-normal.woff2") format("woff2"); font-weight: 900; }
    @font-face { font-family: "Unbounded"; src: url("assets/fonts/unbounded-latin-500-normal.woff2") format("woff2"); font-weight: 500; }
    @font-face { font-family: "Instrument Serif"; src: url("assets/fonts/instrument-serif-latin-400-italic.woff2") format("woff2"); font-weight: 400; font-style: italic; }
    .vig { position: absolute; inset: 0; pointer-events: none; background:
      linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 72%, rgba(0,0,0,0.7) 100%); }
    .sm { position: absolute; left: 40px; right: 40px; text-align: center; font: italic 400 84px/1.0 "Instrument Serif"; color: #fff; text-shadow: 0 4px 24px rgba(0,0,0,0.7); }
    .bg { position: absolute; left: 30px; right: 30px; text-align: center; font: 900 118px/1.02 "Unbounded"; letter-spacing: -0.02em; text-transform: uppercase; color: #fff; text-shadow: 0 8px 40px rgba(0,0,0,0.55); }
    .bg b { display: inline-block; padding: 6px 30px 14px; border-radius: 22px; font-weight: 900; }
    .chip { position: absolute; padding: 16px 30px; border-radius: 16px; background: #ffd60a; color: #111; font: 900 42px/1 "Unbounded"; letter-spacing: 0.02em; white-space: nowrap; box-shadow: 0 10px 30px rgba(0,0,0,0.35); }
    .glass { position: absolute; border-radius: 44px; background: rgba(255,255,255,0.94); box-shadow: 0 40px 120px -20px rgba(0,0,0,0.6); color: #111; }
''' + CSS3
R = Reel(T, THEME, grounds={'w3': (' dark w3', '#000'), 'w3g': (' dark w3g', '#000'), 'w3r': (' dark w3r', '#000')},
         cycle=['N', 'W', 'N', 'Z', 'N', 'R', 'N', 'B', 'N', 'K'])

def L(t): return t if isinstance(t, str) else '%.2f' % t

# ---------------------------------------------------------------- titles (the v3 style the owner liked)
def SM(i, text, top, t=0.0):
    return (f'<div class="sm wsplit" id="{i}" style="top:{top}px">{text}</div>', f'    wordsIn(tl, "#{i}", {L(t)}, 0.06);\n')

def BIG(i, text, top, t=0.0, box=None, col='#fff', size=118, rot=0):
    inner = f'<b style="background:{box};color:{col};transform:rotate({rot}deg)">{text}</b>' if box else f'<span style="color:{col}">{text}</span>'
    return (f'<div class="bg" id="{i}" style="top:{top}px;font-size:{size}px;opacity:0">{inner}</div>',
            f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 1.7, rotation: -4 }}, {{ opacity: 1, scale: 1, rotation: 0, duration: 0.2, ease: "power4.in" }}, {L(t)});\n'
            f'    shake(tl, "#{i}", {L(t)} + 0.2, 10);\n')

def CHIP(i, text, x, y, t=0.0, bg=YEL, col=INK, rot=-4, size=42):
    return (f'<div class="chip" id="{i}" style="left:{x}px;top:{y}px;background:{bg};color:{col};transform:rotate({rot}deg);font-size:{size}px;opacity:0">{text}</div>',
            f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.3 }}, {{ opacity: 1, scale: 1, duration: 0.26, ease: "back.out(2.6)" }}, {L(t)});\n')

def VIG(): return '<div class="vig"></div>', ''

# ---------------------------------------------------------------- world + camera
def C(x=0, y=0, z=0, d=0, ry=0, rx=0, rz=0): return dict(x=x, y=y, z=z, d=d, ry=ry, rx=rx, rz=rz)
def WORLD(sid, inner, K, fl=True, pts=60, pcol='rgba(255,255,255,0.3)', seed=3):
    objs = inner + (floor() if fl else '') + (particles(pts, seed=seed, col=pcol) if pts else '')
    kj = '[' + ', '.join('[%s, {%s}%s]' % (L(k[0]), ', '.join(f'{a}: {b}' for a, b in k[1].items()), (', "%s"' % k[2]) if len(k) > 2 else '') for k in K) + ']'
    return (f'<div class="view" data-layout-allow-overlap><div class="world" id="{sid}-w">{objs}</div></div>', f'    camPath(tl, "#{sid}-w", {kj});\n')

def J(s): return ('', s)  # extra JS only

def S(sid, k0, k1, parts, fx=(), ground='w3', tin=None, tout=None, css=''):
    html = '\n'.join(p[0] for p in parts); js = ''.join(p[1] for p in parts)
    R.add(sid, k0, k1, html, js, css=css, fx=list(fx), ground=ground, cam=False, tin=tin, tout=tout)


# ---------------------------------------------------------------- KIN: stacked kinetic lines that slam in one after another (the "super scritte")
# lines = [(text, colour, pill_or_None, size)], each line is its own block div so the order never changes
def KIN(i, lines, top, t=0.0, step=0.11, gap=8):
    html = [f'<div id="{i}" style="position:absolute;left:30px;right:30px;top:{top}px;display:flex;flex-direction:column;align-items:center;gap:{gap}px">']
    js = ''
    for k, ln in enumerate(lines):
        txt, col, pill, size = (list(ln) + [None, None, None])[:4]
        col = col or '#fff'; size = size or 96
        st = f'background:{pill};padding:4px 26px 12px;border-radius:18px;' if pill else ''
        html.append(f'<div id="{i}-{k}" style="{st}font:900 {size}px/1.02 Unbounded;letter-spacing:-0.02em;text-transform:uppercase;color:{col};text-align:center;text-shadow:{"none" if pill else "0 6px 30px rgba(0,0,0,0.8)"};opacity:0">{txt}</div>')
        js += (f'    tl.fromTo("#{i}-{k}", {{ opacity: 0, y: 70, scale: 1.35, filter: "blur(14px)" }}, {{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.16, ease: "power4.out" }}, {L(t)} + {k * step:.2f});\n'
               + (f'    shake(tl, "#{i}-{k}", {L(t)} + {k * step + 0.16:.2f}, 8);\n' if pill else ''))
    html.append('</div>')
    return (''.join(html), js)
