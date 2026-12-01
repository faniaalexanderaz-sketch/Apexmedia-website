# Christmas pieces for the Essenza d'Oriente reels: snow + light garland overlay, a gift voucher card, the advent calendar grid,
# treatment cards. Palette and fonts come from kit.py (Fraunces, Jost, bosco / salvia / oro / cuore / paper).
import math
from kit import INK, BOSCO, SALVIA, ORO, CUORE, PAPER, MUT

def snow(R):
    N = 40
    flakes = ''.join(f'<i class="fl" style="left:{(k * 197.3) % 1080:.0f}px;width:{6 + (k * 7) % 13}px;height:{6 + (k * 7) % 13}px;opacity:{0.45 + ((k * 3) % 5) / 10:.1f};background:{"#fff" if k % 3 else "#EAD9A0"}"></i>' for k in range(N))
    wire = ' '.join(f'{"M" if x == 0 else "L"}{x} {70 + 46 * math.sin(math.pi * (x % 540) / 540):.1f}' for x in range(0, 1081, 30))
    BCOL = ['#F3D27A', '#F4F2EC', '#E0584A', '#D6E6C0']
    bulbs = ''.join(f'<i class="bu" style="left:{x - 11}px;top:{70 + 46 * math.sin(math.pi * (x % 540) / 540) + 2:.0f}px;background:{BCOL[k % 4]};box-shadow:0 0 22px 7px {BCOL[k % 4]}88"></i>' for k, x in enumerate(range(45, 1080, 90)))
    R.overlay(f'''    <svg viewBox="0 0 1080 200" width="1080" height="200" style="position:absolute;left:0;top:0"><path d="{wire}" fill="none" stroke="#0E1712" stroke-width="5" stroke-linecap="round"/></svg>
    {bulbs}
    {flakes}''', '''    const fl = Array.from(document.querySelectorAll(".fl")), bu = Array.from(document.querySelectorAll(".bu"));
    const o = { p: 0 };
    const upd = () => {
      fl.forEach((el, k) => { const cyc = 3 + (k % 4), ph = (k * 0.618) % 1, q = (o.p * cyc + ph) % 1; const sway = Math.sin(2 * Math.PI * (o.p * (2 + (k % 3)) + ph)) * (18 + (k % 5) * 8); el.style.transform = "translate(" + sway.toFixed(1) + "px," + (q * 2060 - 70).toFixed(1) + "px)"; });
      bu.forEach((el, k) => { const b = 0.62 + 0.38 * Math.sin(2 * Math.PI * (o.p * (7 + (k % 5)) + k * 0.27)); el.style.opacity = b.toFixed(2); el.style.transform = "scale(" + (0.86 + 0.2 * b).toFixed(3) + ")"; });
    };
    tl.to(o, { p: 1, duration: DUR, ease: "none", onUpdate: upd }, 0); upd();''', '''
    .fl { position: absolute; top: 0; border-radius: 50%; filter: blur(0.6px); }
    .bu { position: absolute; width: 22px; height: 30px; border-radius: 50% 50% 50% 50% / 42% 42% 58% 58%; }''')

def voucher(i, left, top, w=860, sub='Un momento tutto per te'):
    """a gift voucher in the centre's colours, with a gold ribbon and bow"""
    h = round(w * 0.6)
    return (f'<div id="{i}" data-layout-allow-overlap style="position:absolute;left:{left}px;top:{top}px;width:{w}px;height:{h}px;border-radius:34px;background:linear-gradient(135deg,{BOSCO},#1d3a27);box-shadow:0 40px 90px -30px rgba(0,0,0,0.7);overflow:hidden">'
            f'<div style="position:absolute;left:{w * 0.64:.0f}px;top:0;bottom:0;width:46px;background:linear-gradient(90deg,#9c7e2e,{ORO},#e7cf86,{ORO})"></div>'
            f'<div style="position:absolute;left:0;right:0;top:{h * 0.62:.0f}px;height:40px;background:linear-gradient(180deg,#9c7e2e,{ORO},#e7cf86,{ORO})"></div>'
            f'<svg viewBox="0 0 200 120" width="220" height="132" style="position:absolute;left:{w * 0.64 - 87:.0f}px;top:{h * 0.62 - 50:.0f}px"><path d="M100 60 C60 0 10 20 30 60 C10 100 60 120 100 60 Z M100 60 C140 0 190 20 170 60 C190 100 140 120 100 60 Z" fill="{ORO}" stroke="#7d6420" stroke-width="4"/><circle cx="100" cy="60" r="16" fill="#e7cf86" stroke="#7d6420" stroke-width="4"/></svg>'
            f'<div style="position:absolute;left:56px;top:56px;font:600 30px/1 Jost;letter-spacing:0.22em;color:{SALVIA}">BUONO REGALO</div>'
            f'<div style="position:absolute;left:56px;top:110px;font:500 82px/1.02 Fraunces;letter-spacing:-0.02em;color:{PAPER}">Essenza<br>d’Oriente</div>'
            f'<div style="position:absolute;left:56px;bottom:46px;font:italic 500 40px/1 Fraunces;color:#EAD9A0">{sub}</div></div>')

def calendar(p, left=90, top=640, w=900, cols=4, rows=6, today=None):
    """24 advent doors; each door is #{p}-d{n}; the day number sits on the door"""
    gap = 16; cw = (w - gap * (cols - 1)) / cols; ch = cw * 0.78
    cells = ''
    for k in range(cols * rows):
        n = k + 1; x = (k % cols) * (cw + gap); y = (k // cols) * (ch + gap)
        hot = n == today
        cells += (f'<div class="cd-c" style="left:{x:.0f}px;top:{y:.0f}px;width:{cw:.0f}px;height:{ch:.0f}px">'
                  f'<div class="cd-in">{"✦" if not hot else "?"}</div>'
                  f'<div class="cd-d" id="{p}-d{n}" style="background:{CUORE if hot else (BOSCO if k % 3 == 0 else ("#24452f" if k % 3 == 1 else "#2f5a3e"))}">{n}</div></div>')
    return (f'<div id="{p}-cal" data-layout-allow-overlap style="position:absolute;left:{left}px;top:{top}px;width:{w}px;height:{rows * (ch + gap):.0f}px;perspective:1400px">{cells}</div>')

CAL_CSS = f'''
    .cd-c {{ position: absolute; border-radius: 18px; background: #EAD9A0; overflow: visible; }}
    .cd-in {{ position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font: 500 56px/1 Fraunces; color: {CUORE}; }}
    .cd-d {{ position: absolute; inset: 0; border-radius: 18px; border: 3px solid {ORO}; display: flex; align-items: center; justify-content: center;
            font: 500 64px/1 Fraunces; color: {PAPER}; transform-origin: 0% 50%; backface-visibility: hidden; box-shadow: inset 0 0 0 8px rgba(185,154,69,0.25); }}
'''

def tcard(i, left, top, name, meta, w=860):
    return (f'<div id="{i}" class="card" data-layout-allow-overlap style="position:absolute;left:{left}px;top:{top}px;width:{w}px;height:170px;border-radius:40px;background:{PAPER};display:flex;align-items:center;gap:30px;padding:0 44px;box-shadow:0 26px 60px -24px rgba(0,0,0,0.6)">'
            f'<i style="display:block;flex:none;width:90px;height:90px;border-radius:50%;background:{ORO}"></i>'
            f'<div><div style="font:500 60px/1.05 Fraunces;color:{INK}">{name}</div><div style="font:500 34px/1.3 Jost;color:{MUT}">{meta}</div></div></div>')
