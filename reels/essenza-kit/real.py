# real.py: builder for Essenza d'Oriente reels cut only from real phone footage: full-screen clips, big plain text, beat-synced cuts.
import json
CSS = '''@font-face{font-family:"Jost";src:url(assets/fonts/jost-latin-wght-normal.woff2) format("woff2");font-weight:100 900}
 *{margin:0;padding:0;box-sizing:border-box} html,body{width:1080px;height:1920px;overflow:hidden;background:#0d1511}
 #root{position:relative;width:1080px;height:1920px;overflow:hidden;background:#0d1511;color:#fff;font-family:"Jost",sans-serif}
 .sc{position:absolute;inset:0;overflow:hidden;opacity:0} .fill,.sc video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
 .top{position:absolute;left:0;right:0;top:0;height:980px;background:linear-gradient(to bottom,rgba(6,12,9,.86) 22%,rgba(6,12,9,.55) 58%,rgba(6,12,9,0))}
 .dim{position:absolute;inset:0;background:rgba(6,12,9,.66)}
 .t{position:absolute;z-index:3;left:64px;right:120px;opacity:0;font-weight:800;letter-spacing:-.025em;line-height:1;text-shadow:0 4px 22px rgba(0,0,0,.55)} .t em{font-style:normal;color:#F7DF7E}
 #ft{z-index:5} .c{text-align:center;left:60px;right:60px}
 .pr{position:absolute;z-index:4;left:64px;top:206px;display:flex;gap:14px;opacity:0} .pr i{height:12px;border-radius:6px;background:rgba(255,255,255,.35);overflow:hidden} .pr b{display:block;height:100%;width:0;background:#F7DF7E}
 .mk{position:absolute;z-index:2;left:-90px;top:-90px;width:180px;height:180px;opacity:0} .mk svg{position:absolute;inset:0} .mk s{position:absolute;left:70px;top:70px;width:40px;height:40px;border-radius:50%;background:#F7DF7E;box-shadow:0 0 24px rgba(247,223,126,.9)}
 .mk b{position:absolute;inset:18px;border-radius:50%;border:12px solid #F7DF7E;opacity:0} .mk u{position:absolute;top:32px;text-decoration:none;font-weight:800;font-size:116px;line-height:1;text-shadow:0 3px 16px rgba(0,0,0,.85)}'''
class Film:
    def __init__(s, end): s.h, s.j, s.a, s.end, s.n, s.css = [], [], [], end, 0, ''
    def clip(s, src, a, b, ms=0, push=(1, 1.05), org='50% 45%', extra='', over=.1):
        s.n += 1; i = f's{s.n}'; d = min(s.end, b + over) - a
        s.h.append(f'<div class="sc" id="{i}"><div class="fill" id="{i}-p" style="transform-origin:{org}"><video id="{i}-v" class="clip" src="assets/video/{src}.mp4" data-start="{a:.2f}" data-duration="{d:.2f}" data-media-start="{ms}" data-track-index="{s.n % 3}" muted playsinline></video></div>{extra}</div>')
        s.j.append(f'tl.set("#{i}",{{opacity:1}},{a:.2f});tl.fromTo("#{i}-p",{{scale:{push[0]}}},{{scale:{push[1]},duration:{d:.2f},ease:"none"}},{a:.2f});')
        if b < s.end: s.j.append(f'tl.set("#{i}",{{opacity:0}},{b+over:.2f});')
        return i
    def text(s, a, b, y, size, html, cls='', pop=True, x=None):
        s.n += 1; i = f't{s.n}'; s.h.append(f'<div class="t {cls}" id="{i}" style="top:{y}px;font-size:{size}px{";"+x if x else ""}">{html}</div>')
        s.j.append((f'tl.fromTo("#{i}",{{opacity:0,y:34,scale:.96}},{{opacity:1,y:0,scale:1,duration:.24,ease:"back.out(1.6)"}},{a:.2f});' if pop else f'tl.set("#{i}",{{opacity:1}},{a:.2f});') + (f'tl.set("#{i}",{{opacity:0}},{b:.2f});' if b < s.end else '')); return i
    def el(s, x): s.h.append(x)
    def js(s, x): s.j.append(x)
    def fx(s, n, t, v): s.a.append((n, round(t, 3), v))
    def point(s, n, p, a, b, r0, r1, move=None):
        '''clip with a marker that follows the tracked point: snap-zoom in, 3-2-1 ring from r0 to r1, punch-in on the point at r1'''
        s.n += 1; i = f's{s.n}'; d = min(s.end, b + .1) - a; xy = p['xy']; at = lambda t: xy[min(len(xy) - 1, max(0, round((t - a) * 10)))]; ox, oy = at(r1); side = 'right:190px;text-align:right' if xy[0][0] > 640 else 'left:190px'; mx, my = move or (0, 0)
        off = lambda t: (0, 0) if t < r0 else ((mx * (t - r0) / (r1 - r0), my * (t - r0) / (r1 - r0)) if t < r1 else (mx * max(.45, 1 - (t - r1) / 1.8), my * max(.45, 1 - (t - r1) / 1.8)))
        pts = [(round(a, 2) + k * .1, xy[k][0] + off(a + k * .1)[0], xy[k][1] + off(a + k * .1)[1]) for k in range(len(xy)) if a + k * .1 <= b + .05]
        nums = ''.join(f'<u id="u{n}{k}" style="{side};opacity:0">{k}</u>' for k in (3, 2, 1))
        s.h.append(f'<div class="sc" id="{i}"><div class="fill" id="{i}-p" style="transform-origin:{ox + mx * .5:.0f}px {oy + my * .5:.0f}px"><video id="{i}-v" class="clip" src="assets/video/{p["clip"]}.mp4" data-start="{a:.2f}" data-duration="{d:.2f}" data-media-start="{p["t0"]}" data-track-index="{s.n % 3}" muted playsinline></video>'
          f'<div class="top" style="z-index:1"></div><div class="mk" id="m{n}"><svg viewBox="0 0 180 180"><circle cx="90" cy="90" r="66" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="12"/><circle id="r{n}" cx="90" cy="90" r="66" fill="none" stroke="#F7DF7E" stroke-width="16" stroke-linecap="round" stroke-dasharray="415" stroke-dashoffset="415" transform="rotate(-90 90 90)"/></svg><b id="w{n}"></b><s id="d{n}"></s>{nums}</div></div></div>')
        q = (r1 - r0) / 3; c = round(q / .4) * 2 - 1
        s.j.append(f'tl.set("#{i}",{{opacity:1}},{a:.2f});tl.fromTo("#{i}-p",{{scale:1.16}},{{scale:1,duration:.32,ease:"expo.out"}},{a:.2f});tl.to("#{i}-p",{{scale:1.05,duration:{r1 - a - .34:.2f},ease:"none"}},{a + .33:.2f});tl.to("#{i}-p",{{scale:1.24,duration:.34,ease:"back.out(1.8)"}},{r1:.2f});' + (f'tl.set("#{i}",{{opacity:0}},{b + .1:.2f});' if b < s.end else ''))
        s.j.append(f'tl.set("#m{n}",{{x:{pts[0][1]:.1f},y:{pts[0][2]:.1f}}},{a:.2f});' + ''.join(f'tl.to("#m{n}",{{x:{x:.1f},y:{y:.1f},duration:.1,ease:"none",overwrite:false}},{t - .1:.3f});' for t, x, y in pts[1:]))
        s.j.append(f'tl.fromTo("#m{n}",{{opacity:0,scale:2.4}},{{opacity:1,scale:1,duration:.25,ease:"power3.out"}},{a + .15:.2f});tl.to("#r{n}",{{strokeDashoffset:0,duration:{r1 - r0:.2f},ease:"none"}},{r0:.2f});tl.fromTo("#d{n}",{{scale:1}},{{scale:1.8,duration:{q / 2:.3f},yoyo:true,repeat:5,ease:"sine.inOut"}},{r0:.2f});tl.fromTo("#w{n}",{{scale:.6,opacity:0}},{{scale:2.6,opacity:0,duration:.6,ease:"power2.out",keyframes:{{opacity:[.9,0]}}}},{r1:.2f});')
        s.j.append(''.join(f'tl.set("#u{n}{3 - k}",{{opacity:1}},{r0 + k * q:.2f});tl.set("#u{n}{3 - k}",{{opacity:0}},{r0 + (k + 1) * q:.2f});' for k in range(3)))
    def bars(s, n, a, b, spans):
        s.el('<div class="pr" id="pr">' + ''.join(f'<i style="width:{(480 - 14 * (n - 1)) / n:.0f}px"><b id="p{k}"></b></i>' for k in range(n)) + '</div>')
        s.js(f'tl.set("#pr",{{opacity:1}},{a:.2f});tl.set("#pr",{{opacity:0}},{b:.2f});' + ''.join(f'tl.to("#p{k}",{{width:"100%",duration:{y - x - .05:.2f},ease:"none"}},{x:.2f});' for k, (x, y) in enumerate(spans)))
    def footer(s, a, y):
        s.el(f'<div id="ft" style="position:absolute;left:0;right:0;top:{y}px;bottom:0;background:#14251b;padding-top:26px;text-align:center"><div style="display:flex;align-items:center;justify-content:center;gap:22px"><img src="assets/img/logo.png" style="width:96px"><span style="font-size:68px;font-weight:700">Essenza d’Oriente</span></div><div style="font-size:42px;line-height:1.3;margin-top:10px">Via San Lorenzo 46, Alessandria<br>Tutti i giorni 9:30 – 22:30</div><div id="bt" style="display:inline-block;margin-top:18px;padding:10px 46px 14px;border-radius:60px;background:#F7DF7E;color:#14251b;font-size:60px;font-weight:800">Prenota online</div></div>')
        s.js(f'tl.fromTo("#ft",{{opacity:0,y:{1920-y}}},{{opacity:1,y:0,duration:.4,ease:"power3.out"}},{a:.2f});tl.fromTo("#bt",{{scale:1}},{{scale:1.07,duration:.3,yoyo:true,repeat:3,ease:"sine.inOut"}},{a+.6:.2f});')
    def build(s):
        open('index.html', 'w').write(f'<!doctype html><html lang="it"><head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920"><script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><style>{CSS}{s.css}</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="{s.end}" data-width="1080" data-height="1920">\n' + '\n'.join(s.h) + f'\n<audio id="bed" src="assets/audio/music.mp3" data-start="0" data-duration="{s.end}" data-volume="0.6" data-track-index="10"></audio>\n</div><script>window.__timelines=window.__timelines||{{}};const tl=gsap.timeline({{paused:true}});\n' + '\n'.join(s.j) + '\nwindow.__timelines["main"]=tl;</script></body></html>')
        json.dump(dict(end=s.end, fx=s.a), open('gen/sound.json', 'w'))
