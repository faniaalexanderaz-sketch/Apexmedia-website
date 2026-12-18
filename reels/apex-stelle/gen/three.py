# three.py: small CSS-3D props for the REGALO motion-graphics reel. Every prop is built from flat faces inside a preserve-3d group.
# obj() places a prop in the world (outer group, static) and gives it an inner group with an id that GSAP can animate.
UB = "'Unbounded'"; SER = "'Instrument Serif'"; SF = "'SF Pro Display'"
RED = '#e63946'; YEL = '#ffd60a'; GRN = '#30d158'; INK = '#111'; GOLD = '#e9c46a'; CREAM = '#f6ecdc'; PLUM = '#2a1640'

CSS3 = '''
    .view { position: absolute; inset: 0; perspective: 1500px; perspective-origin: 50% 52%; overflow: hidden; transform: scale(1.5); transform-origin: 540px 1000px; }
    .world { position: absolute; left: 540px; top: 1000px; width: 0; height: 0; transform-style: preserve-3d; }
    .g3 { position: absolute; left: 0; top: 0; width: 0; height: 0; transform-style: preserve-3d; }
    .fc { position: absolute; left: 0; top: 0; backface-visibility: hidden; overflow: hidden; }
    .ex { position: absolute; left: 0; top: 0; white-space: nowrap; backface-visibility: hidden; }
    .pt { position: absolute; left: 0; top: 0; border-radius: 50%; }
    .st.w3 { background: radial-gradient(120% 80% at 50% 38%, #202024 0%, #0b0b0d 46%, #000 100%); }
    .st.w3g { background: radial-gradient(120% 80% at 50% 38%, #0f2a1c 0%, #050c08 46%, #000 100%); }
    .st.w3r { background: radial-gradient(120% 80% at 50% 38%, #2e0c12 0%, #0c0405 46%, #000 100%); }
'''

def obj(i, x, y, z, inner, ry=0, rx=0, rz=0, s=1.0):
    return (f'<div class="g3" style="transform:translate3d({x}px,{y}px,{z}px) rotateY({ry}deg) rotateX({rx}deg) rotateZ({rz}deg) scale3d({s},{s},{s})">'
            f'<div class="g3" id="{i}">{inner}</div></div>')

def face(w, h, tf, style='', inner=''):
    return f'<div class="fc" style="width:{w}px;height:{h}px;transform:{tf};{style}">{inner}</div>'

def box(w, h, d, front='', back='', col='#ccc', side=None, top=None, bottom=None, fstyle='', bstyle='', r=0):
    """a cuboid centred on the group origin; front faces the camera (+z)"""
    side = side or col; top = top or col; bottom = bottom or side
    rr = f'border-radius:{r}px;' if r else ''
    return (face(w, h, f'translate3d({-w / 2}px,{-h / 2}px,{d / 2}px)', f'background:{col};{rr}{fstyle}', front)
            + face(w, h, f'translate3d({-w / 2}px,{-h / 2}px,{-d / 2}px) rotateY(180deg)', f'background:{col};{rr}{bstyle}', back)
            + face(d, h, f'translate3d({w / 2 - d / 2}px,{-h / 2}px,0px) rotateY(90deg)', f'background:{side}')
            + face(d, h, f'translate3d({-w / 2 - d / 2}px,{-h / 2}px,0px) rotateY(-90deg)', f'background:{side}')
            + face(w, d, f'translate3d({-w / 2}px,{-h / 2 - d / 2}px,0px) rotateX(90deg)', f'background:{top}')
            + face(w, d, f'translate3d({-w / 2}px,{h / 2 - d / 2}px,0px) rotateX(-90deg)', f'background:{bottom}'))

def flat(w, h, inner, style='', z=0):
    """one face facing the camera, centred"""
    return face(w, h, f'translate3d({-w / 2}px,{-h / 2}px,{z}px)', style, inner)

def extrude(text, size, col, side, layers=12, step=5, font=UB, weight=900, extra=''):
    """3D extruded type: copies stacked backwards, the front one in full colour"""
    out = []
    for k in range(layers, 0, -1):
        out.append(f'<div class="ex" style="transform:translate3d(-50%,-50%,{-k * step}px);font:{weight} {size}px/1 {font};color:{side};letter-spacing:-0.03em;{extra}">{text}</div>')
    out.append(f'<div class="ex" style="transform:translate3d(-50%,-50%,0px);font:{weight} {size}px/1 {font};color:{col};letter-spacing:-0.03em;{extra}">{text}</div>')
    return ''.join(out)

def floor(w=5000, d=5000, y=430, col='rgba(255,255,255,0.09)', cell=200):
    st = (f'background-image:linear-gradient({col} 3px, transparent 3px),linear-gradient(90deg,{col} 3px, transparent 3px);background-size:{cell}px {cell}px;'
          '-webkit-mask-image:radial-gradient(closest-side,#000 30%,transparent 100%);mask-image:radial-gradient(closest-side,#000 30%,transparent 100%);backface-visibility:visible')
    return face(w, d, f'translate3d({-w / 2}px,{y - d / 2}px,0px) rotateX(90deg)', st)

def particles(n, spread=(4000, 2600, 4000), centre=(0, -200, -600), seed=7, col='rgba(255,255,255,0.32)'):
    import random
    r = random.Random(seed); out = []
    for k in range(n):
        x = centre[0] + r.uniform(-1, 1) * spread[0] / 2; y = centre[1] + r.uniform(-1, 1) * spread[1] / 2; z = centre[2] + r.uniform(-1, 1) * spread[2] / 2
        s = r.choice([6, 8, 10, 12])
        out.append(f'<i class="pt" style="width:{s}px;height:{s}px;background:{col};transform:translate3d({x:.0f}px,{y:.0f}px,{z:.0f}px)"></i>')
    return ''.join(out)

# ---------------------------------------------------------------- the two salons
CHAIR = ('<svg viewBox="0 0 120 160" width="{w}" height="{h}"><rect x="26" y="8" width="68" height="70" rx="18" fill="{c}"/><rect x="14" y="70" width="92" height="30" rx="12" fill="{c}"/>'
         '<rect x="54" y="100" width="12" height="34" fill="#222"/><rect x="24" y="134" width="72" height="12" rx="6" fill="#222"/></svg>')
def chair(c, w=110, h=146): return CHAIR.format(c=c, w=w, h=h)
def head(c='#2a2a2a', w=90):
    return f'<svg viewBox="0 0 100 120" width="{w}" height="{int(w * 1.2)}"><circle cx="50" cy="38" r="30" fill="{c}"/><path d="M8 120 C8 78 92 78 92 120 Z" fill="{c}"/></svg>'

def facade(name, col, w, h, inside='', sign_id=None, banner=''):
    """the shop front: name plate, striped awning, lit window with chairs, door"""
    sid = f' id="{sign_id}"' if sign_id else ''
    stripes = f'repeating-linear-gradient(90deg,{col} 0 54px,#fff7ea 54px 108px)'
    return (f'<div style="position:absolute;inset:0;background:linear-gradient(180deg,{CREAM},#e8d9c0)"></div>'
            f'<div{sid} style="position:absolute;left:40px;right:40px;top:34px;height:128px;border-radius:20px;background:#17121d;box-shadow:inset 0 0 0 5px {col};'
            f'text-align:center;font:900 82px/128px {UB};color:#fff;letter-spacing:0.02em">{name}</div>'
            f'<div style="position:absolute;left:0;right:0;top:186px;height:96px;background:{stripes};border-radius:0 0 30px 30px;box-shadow:0 18px 0 rgba(0,0,0,0.12)"></div>'
            f'<div style="position:absolute;left:44px;top:322px;width:{w - 250}px;height:{h - 380}px;border-radius:14px;background:radial-gradient(90% 80% at 50% 30%,#ffe9b8 0%,#f3b562 55%,#b66a2c 100%);'
            f'box-shadow:inset 0 0 0 10px #3a2a20;overflow:hidden">{inside}</div>'
            f'<div style="position:absolute;right:44px;top:{h - 330}px;width:150px;height:330px;border-radius:12px 12px 0 0;background:#3a2a20;box-shadow:inset 0 0 0 8px #2a1e17">'
            f'<i style="position:absolute;left:20px;right:20px;top:24px;height:150px;border-radius:8px;background:#f8cf8a;opacity:0.85"></i><i style="position:absolute;right:22px;top:190px;width:16px;height:40px;border-radius:8px;background:{GOLD}"></i></div>'
            + banner)

def shop(name, col, w=620, h=780, d=380, inside='', sign_id=None, banner=''):
    return box(w, h, d, front=facade(name, col, w, h, inside, sign_id, banner), col=CREAM, side='#b9a487', top='#5b4a5f', bottom='#2a2030')

def window_chairs(cols, heads=()):
    out = ''.join(f'<div style="position:absolute;left:{30 + k * 120}px;bottom:14px">{chair(c)}</div>' for k, c in enumerate(cols))
    out += ''.join(f'<div class="hd" style="position:absolute;left:{40 + k * 120}px;bottom:96px">{head(hc)}</div>' for k, hc in heads)
    return '<i style="position:absolute;left:24px;right:24px;top:24px;height:120px;border-radius:10px;background:rgba(255,255,255,0.45)"></i>' + out

# ---------------------------------------------------------------- money, cards, envelopes
def coin_stack(n, r=80, gap=12, col='#f2c94c', rim='#b8860b'):
    out = []
    for k in range(n):
        y = -k * gap
        out.append(face(2 * r, 2 * r, f'translate3d({-r}px,{y - r}px,0px) rotateX(90deg)',
                        f'border-radius:50%;background:linear-gradient(135deg,#fff3c4 0%,{col} 45%,{rim} 100%);box-shadow:inset 0 0 0 8px {rim};backface-visibility:visible'))
    return ''.join(out)

def bar(w, h, d, col, side, top, label='', lid=None):
    """a 3D bar whose bottom sits on the group origin (grow it with scaleY on the id, origin bottom)"""
    lab = f'<div{f" id={chr(34)}{lid}{chr(34)}" if lid else ""} style="position:absolute;left:0;right:0;top:24px;text-align:center;font:900 54px/1 {UB};color:#fff">{label}</div>' if label else ''
    return f'<div class="g3" style="transform:translate3d(0px,{-h / 2}px,0px)">' + box(w, h, d, front=lab, col=col, side=side, top=top) + '</div>'

def voucher(w=560, h=340, amount='50 €', title='BUONO REGALO', d=10):
    front = (f'<div style="position:absolute;inset:0;border-radius:26px;background:linear-gradient(135deg,#fff6dc 0%,{GOLD} 48%,#b8862f 100%)"></div>'
             f'<i style="position:absolute;left:{int(w * 0.62)}px;top:0;bottom:0;width:46px;background:{RED}"></i>'
             f'<i style="position:absolute;left:0;right:0;top:{int(h * 0.62)}px;height:46px;background:{RED}"></i>'
             f'<div style="position:absolute;left:34px;top:34px;font:500 30px/1 {UB};letter-spacing:0.12em;color:#4a3410">{title}</div>'
             f'<div style="position:absolute;left:30px;top:84px;font:900 120px/1 {UB};letter-spacing:-0.04em;color:#2a1a05">{amount}</div>'
             f'<div style="position:absolute;left:36px;top:{h - 64}px;font:italic 400 40px/1 {SER};color:#4a3410">il tuo salone</div>')
    back = f'<div style="position:absolute;inset:0;border-radius:26px;background:linear-gradient(135deg,{GOLD},#9a6b1f)"></div>'
    return box(w, h, d, front=front, back=back, col='transparent', side='#a8782a', top='#d9b15d', r=26)

def envelope(i, w=600, h=400, col='#f4efe6', flap_col='#e7dfd1', seal=RED, inner=''):
    """envelope seen from the back: body, a card hidden inside (inner, id i-card), and a flap that opens upwards (id i-flap)"""
    body = (f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}" style="position:absolute;left:0;top:0"><path d="M0 {h} L{w / 2} {h * 0.48} L{w} {h}" fill="none" stroke="#cfc4b2" stroke-width="5"/>'
            f'<path d="M0 0 L{w * 0.42} {h * 0.62} M{w} 0 L{w * 0.58} {h * 0.62}" fill="none" stroke="#d8cdbb" stroke-width="5"/><circle cx="{w / 2}" cy="{h * 0.56}" r="{h * 0.09}" fill="{seal}"/></svg>')
    flap = (f'<div class="g3" style="transform:translate3d(0px,{-h / 2}px,-18px)"><div class="g3" id="{i}-flap">'
            + face(w, int(h * 0.6), f'translate3d({-w / 2}px,0px,0px)', f'background:{flap_col};clip-path:polygon(0 0,100% 0,50% 100%);backface-visibility:visible')
            + '</div></div>')
    card = f'<div class="g3" style="transform:translate3d(0px,0px,-7px)"><div class="g3" id="{i}-card">{inner}</div></div>'
    return (card + face(w, h, f'translate3d({-w / 2}px,{-h / 2}px,1px)', f'background:{col};border-radius:12px;box-shadow:0 30px 60px rgba(0,0,0,0.35)', body)
            + face(w, h, f'translate3d({-w / 2}px,{-h / 2}px,-14px) rotateY(180deg)', f'background:{flap_col};border-radius:12px') + flap)

def gift(s, col, rib=YEL):
    st = f'linear-gradient(90deg,transparent {s / 2 - 16}px,{rib} {s / 2 - 16}px,{rib} {s / 2 + 16}px,transparent {s / 2 + 16}px),{col}'
    tp = (f'linear-gradient(90deg,transparent {s / 2 - 16}px,{rib} {s / 2 - 16}px,{rib} {s / 2 + 16}px,transparent {s / 2 + 16}px),'
          f'linear-gradient(0deg,transparent {s / 2 - 16}px,{rib} {s / 2 - 16}px,{rib} {s / 2 + 16}px,transparent {s / 2 + 16}px),{col}')
    return box(s, s, s, col=col, fstyle=f'background:{st};filter:brightness(1.08)', bstyle=f'background:{st}', side=st, top=tp, bottom=col)

def calendar(month, day, col=RED, w=420, h=460, fill=None):
    """a desk calendar card: coloured band with the month, a big day number (or a grid of filled slots)"""
    grid = ''
    if fill is not None:
        grid = ''.join(f'<i class="slot" style="position:absolute;left:{36 + (k % 4) * 90}px;top:{150 + (k // 4) * 70}px;width:74px;height:54px;border-radius:10px;background:{fill if k < 16 else "#e9e2d6"}"></i>' for k in range(16))
        num = ''
    else:
        num = f'<div style="position:absolute;left:0;right:0;top:150px;text-align:center;font:900 230px/1 {UB};color:#1b1420;letter-spacing:-0.05em">{day}</div>'
    front = (f'<div style="position:absolute;inset:0;border-radius:30px;background:#fbf7f0"></div>'
             f'<div style="position:absolute;left:0;right:0;top:0;height:120px;border-radius:30px 30px 0 0;background:{col};text-align:center;font:900 70px/124px {UB};color:#fff;letter-spacing:0.06em">{month}</div>'
             + ''.join(f'<i style="position:absolute;left:{70 + k * 90}px;top:-22px;width:22px;height:56px;border-radius:11px;background:#3b3340"></i>' for k in range(4)) + num + grid)
    return box(w, h, 24, front=front, col='transparent', side='#d8cfc2', top='#e8e0d4', r=30)

def tag(text1, text2, col=YEL, w=600, h=300, extra=''):
    front = (f'<div style="position:absolute;inset:0;border-radius:34px 34px 34px 34px;background:{col};clip-path:polygon(18% 0,100% 0,100% 100%,18% 100%,0 50%)"></div>'
             f'<i style="position:absolute;left:44px;top:{h / 2 - 18}px;width:36px;height:36px;border-radius:50%;background:#1a0f2b"></i>'
             f'<div style="position:absolute;left:130px;top:52px;font:500 38px/1 {UB};letter-spacing:0.1em;color:#1b1420">{text1}</div>'
             f'<div class="tg2" style="position:absolute;left:124px;top:116px;font:900 130px/1 {UB};letter-spacing:-0.04em;color:#1b1420;white-space:nowrap">{text2}</div>' + extra)
    return box(w, h, 10, front=front, col='transparent', side='#b8a20a')

def phone(w, h, screen, d=34):
    front = (f'<div style="position:absolute;inset:0;border-radius:{int(w * 0.15)}px;background:#0b0b0d;box-shadow:inset 0 0 0 4px #3a3a3e"></div>'
             f'<div style="position:absolute;left:14px;right:14px;top:14px;bottom:14px;border-radius:{int(w * 0.13)}px;overflow:hidden;background:#000">{screen}'
             f'<i style="position:absolute;left:50%;top:16px;width:{int(w * 0.3)}px;height:34px;margin-left:-{int(w * 0.15)}px;border-radius:17px;background:#000"></i></div>')
    return box(w, h, d, front=front, col='transparent', side='#2c2c30', top='#3a3a3e', r=int(w * 0.15))

def person(col, w=260, nuova=False):
    svg = f'<svg viewBox="0 0 100 130" width="{w}" height="{int(w * 1.3)}"><circle cx="50" cy="34" r="26" fill="{col}"/><path d="M6 130 C6 74 94 74 94 130 Z" fill="{col}"/></svg>'
    return flat(w, int(w * 1.3), svg)

def clock(r=150, col='#fbf7f0'):
    ticks = ''.join(f'<i style="position:absolute;left:{r - 5}px;top:14px;width:10px;height:28px;border-radius:5px;background:#3b3340;transform-origin:5px {r - 14}px;transform:rotate({k * 30}deg)"></i>' for k in range(12))
    face_ = (f'<div style="position:absolute;inset:0;border-radius:50%;background:{col};box-shadow:inset 0 0 0 14px #3b3340"></div>{ticks}'
             f'<i class="hh" style="position:absolute;left:{r - 9}px;top:{r - 90}px;width:18px;height:90px;border-radius:9px;background:#1b1420;transform-origin:9px 90px"></i>'
             f'<i class="mh" style="position:absolute;left:{r - 6}px;top:{r - 125}px;width:12px;height:125px;border-radius:6px;background:{RED};transform-origin:6px 125px"></i>'
             f'<i style="position:absolute;left:{r - 16}px;top:{r - 16}px;width:32px;height:32px;border-radius:50%;background:#1b1420"></i>')
    return flat(2 * r, 2 * r, face_)

def counter_desk(w=900, h=300, d=360, col='#2b2233', top='#e9c46a'):
    front = f'<i style="position:absolute;left:0;right:0;top:0;height:22px;background:{top}"></i><div style="position:absolute;left:0;right:0;top:120px;text-align:center;font:500 34px/1 {UB};letter-spacing:0.3em;color:rgba(255,255,255,0.35)">CASSA</div>'
    return f'<div class="g3" style="transform:translate3d(0px,{-h / 2}px,0px)">' + box(w, h, d, front=front, col=col, side='#1d1724', top=f'linear-gradient(180deg,#f3dfae,{top})') + '</div>'

def layers(html, n=10, step=5, z0=0):
    """a flat drawing stacked backwards n times for thickness; html(k) returns the layer for depth index k (0 = front)"""
    return ''.join(f'<div class="ex" style="transform:translate3d(-50%,-50%,{z0 - k * step}px)">{html(k)}</div>' for k in range(n, -1, -1))

def heart_svg(col, w=300):
    return f'<svg viewBox="0 0 100 90" width="{w}" height="{int(w * 0.9)}" style="display:block"><path d="M50 88 C20 66 2 50 2 28 C2 12 14 2 28 2 C38 2 46 8 50 16 C54 8 62 2 72 2 C86 2 98 12 98 28 C98 50 80 66 50 88 Z" fill="{col}"/></svg>'

def hinge(inner, h):
    """put a prop under a hinge on its top edge: rotate the returned group about the top edge"""
    return f'<div class="g3" style="transform:translate3d(0px,{h / 2}px,0px)">{inner}</div>'
