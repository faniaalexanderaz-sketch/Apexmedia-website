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

# --- info pieces: week row, numbered badge, chat bubble, map pin, Google stars ---
def week(p, top, color=PAPER, on='#EAD9A0'):
    """seven day tiles L M M G V S D; each is #{p}-d{k}"""
    days = 'LMMGVSD'; w = 118; gap = 18; x0 = (1080 - 7 * w - 6 * gap) // 2
    return ''.join(f'<div id="{p}-d{k}" style="position:absolute;left:{x0 + k * (w + gap)}px;top:{top}px;width:{w}px;height:{w}px;border-radius:26px;'
                   f'background:{on};color:{INK};font:800 64px/{w}px Jost;text-align:center" data-layout-allow-overlap>{d}</div>' for k, d in enumerate(days))

def badge(i, n, left=440, top=230, d=200, bg=CUORE):
    return (f'<div id="{i}" style="position:absolute;left:{left}px;top:{top}px;width:{d}px;height:{d}px;border-radius:50%;background:{bg};color:{PAPER};'
            f'font:600 {round(d*0.62)}px/{d}px Fraunces;text-align:center;box-shadow:0 20px 50px -14px rgba(0,0,0,0.6)" data-layout-allow-overlap>{n}</div>')

def bubble(i, text, top, me=True):
    bg, col, side = ('#DCF8C6', INK, 'right:90px;border-radius:44px 44px 8px 44px') if me else (PAPER, INK, 'left:90px;border-radius:44px 44px 44px 8px')
    return f'<div id="{i}" style="position:absolute;{side};top:{top}px;max-width:820px;padding:30px 44px;background:{bg};color:{col};font:500 56px/1.2 Jost;box-shadow:0 20px 50px -18px rgba(0,0,0,0.6)" data-layout-allow-overlap>{text}</div>'

def pin(i, left=390, top=560, s=300, color=CUORE):
    return (f'<svg id="{i}" viewBox="0 0 100 130" width="{s}" height="{s*1.3:.0f}" style="position:absolute;left:{left}px;top:{top}px" data-layout-allow-overlap>'
            f'<path d="M50 126 C50 126 8 74 8 46 A42 42 0 0 1 92 46 C92 74 50 126 50 126 Z" fill="{color}" stroke="{PAPER}" stroke-width="4"/><circle cx="50" cy="46" r="17" fill="{PAPER}"/></svg>')

def stars(p, top, s=150, color='#F4C542'):
    gap = 20; x0 = (1080 - 5 * s - 4 * gap) // 2
    return ''.join(f'<svg id="{p}-s{k}" class="{p}-st" viewBox="0 0 24 24" width="{s}" height="{s}" style="position:absolute;left:{x0 + k * (s + gap)}px;top:{top}px" data-layout-allow-overlap>'
                   f'<path d="M12 1.5 L15 8.6 L22.6 9.2 L16.8 14.2 L18.6 21.6 L12 17.6 L5.4 21.6 L7.2 14.2 L1.4 9.2 L9 8.6 Z" fill="{color}"/></svg>' for k in range(5))

def neck(p, top=520, color=PAPER, accent='#EAD9A0'):
    """side profile: torso fixed, neck + head in #{p}-g pivoting at the base of the neck (facing right); the angle arc is #{p}-arc"""
    return (f'<svg id="{p}" viewBox="0 0 600 700" width="760" height="887" style="position:absolute;left:160px;top:{top}px" data-layout-allow-overlap>'
            f'<path d="M150 700 C150 560 190 470 300 455 C410 470 450 560 450 700 Z" fill="{color}" opacity="0.9"/>'
            f'<line x1="300" y1="455" x2="300" y2="170" stroke="{accent}" stroke-width="5" stroke-dasharray="14 12" opacity="0.7"/>'
            f'<path id="{p}-arc" d="M300 230 A225 225 0 0 1 495 342" fill="none" stroke="{accent}" stroke-width="10" stroke-linecap="round"/>'
            f'<g id="{p}-g" style="transform-origin:300px 455px;transform-box:view-box">'
            f'<rect x="268" y="330" width="64" height="140" rx="30" fill="{color}"/>'
            f'<circle cx="300" cy="245" r="105" fill="{color}"/>'
            f'<path d="M398 230 L432 262 L398 272 Z" fill="{color}"/>'
            f'<circle cx="352" cy="225" r="10" fill="#142019"/></g></svg>')

def sole(p, left=290, top=560, w=500, color=PAPER, dot=CUORE):
    """a stylised right foot sole seen from below; reflex dots are .{p}-dot, zone lines are .{p}-zn"""
    h = round(w * 1.9)
    toes = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r * 1.2:.0f}" fill="{color}"/>' for x, y, r in ((95, 70, 44), (165, 48, 30), (215, 56, 26), (258, 74, 22), (293, 100, 19)))
    dots = ''.join(f'<circle class="{p}-dot" cx="{x}" cy="{y}" r="13" fill="{dot}"/>' for x, y in ((95, 70), (165, 50), (120, 200), (200, 215), (150, 300), (230, 330), (130, 420), (210, 450), (165, 560), (150, 640)))
    zones = ''.join(f'<line class="{p}-zn" x1="{40 + k * 28}" y1="0" x2="{40 + k * 28}" y2="720" stroke="#EAD9A0" stroke-width="4" stroke-dasharray="10 10"/>' for k in range(10))
    return (f'<svg id="{p}" viewBox="0 0 340 720" width="{w}" height="{h}" style="position:absolute;left:{left}px;top:{top}px" data-layout-allow-overlap>'
            f'{toes}<path d="M60 130 C40 230 50 330 80 430 C100 520 90 600 110 660 C130 715 210 720 230 670 C250 610 250 540 270 460 C300 340 320 230 310 150 C300 115 240 105 170 112 C120 116 75 112 60 130 Z" fill="{color}"/>'
            f'{zones}{dots}</svg>')

def pie(p, left=340, top=560, d=400, base='rgba(244,242,236,0.18)', fill=CUORE):
    """a disc with one quarter wedge #{p}-q (scale it in)"""
    r = d / 2
    return (f'<svg id="{p}" viewBox="0 0 {d} {d}" width="{d}" height="{d}" style="position:absolute;left:{left}px;top:{top}px" data-layout-allow-overlap>'
            f'<circle cx="{r}" cy="{r}" r="{r - 4}" fill="{base}" stroke="#F4F2EC" stroke-width="6"/>'
            f'<path id="{p}-q" d="M{r} {r} L{r} 4 A{r - 4} {r - 4} 0 0 1 {d - 4} {r} Z" fill="{fill}"/></svg>')
