# real.py: builder for Essenza d'Oriente reels cut only from real phone footage: full-screen clips, big plain text, beat-synced cuts.
import json
CSS = '''@font-face{font-family:"Jost";src:url(assets/fonts/jost-latin-wght-normal.woff2) format("woff2");font-weight:100 900}
 *{margin:0;padding:0;box-sizing:border-box} html,body{width:1080px;height:1920px;overflow:hidden;background:#0d1511}
 #root{position:relative;width:1080px;height:1920px;overflow:hidden;background:#0d1511;color:#fff;font-family:"Jost",sans-serif}
 .sc{position:absolute;inset:0;overflow:hidden;opacity:0} .fill,.sc video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
 .top{position:absolute;left:0;right:0;top:0;height:980px;background:linear-gradient(to bottom,rgba(6,12,9,.86) 22%,rgba(6,12,9,.55) 58%,rgba(6,12,9,0))}
 .dim{position:absolute;inset:0;background:rgba(6,12,9,.66)}
 .t{position:absolute;left:64px;right:120px;opacity:0;font-weight:800;letter-spacing:-.025em;line-height:1;text-shadow:0 4px 22px rgba(0,0,0,.55)} .t em{font-style:normal;color:#F7DF7E}
 #ft{z-index:5} .c{text-align:center;left:60px;right:60px}'''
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
    def footer(s, a, y):
        s.el(f'<div id="ft" style="position:absolute;left:0;right:0;top:{y}px;bottom:0;background:#14251b;padding-top:26px;text-align:center"><div style="display:flex;align-items:center;justify-content:center;gap:22px"><img src="assets/img/logo.png" style="width:96px"><span style="font-size:68px;font-weight:700">Essenza d’Oriente</span></div><div style="font-size:42px;line-height:1.3;margin-top:10px">Via San Lorenzo 46, Alessandria<br>Tutti i giorni 9:30 – 22:30</div><div id="bt" style="display:inline-block;margin-top:18px;padding:10px 46px 14px;border-radius:60px;background:#F7DF7E;color:#14251b;font-size:60px;font-weight:800">Prenota online</div></div>')
        s.js(f'tl.fromTo("#ft",{{opacity:0,y:{1920-y}}},{{opacity:1,y:0,duration:.4,ease:"power3.out"}},{a:.2f});tl.fromTo("#bt",{{scale:1}},{{scale:1.07,duration:.3,yoyo:true,repeat:3,ease:"sine.inOut"}},{a+.6:.2f});')
    def build(s):
        open('index.html', 'w').write(f'<!doctype html><html lang="it"><head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920"><script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><style>{CSS}{s.css}</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="{s.end}" data-width="1080" data-height="1920">\n' + '\n'.join(s.h) + f'\n<audio id="bed" src="assets/audio/music.mp3" data-start="0" data-duration="{s.end}" data-volume="0.6" data-track-index="10"></audio>\n</div><script>window.__timelines=window.__timelines||{{}};const tl=gsap.timeline({{paused:true}});\n' + '\n'.join(s.j) + '\nwindow.__timelines["main"]=tl;</script></body></html>')
        json.dump(dict(end=s.end, fx=s.a), open('gen/sound.json', 'w'))
