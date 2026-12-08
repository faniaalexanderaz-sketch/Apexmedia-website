# flat.py: flat motion-graphics props for the Apex cream-style reels (thick ink outlines, hard shadows).
# Every prop is plain HTML/SVG with ids so a scene animates its parts with GSAP.
INK = '#1b1b1f'; CORAL = '#ff5a5f'; TEAL = '#2ec4b6'; SUN = '#ffbe0b'; CREAM = '#f7f0e6'; NAVY = '#2b2d42'
SKIN1 = '#f2c3a0'; SKIN2 = '#c68b59'; HAIR1 = '#4a3426'
GRN = '#2a9d55'; RED = '#e63946'; GREY = '#7a746b'; WA = '#25d366'; WAB = '#dcf8c6'; PURP = '#8338ec'; PINK = '#ff8fab'
SF = "'SF Pro Display'"

# shared CSS: cards, stickers, buttons, highlighter and outlined words
FLATCSS = f'''
    .st.cr {{ background: {CREAM}; color: {INK}; }}
    .cr .bgfx i:nth-child(1) {{ background: radial-gradient(closest-side, rgba(255,90,95,0.16), rgba(255,90,95,0)); }}
    .cr .bgfx i:nth-child(2) {{ background: radial-gradient(closest-side, rgba(46,196,182,0.18), rgba(46,196,182,0)); }}
    .cr .mq {{ -webkit-text-stroke: 4px rgba(27,27,31,0.06); }}
    .st.nv {{ background: {NAVY}; color: #fff; }}
    .nv .bgfx i:nth-child(1) {{ background: radial-gradient(closest-side, rgba(255,190,11,0.30), rgba(255,190,11,0)); }}
    .nv .bgfx i:nth-child(2) {{ background: radial-gradient(closest-side, rgba(46,196,182,0.25), rgba(46,196,182,0)); }}
    .nv .mq {{ -webkit-text-stroke: 4px rgba(255,255,255,0.12); }}
    .st.co {{ background: {CORAL}; color: #fff; }}
    .co .bgfx i:nth-child(1) {{ background: radial-gradient(closest-side, rgba(255,190,11,0.35), rgba(255,190,11,0)); }}
    .co .bgfx i:nth-child(2) {{ background: radial-gradient(closest-side, rgba(27,27,31,0.18), rgba(27,27,31,0)); }}
    .co .mq {{ -webkit-text-stroke: 4px rgba(255,255,255,0.18); }}
    .st.su {{ background: {SUN}; color: {INK}; }}
    .su .bgfx i:nth-child(1) {{ background: radial-gradient(closest-side, rgba(255,255,255,0.45), rgba(255,255,255,0)); }}
    .su .bgfx i:nth-child(2) {{ background: radial-gradient(closest-side, rgba(255,90,95,0.25), rgba(255,90,95,0)); }}
    .su .mq {{ -webkit-text-stroke: 4px rgba(27,27,31,0.08); }}
    .stk {{ position: absolute; padding: 22px 46px; border-radius: 30px; background: {SUN}; color: {INK}; font: 800 120px/1 "SF Pro Display"; letter-spacing: -0.04em; border: 10px solid {INK}; box-shadow: 14px 14px 0 {INK}; white-space: nowrap; }}
    .cd {{ position: absolute; border-radius: 40px; background: #fff; border: 10px solid {INK}; box-shadow: 16px 16px 0 {INK}; box-sizing: border-box; }}
    .bt {{ position: absolute; border-radius: 75px; border: 10px solid {INK}; box-shadow: 12px 12px 0 {INK}; font: 800 66px/130px "SF Pro Display"; text-align: center; box-sizing: border-box; }}
    .hl {{ background: linear-gradient(transparent 52%, {SUN} 52%, {SUN} 92%, transparent 92%); padding: 0 10px; }}
    .hc {{ background: linear-gradient(transparent 52%, {CORAL} 52%, {CORAL} 92%, transparent 92%); padding: 0 10px; }}
    .ol {{ color: transparent; -webkit-text-stroke: 7px {INK}; }}
    .olw {{ color: transparent; -webkit-text-stroke: 7px #fff; }}
    .tag {{ position: absolute; padding: 12px 26px; border-radius: 14px; background: {INK}; color: #fff; font: 800 40px/1 "SF Pro Display"; letter-spacing: 0.12em; white-space: nowrap; }}
    .num {{ position: absolute; width: 190px; height: 190px; border-radius: 50%; background: {CORAL}; color: #fff; border: 10px solid {INK}; box-shadow: 10px 10px 0 {INK}; font: 800 120px/170px "SF Pro Display"; text-align: center; box-sizing: border-box; }}
    .pp {{ position: absolute; width: 120px; height: 150px; }}
    .wa {{ position: absolute; max-width: 780px; padding: 26px 34px 40px; border-radius: 34px; font: 500 50px/1.25 "SF Pro Display"; color: {INK}; box-shadow: 0 6px 0 rgba(0,0,0,0.12); box-sizing: border-box; }}
'''
GROUNDS = {'cream': (' cr', CREAM), 'navy': (' nv', NAVY), 'coral': (' co', CORAL), 'sun': (' su', SUN)}

def Hd(i, html, top, size, color=INK, extra=''):
    """a heavy title, centred"""
    return (f'<div id="{i}" style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font:800 {size}px/1.02 {SF};letter-spacing:-0.045em;color:{color};{extra}" '
            f'data-layout-allow-overlap>{html}</div>')

def Sm(i, html, top, size=66, color=GREY, extra=''):
    return (f'<div id="{i}" style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font:700 {size}px/1.1 {SF};letter-spacing:-0.02em;color:{color};{extra}" '
            f'data-layout-allow-overlap>{html}</div>')

def stk(i, text, x, y, bg=SUN, color=INK, rot=-6, size=120, op=0):
    return f'<div class="stk" id="{i}" data-layout-allow-overlap style="left:{x}px;top:{y}px;background:{bg};color:{color};font-size:{size}px;transform:rotate({rot}deg);opacity:{op}">{text}</div>'

def tag(i, text, x, y, bg=INK, rot=-4):
    return f'<div class="tag" id="{i}" data-layout-allow-overlap style="left:{x}px;top:{y}px;background:{bg};transform:rotate({rot}deg)">{text}</div>'

PCOL = [(CORAL, HAIR1), (TEAL, '#e9c46a'), (SUN, INK), (NAVY, '#9c6644'), (PURP, HAIR1), (PINK, INK)]
def person(i, x, y, k=0, s=1.0, long=False):
    body, hair = PCOL[k % 6]
    lh = f'<path d="M30 44 Q26 90 36 108 L48 70 Z M90 44 Q94 90 84 108 L72 70 Z" fill="{hair}"/>' if long else ''
    return (f'<div class="pp" id="{i}" data-layout-allow-overlap style="left:{x}px;top:{y}px;transform:scale({s});transform-origin:50% 100%">'
            f'<svg viewBox="0 0 120 150" width="120" height="150" style="overflow:visible">{lh}<path d="M10 150 Q10 86 60 86 Q110 86 110 150 Z" fill="{body}" stroke="{INK}" stroke-width="7"/>'
            f'<circle cx="60" cy="44" r="30" fill="{SKIN1 if k % 2 == 0 else SKIN2}" stroke="{INK}" stroke-width="7"/>'
            f'<path d="M30 40 Q34 10 60 12 Q88 12 90 40 Q74 26 60 28 Q44 28 30 40 Z" fill="{hair}"/></svg></div>')

def gift(i, x, y, s=1.0, box=CORAL, rib=SUN):
    """a gift box 200x200 (lid id {i}-lid)"""
    return (f'<div id="{i}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{y}px;width:200px;height:210px;transform:scale({s});transform-origin:50% 100%">'
            f'<svg viewBox="0 0 200 210" width="200" height="210" style="overflow:visible"><rect x="22" y="80" width="156" height="124" rx="10" fill="{box}" stroke="{INK}" stroke-width="9"/>'
            f'<rect x="88" y="80" width="24" height="124" fill="{rib}" stroke="{INK}" stroke-width="6"/>'
            f'<g id="{i}-lid"><rect x="10" y="52" width="180" height="40" rx="10" fill="{box}" stroke="{INK}" stroke-width="9"/><rect x="88" y="52" width="24" height="40" fill="{rib}" stroke="{INK}" stroke-width="6"/>'
            f'<path d="M100 52 Q60 0 52 30 Q50 52 100 52 Q140 0 148 30 Q150 52 100 52 Z" fill="{rib}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/></g></svg></div>')

def voucher(i, x, y, w=760, amount='50€', title='BUONO REGALO', sub='piega + colore', bg='#fff', acc=CORAL, rot=0, op=1):
    h = int(w * 0.56)
    return (f'<div class="cd" id="{i}" data-layout-allow-overlap style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:{bg};transform:rotate({rot}deg);opacity:{op};overflow:hidden">'
            f'<div style="position:absolute;left:0;top:0;bottom:0;width:{int(w * 0.09)}px;background:{acc};border-right:8px solid {INK}"></div>'
            f'<div style="position:absolute;left:{int(w * 0.09)}px;right:0;top:{int(h * 0.5) - 6}px;height:12px;background:{SUN};border-top:5px solid {INK};border-bottom:5px solid {INK}"></div>'
            f'<div style="position:absolute;left:{int(w * 0.15)}px;top:{int(h * 0.1)}px;font:800 {int(w * 0.058)}px/1 {SF};letter-spacing:0.14em;color:{acc}">{title}</div>'
            f'<div id="{i}-a" style="position:absolute;right:{int(w * 0.06)}px;top:{int(h * 0.2)}px;font:800 {int(w * 0.2)}px/1 {SF};letter-spacing:-0.05em;color:{INK};background:#fff;padding:0 14px;border-radius:20px">{amount}</div>'
            f'<div style="position:absolute;left:{int(w * 0.15)}px;bottom:{int(h * 0.1)}px;font:700 {int(w * 0.05)}px/1 {SF};color:{GREY}">{sub}</div></div>')

def envelope(i, x, y, w=600, col='#fff', seal=CORAL):
    h = int(w * 0.62)
    return (f'<div id="{i}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px">'
            f'<svg viewBox="0 0 600 372" width="{w}" height="{h}" style="overflow:visible"><rect x="6" y="6" width="588" height="360" rx="24" fill="{col}" stroke="{INK}" stroke-width="12"/>'
            f'<path d="M6 360 L250 170 M594 360 L350 170" stroke="{INK}" stroke-width="10"/>'
            f'<path id="{i}-fl" d="M12 14 L300 230 L588 14 Z" fill="{col}" stroke="{INK}" stroke-width="12" stroke-linejoin="round"/>'
            f'<circle cx="300" cy="226" r="42" fill="{seal}" stroke="{INK}" stroke-width="9"/></svg></div>')

def calendar(i, x, y, month, day='', w=360, band=CORAL):
    h = int(w * 1.05)
    return (f'<div class="cd" id="{i}" data-layout-allow-overlap style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;overflow:hidden">'
            f'<div style="position:absolute;left:0;right:0;top:0;height:{int(h * 0.3)}px;background:{band};border-bottom:10px solid {INK};font:800 {int(w * 0.17)}px/{int(h * 0.3)}px {SF};color:#fff;text-align:center;letter-spacing:0.04em">{month}</div>'
            f'<div id="{i}-d" style="position:absolute;left:0;right:0;top:{int(h * 0.36)}px;text-align:center;font:800 {int(w * 0.42)}px/1 {SF};letter-spacing:-0.05em;color:{INK}">{day}</div></div>')

def agenda(i, x, y, w=760, rows=6, label='GENNAIO', band=TEAL):
    """a planner page with appointment rows {i}-r0..; fill them by animating their scaleX"""
    rh = 118
    r = ''.join(f'<div style="position:absolute;left:40px;right:40px;top:{150 + k * rh}px;height:{rh - 24}px;border-radius:18px;border:6px dashed rgba(27,27,31,0.18);box-sizing:border-box">'
                f'<div style="position:absolute;left:-2px;top:-2px;width:90px;font:700 36px/{rh - 30}px {SF};color:{GREY};text-align:center">{9 + k}:00</div>'
                f'<div id="{i}-r{k}" style="position:absolute;left:96px;right:-2px;top:-6px;bottom:-6px;border-radius:18px;background:{[CORAL, SUN, TEAL, PINK, PURP, CORAL, SUN][k % 7]};border:6px solid {INK};transform-origin:0 50%"></div></div>'
                for k in range(rows))
    return (f'<div class="cd" id="{i}" data-layout-allow-overlap style="left:{x}px;top:{y}px;width:{w}px;height:{170 + rows * rh}px;overflow:hidden">'
            f'<div style="position:absolute;left:0;right:0;top:0;height:110px;background:{band};border-bottom:10px solid {INK};font:800 60px/110px {SF};color:{INK};text-align:center;letter-spacing:0.1em">{label}</div>{r}</div>')

def phone(i, x, y, w=560, inner='', bg='#fff'):
    h = int(w * 2.0)
    return (f'<div id="{i}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;border-radius:{int(w * 0.13)}px;background:{INK};box-shadow:16px 16px 0 rgba(27,27,31,0.25)">'
            f'<div id="{i}-sc" style="position:absolute;left:18px;right:18px;top:18px;bottom:18px;border-radius:{int(w * 0.11)}px;background:{bg};overflow:hidden">{inner}'
            f'<div style="position:absolute;left:50%;top:14px;width:{int(w * 0.3)}px;height:34px;margin-left:-{int(w * 0.15)}px;border-radius:17px;background:{INK}"></div></div></div>')

def wahead(name='Giulia', col=PINK):
    """a WhatsApp chat header (inside a phone screen)"""
    return (f'<div style="position:absolute;left:0;right:0;top:0;height:170px;background:#075e54"></div>'
            f'<div style="position:absolute;left:30px;top:76px;width:74px;height:74px;border-radius:50%;background:{col};border:5px solid #fff"></div>'
            f'<div style="position:absolute;left:124px;top:84px;font:700 42px/1 {SF};color:#fff">{name}</div>'
            f'<div style="position:absolute;left:124px;top:132px;font:500 26px/1 {SF};color:rgba(255,255,255,0.75)">online</div>')

def bubble(i, text, x, y, w=None, me=True, size=50, op=0, tick=True):
    bg = WAB if me else '#fff'
    ww = f'width:{w}px;' if w else ''
    tk = f'<span style="position:absolute;right:22px;bottom:10px;font:700 28px/1 {SF};color:#34b7f1">✓✓</span>' if (me and tick) else ''
    return (f'<div class="wa" id="{i}" data-layout-allow-overlap style="left:{x}px;top:{y}px;{ww}background:{bg};font-size:{size}px;opacity:{op};'
            f'border-radius:{"34px 34px 8px 34px" if me else "34px 34px 34px 8px"}">{text}{tk}</div>')

def coin(i, x, y, s=1.0, sym='€'):
    return (f'<div id="{i}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{y}px;width:120px;height:120px;transform:scale({s})">'
            f'<svg viewBox="0 0 120 120" width="120" height="120"><circle cx="60" cy="60" r="52" fill="{SUN}" stroke="{INK}" stroke-width="8"/><circle cx="60" cy="60" r="36" fill="none" stroke="#e0a100" stroke-width="6"/>'
            f'<text x="60" y="80" text-anchor="middle" font-family="SF Pro Display" font-weight="800" font-size="56" fill="{INK}">{sym}</text></svg></div>')

def bill(i, x, y, s=1.0, rot=0):
    return (f'<div id="{i}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{y}px;width:240px;height:130px;transform:rotate({rot}deg) scale({s})">'
            f'<svg viewBox="0 0 240 130" width="240" height="130"><rect x="5" y="5" width="230" height="120" rx="14" fill="#8fd18a" stroke="{INK}" stroke-width="8"/>'
            f'<circle cx="120" cy="65" r="34" fill="#cfeecb" stroke="{INK}" stroke-width="6"/><text x="120" y="82" text-anchor="middle" font-family="SF Pro Display" font-weight="800" font-size="46" fill="{INK}">€</text></svg></div>')

def note(i, x, y, s=1.0, col=CORAL, dbl=False):
    g = (f'<path d="M40 150 V40 L130 20 V130" fill="none" stroke="{INK}" stroke-width="12" stroke-linejoin="round"/><path d="M40 40 L130 20 V48 L40 68 Z" fill="{INK}"/>'
         f'<ellipse cx="26" cy="152" rx="28" ry="22" fill="{col}" stroke="{INK}" stroke-width="8"/><ellipse cx="116" cy="132" rx="28" ry="22" fill="{col}" stroke="{INK}" stroke-width="8"/>') if dbl else \
        (f'<path d="M70 150 V22 Q100 30 112 62" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/><ellipse cx="54" cy="150" rx="32" ry="24" fill="{col}" stroke="{INK}" stroke-width="8"/>')
    return (f'<div id="{i}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{y}px;width:160px;height:190px;transform:scale({s})">'
            f'<svg viewBox="-10 0 170 190" width="160" height="190" style="overflow:visible">{g}</svg></div>')

def speaker(i, x, y, s=1.0, col=NAVY):
    """a speaker with three sound arcs {i}-w0..w2 and a cone {i}-c"""
    return (f'<div id="{i}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{y}px;width:420px;height:300px;transform:scale({s});transform-origin:0 0">'
            f'<svg viewBox="0 0 420 300" width="420" height="300" style="overflow:visible"><rect x="10" y="20" width="190" height="260" rx="30" fill="{col}" stroke="{INK}" stroke-width="10"/>'
            f'<circle cx="105" cy="90" r="34" fill="{SUN}" stroke="{INK}" stroke-width="8"/><g id="{i}-c"><circle cx="105" cy="200" r="58" fill="{CORAL}" stroke="{INK}" stroke-width="9"/><circle cx="105" cy="200" r="20" fill="{INK}"/></g>'
            + ''.join(f'<path id="{i}-w{k}" d="M{240 + k * 50} {150 - 50 - k * 30} Q{280 + k * 60} 150 {240 + k * 50} {150 + 50 + k * 30}" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>' for k in range(3))
            + '</svg></div>')

def glass(i, x, y, s=1.0, wine='#9b2335'):
    """a wine glass (wine level {i}-w)"""
    return (f'<div id="{i}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{y}px;width:160px;height:300px;transform:scale({s});transform-origin:50% 100%">'
            f'<svg viewBox="0 0 160 300" width="160" height="300" style="overflow:visible"><path id="{i}-w" d="M22 80 Q80 92 138 80 Q136 150 80 160 Q24 150 22 80 Z" fill="{wine}"/>'
            f'<path d="M14 14 H146 Q150 150 80 166 Q10 150 14 14 Z" fill="rgba(255,255,255,0.35)" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
            f'<path d="M80 166 V270 M36 280 H124" stroke="{INK}" stroke-width="10" stroke-linecap="round"/></svg></div>')

def plate(i, x, y, s=1.0, food=CORAL):
    return (f'<div id="{i}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{y}px;width:260px;height:120px;transform:scale({s})">'
            f'<svg viewBox="0 0 260 120" width="260" height="120" style="overflow:visible"><ellipse cx="130" cy="80" rx="124" ry="38" fill="#fff" stroke="{INK}" stroke-width="9"/>'
            f'<ellipse cx="130" cy="74" rx="80" ry="20" fill="none" stroke="rgba(27,27,31,0.15)" stroke-width="6"/><path d="M80 72 Q130 0 180 72 Z" fill="{food}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/></svg></div>')

def clock(i, x, y, d=260, face='#fff'):
    """a wall clock with hands {i}-h (hour) and {i}-m (minute), rotate them with svgOrigin 100 100"""
    return (f'<div id="{i}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{y}px;width:{d}px;height:{d}px">'
            f'<svg viewBox="0 0 200 200" width="{d}" height="{d}"><circle cx="100" cy="100" r="90" fill="{face}" stroke="{INK}" stroke-width="12"/>'
            + ''.join(f'<rect x="96" y="18" width="8" height="18" rx="4" fill="{INK}" transform="rotate({k * 30} 100 100)"/>' for k in range(12))
            + f'<path id="{i}-h" d="M100 100 V58" stroke="{INK}" stroke-width="12" stroke-linecap="round"/><path id="{i}-m" d="M100 100 V30" stroke="{CORAL}" stroke-width="8" stroke-linecap="round"/>'
            f'<circle cx="100" cy="100" r="10" fill="{INK}"/></svg></div>')

def table(i, x, y, w=520, cloth=CORAL):
    return (f'<div id="{i}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:260px">'
            f'<svg viewBox="0 0 520 260" width="{w}" height="{int(w / 2)}" style="overflow:visible"><path d="M120 70 V250 M400 70 V250" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
            f'<path d="M10 40 H510 L490 110 H30 Z" fill="{cloth}" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>'
            f'<path d="M60 110 L80 40 M140 110 L150 40 M220 110 L222 40 M300 110 L298 40 M380 110 L370 40 M460 110 L440 40" stroke="rgba(255,255,255,0.4)" stroke-width="10"/></svg></div>')

def register(i, x, y, s=1.0):
    """a cash register with drawer {i}-dr and display {i}-dp"""
    return (f'<div id="{i}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{y}px;width:420px;height:360px;transform:scale({s});transform-origin:50% 100%">'
            f'<svg viewBox="0 0 420 360" width="420" height="360" style="overflow:visible"><rect id="{i}-dr" x="30" y="270" width="360" height="70" rx="12" fill="{SUN}" stroke="{INK}" stroke-width="10"/>'
            f'<path d="M40 130 H380 L400 280 H20 Z" fill="{TEAL}" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>'
            + ''.join(f'<rect x="{90 + (k % 4) * 64}" y="{160 + (k // 4) * 44}" width="48" height="30" rx="8" fill="#fff" stroke="{INK}" stroke-width="6"/>' for k in range(8))
            + f'<rect x="210" y="20" width="170" height="110" rx="14" fill="{INK}"/><text id="{i}-dp" x="295" y="96" text-anchor="middle" font-family="SF Pro Display" font-weight="800" font-size="56" fill="{SUN}">€</text></svg></div>')

def arrow(i, x, y, w=300, rot=0, col=INK):
    return (f'<svg id="{i}" viewBox="0 0 300 120" width="{w}" height="{int(w * 0.4)}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{y}px;transform:rotate({rot}deg);overflow:visible">'
            f'<path id="{i}-p" d="M10 60 H270 M200 10 L280 60 L200 110" fill="none" stroke="{col}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/></svg>')

def cross(i, x, y, d=300, col=RED):
    return (f'<svg viewBox="0 0 300 300" width="{d}" height="{d}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{y}px">'
            f'<path id="{i}" d="M40 40 L260 260 M260 40 L40 260" fill="none" stroke="{col}" stroke-width="34" stroke-linecap="round"/></svg>')

def check(i, x, y, d=220, col=GRN):
    return (f'<svg viewBox="0 0 220 220" width="{d}" height="{d}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{y}px">'
            f'<circle cx="110" cy="110" r="96" fill="{col}" stroke="{INK}" stroke-width="10"/><path id="{i}" d="M60 114 L96 150 L162 76" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/></svg>')

def burst(i, x, y, d=520, col=SUN):
    """a spiky starburst behind a number"""
    import math
    pts = ' '.join(f'{100 + (96 if k % 2 == 0 else 74) * math.cos(k * math.pi / 12):.1f},{100 + (96 if k % 2 == 0 else 74) * math.sin(k * math.pi / 12):.1f}' for k in range(24))
    return (f'<svg id="{i}" viewBox="0 0 200 200" width="{d}" height="{d}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{y}px">'
            f'<polygon points="{pts}" fill="{col}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/></svg>')

def qmark(i, x, y, s=1.0, col=CORAL, rot=0):
    return (f'<div id="{i}" data-layout-allow-overlap style="position:absolute;left:{x}px;top:{y}px;font:800 {int(200 * s)}px/1 {SF};color:{col};-webkit-text-stroke:8px {INK};transform:rotate({rot}deg)">?</div>')

def J(sel, kind, t, d=None):
    """one entrance tween: slam, pop, up, L, R, drop, flip (3D), spin, grow (scaleY from the bottom)"""
    k = {'slam': ('{ opacity: 0, scale: 2.3 }', '{ opacity: 1, scale: 1, duration: DD, ease: "power4.in" }', 0.16),
         'pop': ('{ scale: 0, rotation: -8 }', '{ scale: 1, rotation: 0, duration: DD, ease: "back.out(2.4)" }', 0.26),
         'up': ('{ opacity: 0, y: 140 }', '{ opacity: 1, y: 0, duration: DD, ease: "expo.out" }', 0.24),
         'L': ('{ x: -1300, rotation: -6 }', '{ x: 0, rotation: 0, duration: DD, ease: "back.out(1.4)" }', 0.32),
         'R': ('{ x: 1300, rotation: 6 }', '{ x: 0, rotation: 0, duration: DD, ease: "back.out(1.4)" }', 0.32),
         'drop': ('{ y: -1500 }', '{ y: 0, duration: DD, ease: "bounce.out" }', 0.45),
         'rise': ('{ y: 1500, rotation: 8 }', '{ y: 0, rotation: 0, duration: DD, ease: "back.out(1.3)" }', 0.4),
         'flip': ('{ rotationY: -100, opacity: 0, transformPerspective: 1200 }', '{ rotationY: 0, opacity: 1, transformPerspective: 1200, duration: DD, ease: "back.out(1.5)" }', 0.4),
         'flipx': ('{ rotationX: 100, opacity: 0, transformPerspective: 1200 }', '{ rotationX: 0, opacity: 1, transformPerspective: 1200, duration: DD, ease: "back.out(1.5)" }', 0.4),
         'spin': ('{ scale: 0, rotation: -200 }', '{ scale: 1, rotation: 0, duration: DD, ease: "back.out(1.6)" }', 0.4),
         'grow': ('{ scaleY: 0, transformOrigin: "50% 100%" }', '{ scaleY: 1, transformOrigin: "50% 100%", duration: DD, ease: "back.out(1.8)" }', 0.36),
         'wide': ('{ scaleX: 0, transformOrigin: "0% 50%" }', '{ scaleX: 1, transformOrigin: "0% 50%", duration: DD, ease: "power3.out" }', 0.3)}[kind]
    return f'    tl.fromTo("{sel}", {k[0]}, {k[1].replace('DD', str(d or k[2]))}, {t});\n'

def STAG(sels, kind, t, st=0.08, d=None):
    """the same entrance on several elements, one explicit tween each"""
    return ''.join(J(s, kind, f'{t} + {k * st:.2f}', d) for k, s in enumerate(sels))
