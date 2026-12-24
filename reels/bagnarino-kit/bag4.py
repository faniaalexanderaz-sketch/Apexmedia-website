# bag4.py: single-file builder for the 30 s Bagnarino reels made with generated clips (uffici, miniatura, scontrino).
# Full-bleed picture, phrase captions on the voice, real photos of the place always framed as photos, same still closing card.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bag import FONTS, OCRA, AVORIO, INK, NOTTE, FR, HK, MONO
CSS = FONTS + '''
 *{margin:0;padding:0;box-sizing:border-box} html,body{width:1080px;height:1920px;overflow:hidden;background:#111922}
 #root{position:relative;width:1080px;height:1920px;overflow:hidden;background:#111922;color:#FAF6EE}
 .sc{position:absolute;inset:0;overflow:hidden;opacity:0} .sc video,.fill{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
 .low{position:absolute;left:0;right:0;bottom:0;height:1000px;background:linear-gradient(to top,rgba(8,12,18,.94) 30%,rgba(8,12,18,.62) 55%,rgba(8,12,18,0))}
 .hi{position:absolute;left:0;right:0;top:0;height:800px;background:linear-gradient(to bottom,rgba(8,12,18,.8) 25%,rgba(8,12,18,0))}
 .blur{position:absolute;inset:-90px;background-size:cover;background-position:50% 50%;filter:blur(36px) brightness(.42)}
 .cp{position:absolute;left:60px;right:140px;text-align:center;font:600 68px/1.12 "Fraunces";text-shadow:0 3px 16px rgba(0,0,0,.8);opacity:0}
 .cp em{font-style:normal;color:#E9BE63}
 .hd{position:absolute;left:60px;right:120px;text-align:center;font:800 124px/.98 "Fraunces";letter-spacing:-.03em;text-shadow:0 6px 30px rgba(0,0,0,.65)}
 .hd em{font-style:normal;color:#E9BE63}
 .plq{position:absolute;left:70px;top:240px;padding:22px 40px 28px;background:#FAF6EE;color:#1B2A3A;border-radius:14px;box-shadow:0 22px 50px rgba(0,0,0,.45);opacity:0}
 .plq u{display:block;text-decoration:none;font:500 32px/1 "IBM Plex Mono";letter-spacing:.09em;margin-bottom:14px} .plq b{display:block;font:700 82px/1 "Fraunces";letter-spacing:-.02em;white-space:nowrap}
 .stp{position:absolute;padding:14px 34px 18px;border:10px solid;border-radius:20px;font:900 88px/1 "Hanken Grotesk";letter-spacing:.02em;opacity:0;background:rgba(250,246,238,.94)}
 .p3{position:absolute;perspective:1500px} .p3 .in{position:absolute;inset:0;border-radius:36px;overflow:hidden;border:8px solid #FAF6EE;box-shadow:0 50px 90px rgba(0,0,0,.55);background:#000}
 .p3 .in>*{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
 .chip{position:absolute;padding:16px 34px 20px;border-radius:18px;background:#C9973B;color:#1B2A3A;font:900 72px/1 "Hanken Grotesk";white-space:nowrap;box-shadow:0 18px 40px rgba(0,0,0,.3);opacity:0}
 .pz{position:absolute;text-align:center;opacity:0} .pz b{display:block;font:800 250px/.95 "Fraunces";letter-spacing:-.05em;color:#E9BE63} .pz i{display:block;margin-top:18px;font:700 50px/1.1 "Hanken Grotesk";color:#FAF6EE}
'''
class Film:
    def __init__(s, end): s.h = []; s.j = []; s.a = []; s.end = end; s.n = 0; s.css = ''
    def js(s, t): s.j.append(t)
    def clip(s, src, a, b, ms=0, push=(1.0, 1.06), enter='cut', extra='', org='50% 45%', over=.3):
        """full-screen moving picture from a to b; stays under the next one for `over` seconds so the entrance has something to cover"""
        s.n += 1; i = f's{s.n}'; d = min(s.end, b + over) - a
        s.h.append(f'<div class="sc" id="{i}"><div class="fill" id="{i}-p" style="transform-origin:{org}"><video id="{i}-v" class="clip" src="assets/video/{src}.mp4" data-start="{a:.2f}" data-duration="{d:.2f}" data-media-start="{ms}" data-track-index="{s.n % 2}" muted playsinline></video></div>{extra}</div>')
        s.show(i, a, b + over, enter); s.j.append(f'tl.fromTo("#{i}-p",{{scale:{push[0]}}},{{scale:{push[1]},duration:{d:.2f},ease:"none"}},{a:.2f});'); return i
    def show(s, i, a, b, enter):
        fr = {'whip': ('x:1080', 'x:0', .3, 'expo.out'), 'whipl': ('x:-1080', 'x:0', .3, 'expo.out'), 'up': ('y:1920', 'y:0', .36, 'expo.out'), 'zoom': ('scale:1.5', 'scale:1', .42, 'expo.out'), 'grow': ('scale:.2', 'scale:1', .45, 'expo.out')}.get(enter)
        s.j.append(f'tl.set("#{i}",{{opacity:1}},{a:.2f});')
        if fr: s.j.append(f'tl.fromTo("#{i}",{{{fr[0]}}},{{{fr[1]},duration:{fr[2]},ease:"{fr[3]}"}},{a:.2f});')
        if b < s.end: s.j.append(f'tl.set("#{i}",{{opacity:0}},{b:.2f});')
    def scene(s, a, b, html, enter='cut', over=.3):
        s.n += 1; i = f's{s.n}'; s.h.append(f'<div class="sc" id="{i}">{html}</div>'); s.show(i, a, min(s.end, b + over), enter); return i
    def photo(s, i, src, y=250, h=700, a=0, d=3, ry=(-24, 8)):
        s.j.append(f'tl.fromTo("#{i}",{{rotationY:{ry[0]*2},rotationX:10,z:-450}},{{rotationY:{ry[0]*.3},rotationX:2,z:0,duration:.5,ease:"expo.out"}},{a:.2f});tl.to("#{i}",{{rotationY:{ry[1]},rotationX:-2,duration:{d-.5:.2f},ease:"sine.inOut"}},{a+.5:.2f});tl.fromTo("#{i}-m",{{scale:1.03}},{{scale:1.15,duration:{d:.2f},ease:"none"}},{a:.2f});')
        return f'<div class="p3" style="left:70px;top:{y}px;width:940px;height:{h}px"><div class="in" id="{i}"><img id="{i}-m" src="assets/img/{src}.jpg"></div></div>'
    def blur(s, src): return f'<div class="blur" style="background-image:url(assets/img/{src}.jpg)"></div>'
    def el(s, html): s.h.append(html)
    def cap(s, a, b, t, y=1420):
        s.n += 1; i = f'c{s.n}'; s.h.append(f'<div class="cp" id="{i}" style="top:{y}px">{t}</div>')
        s.j.append(f'tl.fromTo("#{i}",{{opacity:0,y:26}},{{opacity:1,y:0,duration:.18,ease:"power2.out"}},{a:.2f});tl.set("#{i}",{{opacity:0}},{b:.2f});')
    def pop(s, i, a, b=None, rot=0, fr='scale:.4', ez='back.out(2)'):
        s.j.append(f'tl.fromTo("#{i}",{{opacity:0,{fr},rotation:{rot}}},{{opacity:1,scale:1,x:0,y:0,rotation:{rot},duration:.32,ease:"{ez}"}},{a:.2f});')
        if b: s.j.append(f'tl.set("#{i}",{{opacity:0}},{b:.2f});')
    def stamp(s, i, text, a, b, x, y, col, rot=-9):
        s.h.append(f'<div class="stp" id="{i}" style="left:{x}px;top:{y}px;color:{col};border-color:{col}">{text}</div>')
        s.j.append(f'tl.fromTo("#{i}",{{opacity:0,scale:2.4,rotation:{rot-8}}},{{opacity:1,scale:1,rotation:{rot},duration:.2,ease:"power4.in"}},{a:.2f});tl.set("#{i}",{{opacity:0}},{b:.2f});'); s.fx('stamp', a + .16, .07, .5)
    def fx(s, n, t, v, d=.35): s.a.append((n, t, v, d))
    def phone(s, a, b, tap, bg='esterno'):
        i = s.scene(a, b, s.blur(bg) + '<div class="p3" style="left:275px;top:235px;width:530px;height:1087px"><div id="ph" style="position:absolute;inset:0;border-radius:78px;background:#0c0f14;box-shadow:0 50px 100px rgba(0,0,0,.6),inset 0 0 0 3px #59626f"><div style="position:absolute;inset:14px;border-radius:66px;overflow:hidden"><img src="assets/img/site-bagnarino.jpg" style="position:absolute;width:100%;height:100%;object-fit:cover;object-position:50% 0"><i id="tap" style="position:absolute;left:112px;top:620px;width:120px;height:120px;border-radius:50%;border:8px solid #FAF6EE;background:rgba(250,246,238,.25);opacity:0"></i></div></div></div>', 'up')
        s.j.append(f'tl.fromTo("#ph",{{rotationY:-60,rotationX:12,z:-300}},{{rotationY:-12,rotationX:4,z:0,duration:.6,ease:"expo.out"}},{a:.2f});tl.to("#ph",{{rotationY:8,rotationX:0,duration:{b-a-.6:.2f},ease:"sine.inOut"}},{a+.6:.2f});tl.fromTo("#tap",{{opacity:0,scale:1.6}},{{opacity:1,scale:.7,duration:.14}},{tap:.2f});tl.to("#tap",{{opacity:0,scale:1.5,duration:.3}},{tap+.14:.2f});')
        s.fx('click-soft', tap + .1, .12)
    def close(s, a, line):
        s.scene(a, s.end, f'<div class="fill" style="background:{NOTTE}"></div><img id="lg" src="assets/img/logo-chiaro.svg" style="position:absolute;left:140px;top:500px;width:800px"><div style="position:absolute;left:60px;right:60px;top:800px;text-align:center;font:600 58px/1.1 {FR}">{line}</div><div style="position:absolute;left:0;right:0;top:920px;text-align:center;font:500 36px/1 {MONO};letter-spacing:.08em">CORSO LAMARMORA 46 · ALESSANDRIA</div><div style="position:absolute;left:0;right:0;top:1020px;text-align:center"><b style="display:inline-block;padding:18px 40px 22px;border-radius:18px;background:{OCRA};color:{INK};font:900 70px/1 {HK}">Prenota dal link in bio</b></div><div style="position:absolute;left:0;right:0;top:1190px;text-align:center;font:500 40px/1 {MONO}">WhatsApp 347 224 9457</div>')
        s.j.append(f'tl.fromTo("#lg",{{scale:.94}},{{scale:1,duration:.4,ease:"back.out(2)"}},{a:.2f});'); s.fx('ding', a, .035, .9)
    def build(s, P, bed=.11):
        au = f'<audio id="vo" src="assets/audio/vo.mp3" data-start="0" data-duration="{s.end-.05:.2f}" data-volume="1" data-track-index="10"></audio><audio id="bed" src="assets/audio/bed.mp3" data-start="0" data-duration="{s.end-.05:.2f}" data-volume="{bed}" data-track-index="11"></audio>'
        au += '\n'.join(f'<audio id="fx{k}" src="assets/sfx/{n}.mp3" data-start="{t:.2f}" data-duration="{d}" data-volume="{v}" data-track-index="{12+k%4}"></audio>' for k, (n, t, v, d) in enumerate(sorted(s.a, key=lambda q: q[1])))
        open(P + '/index.html', 'w').write(f'<!doctype html><html lang="it"><head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920"><script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><style>{CSS}{s.css}</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="{s.end}" data-width="1080" data-height="1920" data-motion-blur="on">\n' + '\n'.join(s.h) + '\n' + au + '\n</div><script>window.__timelines=window.__timelines||{};const tl=gsap.timeline({paused:true});\n' + '\n'.join(s.j) + '\nwindow.__timelines["main"]=tl;</script></body></html>')
        open(P + '/gen/times.py', 'w').write(f'T = dict(END={s.end})\n')
