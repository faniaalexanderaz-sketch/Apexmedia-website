# fast-cut pieces for the Essenza d'Oriente reels: a cut every ~1.3 s, a sound on every cut, big uppercase keywords,
# the loyalty card (12 stamps, 7th and 12th are the gifts) and a phone showing the card online.
from kit import *

CSSF = f'''
    .tx {{ position: absolute; left: 40px; right: 40px; text-align: center; z-index: 6; }}
    .t-x {{ font: 800 150px/0.94 "Jost"; text-transform: uppercase; letter-spacing: -0.02em; }}
    .sh {{ text-shadow: 0 8px 34px rgba(0,0,0,0.6); }}
    .flash {{ position: absolute; inset: 0; background: #FFF8E6; opacity: 0; z-index: 40; pointer-events: none; }}
    .lc {{ position: absolute; border-radius: 40px; background: {PAPER}; box-shadow: 0 50px 110px -30px rgba(0,0,0,0.75); overflow: hidden; }}
    .lc-h {{ position: absolute; left: 0; right: 0; top: 0; background: {BOSCO}; display: flex; align-items: center; justify-content: space-between; }}
    .lc-c {{ position: absolute; border-radius: 50%; border: 4px dashed {ORO}; display: flex; align-items: center; justify-content: center; font: 600 34px/1 "Jost"; color: {MUT}; }}
    .lc-c.g {{ border: 5px solid {CUORE}; background: #F7E3DF; color: {CUORE}; }}
    .lc-s {{ position: absolute; border-radius: 50%; display: flex; align-items: center; justify-content: center; font: 400 64px/1 "EO Han"; color: {PAPER};
             background: {CUORE}; box-shadow: inset 0 0 0 7px rgba(255,255,255,0.28); transform: rotate(-12deg); }}
    .lc-s.g {{ background: {ORO}; color: {INK}; }}
    .ph {{ position: absolute; border-radius: 80px; background: #0C140F; box-shadow: 0 50px 120px -30px rgba(0,0,0,0.8), inset 0 0 0 4px #2b3a30; }}
    .ph-s {{ position: absolute; left: 22px; right: 22px; top: 22px; bottom: 22px; border-radius: 60px; background: {PAPER}; overflow: hidden; }}
'''

GIFT = ('<svg viewBox="0 0 48 48" width="{s}" height="{s}"><rect x="7" y="20" width="34" height="23" rx="3" fill="{c}"/><rect x="4" y="13" width="40" height="9" rx="3" fill="{c}"/>'
        '<rect x="21" y="13" width="6" height="30" fill="{b}"/><path d="M24 13 C16 2 7 8 14 13 Z M24 13 C32 2 41 8 34 13 Z" fill="none" stroke="{c}" stroke-width="3.5"/></svg>')

def gift(s, c=CUORE, b=PAPER):
    return GIFT.format(s=s, c=c, b=b)

def fit(text, size, w=1000):
    """shrink an uppercase line so it fits the frame width"""
    n = len(re.sub(r'<[^>]+>', '', text))
    return min(size, int(w / (0.72 * max(n, 1))))

def tx(i, html, top, size=150, color=PAPER, cls='t-x sh', style=''):
    if 't-x' in cls: size = fit(html, size)
    return f'<div id="{i}" class="tx {cls}" style="top:{top}px;font-size:{size}px;color:{color};{style}" data-layout-allow-overlap>{html}</div>'

def lcard(p, left, top, w=940, pre=0):
    """loyalty card; cell n is #{p}-c{n}, its stamp #{p}-s{n} (visible from the start when n <= pre)"""
    h = round(w * 0.66); hh = round(h * 0.2)
    d = round(w * 0.118); gx = (w - 6 * d) / 7; y0 = hh + (h - hh - 2 * d) / 3
    cells = ''
    for k in range(12):
        n = k + 1; x = gx + (k % 6) * (d + gx); y = y0 + (k // 6) * (d + (h - hh - 2 * d) / 3)
        g = n in (7, 12)
        inner = gift(round(d * 0.5)) if n == 7 else (f'<span style="font:700 {round(d*0.3)}px/1 Jost">2×</span>' + gift(round(d * 0.36)) if n == 12 else str(n))
        st = gift(round(d * 0.52), INK, ORO) if g else '心'
        cells += (f'<div class="lc-c{" g" if g else ""}" id="{p}-c{n}" style="left:{x:.0f}px;top:{y:.0f}px;width:{d}px;height:{d}px">{inner}</div>'
                  f'<div class="lc-s{" g" if g else ""}" id="{p}-s{n}" style="left:{x - 4:.0f}px;top:{y - 4:.0f}px;width:{d + 8}px;height:{d + 8}px;font-size:{round(d*0.55)}px;opacity:{1 if n <= pre else 0}">{st}</div>')
    return (f'<div id="{p}" class="lc" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px">'
            f'<div class="lc-h" style="height:{hh}px;padding:0 {round(w*0.05)}px"><span style="font:500 {round(w*0.058)}px/1 Fraunces;color:{PAPER}">Essenza d’Oriente</span>'
            f'<span style="font:600 {round(w*0.03)}px/1 Jost;letter-spacing:0.2em;color:#EAD9A0">CARD FEDELTÀ</span></div>{cells}</div>')

def phone(i, left, top, inner, w=620, title='La tua card<br><i style="color:#C0392B">fedeltà</i>'):
    h = round(w * 2.05)
    return (f'<div id="{i}" class="ph" data-layout-allow-overlap style="left:{left}px;top:{top}px;width:{w}px;height:{h}px"><div class="ph-s">'
            f'<div style="position:absolute;left:30px;right:30px;top:70px;height:64px;border-radius:32px;background:#E4E1D8;display:flex;align-items:center;gap:14px;padding:0 26px;font:500 28px/1 Jost;color:{MUT}">'
            f'<svg viewBox="0 0 24 24" width="26" height="26"><rect x="5" y="10" width="14" height="11" rx="2" fill="{MUT}"/><path d="M8 10 V7 a4 4 0 0 1 8 0 V10" fill="none" stroke="{MUT}" stroke-width="2.4"/></svg>il nostro sito</div>'
            f'<div style="position:absolute;left:0;right:0;top:180px;text-align:center;font:500 54px/1.05 Fraunces;color:{INK}">{title}</div>'
            f'{inner}</div></div>')

# js snippets
def slam(sel, t, k=2.3):
    return f'    tl.fromTo("{sel}", {{ scale: {k}, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.26, ease: "power4.out" }}, {t});\n'
def up(sel, t):
    return f'    tl.fromTo("{sel}", {{ y: 140, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.3, ease: "back.out(1.8)" }}, {t});\n'
def drop(sel, t):
    return f'    tl.fromTo("{sel}", {{ y: -260, opacity: 0, rotation: -6 }}, {{ y: 0, opacity: 1, rotation: 0, duration: 0.34, ease: "back.out(2.2)" }}, {t});\n'
def stamp(sel, t):
    return f'    tl.fromTo("{sel}", {{ opacity: 0, scale: 2.6, rotation: -40 }}, {{ opacity: 1, scale: 1, rotation: -12, duration: 0.2, ease: "power4.in" }}, {t});\n'
def shake(sel, t):
    return f'    tl.fromTo("{sel}", {{ x: -14 }}, {{ x: 0, duration: 0.3, ease: "elastic.out(1.2,0.3)", immediateRender: false }}, {t});\n'
def zoom(sel, a=1.16, b=1.05):
    return f'    tl.fromTo("{sel}", {{ scale: {a} }}, {{ scale: {b}, duration: DUR, ease: "none" }}, 0);\n'

def S(R, sid, k0, k1, body, js, fx=(), tr='P', ink=False, css='', snd='whoosh-short', cam=True):
    """one fast scene: entrance (P punch + flash, U/D/L/R slide, N none) + a sound on the cut"""
    t = {'P': f'    tl.fromTo("#{sid}-st", {{ scale: 1.25 }}, {{ scale: 1, duration: 0.32, ease: "expo.out" }}, 0);\n    tl.fromTo("#{sid}-fl", {{ opacity: 0.55 }}, {{ opacity: 0, duration: 0.25, ease: "power2.out" }}, 0);\n',
         'N': ''}.get(tr) or f'    enter(tl, "#{sid}-st", "{tr}");\n'
    fxs = ([(snd, k0, -0.04, 0.2)] if snd else []) + list(fx)
    R.add(sid, k0, k1, body + f'\n      <div class="flash" id="{sid}-fl"></div>', t + js, CSSF + css, fxs, ink, cam)
