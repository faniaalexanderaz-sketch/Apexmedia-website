# flat neon nightclub pieces: light beams, a bottle with sparkler fountains, a dancing crowd, a waitress carrying the bottle (SVG + GSAP)
NIGHT = '#0d0221'; PINK = '#ff2a6d'; CYAN = '#05d9e8'; GOLD = '#f9c80e'; VIOLET = '#7b2cbf'; WHITE = '#ffffff'; INK = '#0a0a14'
SKIN = ['#f2c3a0', '#c68b59', '#8d5524']

def beams(p, top=-200):
    cols = [PINK, CYAN, GOLD, VIOLET]
    return ''.join(f'<div id="{p}-l{k}" data-layout-allow-overlap style="position:absolute;left:{[60, 380, 660, 940][k]}px;top:{top}px;width:0;height:0;'
                   f'border-left:150px solid transparent;border-right:150px solid transparent;border-top:1700px solid {cols[k]};opacity:0.22;transform-origin:50% 0;filter:blur(6px)"></div>'
                   for k in range(4))

def beams_js(p, t0, t1):
    n = max(1, int((t1 - t0) / 0.6))
    return ''.join(f'    tl.fromTo("#{p}-l{k}", {{ rotation: {[-28, 18, -16, 26][k]} }}, {{ rotation: {[22, -24, 20, -18][k]}, duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: {n} }}, {t0 + k * 0.07:.2f});\n' for k in range(4))

def bottle(i, x, y, s=1.0, label='#111'):
    return (f'<svg id="{i}" viewBox="0 0 200 520" width="{200 * s:.0f}" height="{520 * s:.0f}" style="position:absolute;left:{x}px;top:{y}px;overflow:visible" data-layout-allow-overlap>'
            f'<rect x="78" y="10" width="44" height="40" rx="8" fill="{GOLD}" stroke="{INK}" stroke-width="8"/>'
            f'<path d="M82 50 H118 V150 Q180 190 180 260 V490 Q180 510 160 510 H40 Q20 510 20 490 V260 Q20 190 82 150 Z" fill="#1e2a3a" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>'
            f'<path d="M44 260 Q44 200 92 176" fill="none" stroke="#ffffff" stroke-width="12" stroke-linecap="round" opacity="0.45"/>'
            f'<rect x="38" y="300" width="124" height="130" rx="14" fill="{GOLD}" stroke="{INK}" stroke-width="8"/>'
            f'<path d="M60 340 H140 M70 372 H130 M80 400 H120" stroke="{INK}" stroke-width="10" stroke-linecap="round"/></svg>')

def sparkler(p, x, y, s=1.0, n=14):
    rays = ''.join(f'<g transform="rotate({-55 + k * 110 / (n - 1):.0f})"><line id="{p}-r{k}" x1="0" y1="0" x2="0" y2="-{110 + (k * 37) % 80}" stroke="{[GOLD, WHITE, '#ffe066'][k % 3]}" stroke-width="8" stroke-linecap="round"/></g>' for k in range(n))
    return (f'<svg viewBox="0 0 320 240" width="{320 * s:.0f}" height="{240 * s:.0f}" style="position:absolute;left:{x}px;top:{y}px;overflow:visible" data-layout-allow-overlap><g transform="translate(160 200)">'
            f'<g id="{p}-sp"><circle id="{p}-gl" cx="0" cy="0" r="60" fill="{GOLD}" opacity="0.35"/>{rays}<circle cx="0" cy="0" r="16" fill="#ffffff"/></g>'
            f'<rect x="-8" y="0" width="16" height="40" fill="#bbbbbb"/></g></svg>')

def sparkler_js(p, t0, t1, n=14):
    js = [f'    gsap.set("#{p}-sp", {{ opacity: 1 }});' if t0 <= 0 else f'    tl.fromTo("#{p}-sp", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.12 }}, {t0:.2f});']
    k = 0; t = t0
    while t < t1 - 0.1:
        i = k % n
        js.append(f'    tl.fromTo("#{p}-r{i}", {{ scaleY: 0.2, opacity: 1 }}, {{ scaleY: 1.25, opacity: 0.2, duration: 0.24, ease: "power1.out", transformOrigin: "50% 100%" }}, {t:.3f});')
        k += 1; t += 0.03
    js.append(f'    tl.fromTo("#{p}-gl", {{ attr: {{ r: 48 }} }}, {{ attr: {{ r: 78 }}, duration: 0.12, yoyo: true, repeat: {max(1, int((t1 - t0) / 0.12))}, ease: "sine.inOut" }}, {t0:.2f});')
    return '\n'.join(js) + '\n'

def dancer(i, x, y, k=0, s=1.0, col=None):
    body = col or [PINK, CYAN, VIOLET, GOLD, '#3a86ff'][k % 5]
    return (f'<div class="dn" id="{i}" data-layout-allow-overlap style="left:{x}px;top:{y}px;transform:scale({s});transform-origin:50% 100%">'
            f'<svg viewBox="0 0 160 260" width="160" height="260" style="overflow:visible">'
            f'<g class="ar"><path d="M40 130 Q10 80 20 30" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/><path d="M120 130 Q150 80 140 30" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
            f'<path d="M40 130 Q10 80 20 30" fill="none" stroke="{body}" stroke-width="12" stroke-linecap="round"/><path d="M120 130 Q150 80 140 30" fill="none" stroke="{body}" stroke-width="12" stroke-linecap="round"/></g>'
            f'<path d="M20 260 Q20 120 80 120 Q140 120 140 260 Z" fill="{body}" stroke="{INK}" stroke-width="8"/>'
            f'<g class="hd"><circle cx="80" cy="80" r="40" fill="{SKIN[k % 3]}" stroke="{INK}" stroke-width="8"/>'
            f'<path d="M42 74 Q46 36 80 36 Q116 36 118 74 Q100 58 80 58 Q60 58 42 74 Z" fill="{INK}"/>'
            f'<circle class="ey" cx="66" cy="86" r="5" fill="{INK}"/><circle class="ey" cx="94" cy="86" r="5" fill="{INK}"/></g></svg></div>')

def crowd_js(sel_ids, t0, t1, beat=0.46):
    n = max(1, int((t1 - t0) / beat))
    out = ''
    for k, i in enumerate(sel_ids):
        out += f'    tl.fromTo("#{i}", {{ y: 0 }}, {{ y: -26, duration: {beat / 2:.2f}, ease: "sine.inOut", yoyo: true, repeat: {n * 2 - 1} }}, {t0 + (k % 3) * 0.08:.2f});\n'
    return out

def waitress(p, x, y, s=1.0):
    return (f'<svg id="{p}-w" viewBox="0 0 300 640" width="{300 * s:.0f}" height="{640 * s:.0f}" style="position:absolute;left:{x}px;top:{y}px;overflow:visible" data-layout-allow-overlap>'
            f'<path d="M150 150 Q60 120 70 10" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round"/><path d="M150 150 Q60 120 70 10" fill="none" stroke="{SKIN[1]}" stroke-width="26" stroke-linecap="round"/>'
            f'<path d="M50 640 Q50 300 150 300 Q250 300 250 640 Z" fill="{INK}" stroke="#ffffff" stroke-width="6"/>'
            f'<rect x="128" y="230" width="44" height="80" fill="{SKIN[1]}" stroke="{INK}" stroke-width="8"/>'
            f'<circle cx="150" cy="190" r="70" fill="{SKIN[1]}" stroke="{INK}" stroke-width="8"/>'
            f'<path d="M80 190 Q80 110 150 110 Q220 110 220 190 Q240 260 210 300 Q200 220 190 170 Q150 150 110 170 Q100 220 90 300 Q60 260 80 190 Z" fill="#2b1a10"/>'
            f'<circle cx="126" cy="196" r="7" fill="{INK}"/><circle cx="174" cy="196" r="7" fill="{INK}"/><path d="M128 228 Q150 246 172 228" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/></svg>')

def spark_at(p, bx, by, bs, s=1.2, dx=0):
    """a sparkler planted in the neck of a bottle drawn with bottle(i, bx, by, bs)"""
    cx = bx + 100 * bs + dx; ny = by + 14 * bs
    return sparkler(p, round(cx - 160 * s), round(ny - 200 * s), s)
