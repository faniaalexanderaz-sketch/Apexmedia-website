# Atto Unico, Christmas spot: the beat-cut base edit (assets/video/base.mp4, music from the room recording) with a graphics layer:
# punch-in on every cut, warm light leaks and flashes on section changes, Christmas bokeh and a string of fairy lights,
# kinetic serif titles with a gold shimmer, the Atto Unico logo fixed bottom right for the whole spot, and an end card.
import json, random
P = '/home/user/Apexmedia-website/reels/atto-unico-natale/spot/'
C = json.load(open('/tmp/claude-0/s/634447276242/scratchpad/teatro/cuts.json'))
CUTS, END = C['cuts'], round(C['end'], 2)
BT = 60 / 128
SECT = [0.0, 4.718, 9.405, 15.968, 18.78, 23.468]   # flash + light leak on these cuts
random.seed(11)

def letters(txt, cls):
    out = []
    for w in txt.split(' '):
        out.append('<span class="wd">' + ''.join(f'<span class="{cls}">{c}</span>' for c in w) + '</span>')
    return ' '.join(out)

# titles: (id, t_in, t_out, small caps line or None, [serif lines], gold line index, top)
TT = [('t1', 0.15, 1.82, None, ['Indossa', 'una maschera.'], 1, 300),
      ('t2', 1.95, 3.7, None, ['Libera', 'chi sei.'], 1, 300),
      ('t3', 4.75, 6.5, 'questo è', ['armonia.'], 0, 330),
      ('t5', 15.99, 17.75, 'questo natale', ['regalati', 'il teatro.'], 1, 300),
      ('t6', 18.8, 20.58, None, ['Le emozioni', 'non si recitano.'], 1, 300),
      ('t7', 20.68, 22.45, None, ['Si vivono.'], 0, 360)]
STACK = [(9.43, 'Un corpo.'), (10.37, 'Un respiro.'), (11.31, 'Un palco.')]

tit = ''
for i, a, b, sm, lines, g, top in TT:
    h = f'<div class="tt" id="{i}" style="top:{top}px">'
    if sm: h += f'<div class="sc" id="{i}s">{sm}</div>'
    for k, l in enumerate(lines):
        h += f'<div class="sl{" gold" if k == g else ""}">{letters(l, "ch")}</div>'
    tit += h + '</div>'
tit += '<div class="tt" id="st" style="top:300px">' + ''.join(f'<div class="sl{" gold" if k == 2 else ""}" id="st{k}">{w}</div>' for k, (t, w) in enumerate(STACK)) + '</div>'

# bokeh, dust and fairy lights
COLS = ['255,70,60', '255,190,90', '255,230,170', '255,120,60', '120,255,150']
bok = ''.join(f'<i style="left:{random.randint(-80, 1080)}px;top:{random.randint(-80, 1900)}px;width:{(s := random.randint(40, 150))}px;height:{s}px;'
              f'background:radial-gradient(closest-side, rgba({random.choice(COLS[:4])},0.55), rgba(255,200,120,0));filter:blur({random.randint(2, 8)}px)"></i>' for _ in range(24))
dust = ''.join(f'<i style="left:{random.randint(0, 1080)}px;top:{random.randint(0, 1920)}px;width:{(s := random.choice([3, 4, 5, 6]))}px;height:{s}px;opacity:{random.uniform(0.3, 0.9):.2f}"></i>' for _ in range(60))
# catenary string of lights across the top
import math
pts = [(x, 70 + 70 * (1 - ((x - 540) / 540) ** 2)) for x in range(-20, 1101, 20)]
path = 'M' + ' L'.join(f'{x},{y:.1f}' for x, y in pts)
BULB = ['#ff3b30', '#ffcc4d', '#34c759', '#fff3c4']
bulbs = ''
for k in range(15):
    x = 20 + k * 74; y = 70 + 70 * (1 - ((x - 540) / 540) ** 2)
    c = BULB[k % 4]
    bulbs += f'<b class="bl" style="left:{x - 11}px;top:{y:.0f}px;background:{c};box-shadow:0 0 18px 6px {c}, 0 0 44px 12px {c}66"></b>'
marq = ''.join(f'<b class="mb" style="left:{k * 46}px"></b>' for k in range(14))

CSS = '''
@font-face { font-family: "IS"; src: url("assets/fonts/instrument-serif-latin-400-italic.woff2") format("woff2"); font-style: italic; }
@font-face { font-family: "ID"; src: url("assets/fonts/InterDisplay-SemiBold.otf") format("opentype"); font-weight: 600; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1080px; height: 1920px; overflow: hidden; background: #000; }
#root { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #000; }
#vw { position: absolute; inset: 0; transform-origin: 50% 45%; }
#vw video { position: absolute; inset: 0; width: 1080px; height: 1920px; object-fit: cover; }
#grade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.55) 100%); }
#dust i { position: absolute; display: block; border-radius: 50%; mix-blend-mode: screen; }
#dust i { background: #ffe9b0; box-shadow: 0 0 8px 2px rgba(255,220,150,0.6); }
#leak { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; mix-blend-mode: screen; opacity: 0; }
#bok img { position: absolute; left: 0; top: 0; width: 1080px; height: 2300px; mix-blend-mode: screen; }
#flash { position: absolute; inset: 0; background: #fff6e0; opacity: 0; mix-blend-mode: screen; }
#lights { position: absolute; left: 0; top: 0; width: 1080px; height: 200px; }
#lights svg { position: absolute; left: 0; top: 0; }
.bl { position: absolute; width: 22px; height: 30px; border-radius: 50% 50% 48% 48%; }
.tt { position: absolute; left: 50px; right: 50px; text-align: center; color: #fff; }
.sc { font: 600 34px/1 "ID"; letter-spacing: 0.5em; text-transform: uppercase; color: #ffd98a; margin-bottom: 24px; padding-left: 0.5em; text-shadow: 0 2px 16px rgba(0,0,0,0.9); opacity: 0; }
.sl { font: italic 400 150px/0.98 "IS"; letter-spacing: -0.01em; text-shadow: 0 6px 40px rgba(0,0,0,0.75); }
.wd { display: inline-block; white-space: nowrap; }
.ch { display: inline-block; opacity: 0; }
.gold .ch, .gold { background: linear-gradient(100deg, #b8862f 0%, #ffe6a3 30%, #fff8e1 45%, #e3b45a 60%, #a8731f 100%); background-size: 300% 100%;
  -webkit-background-clip: text; background-clip: text; color: transparent; text-shadow: none; filter: drop-shadow(0 6px 26px rgba(0,0,0,0.7)); }
#st .sl { opacity: 0; font-size: 168px; }
#logo { position: absolute; right: 38px; bottom: 150px; width: 310px; height: 81px; }
#logo img { width: 310px; height: 81px; display: block; filter: drop-shadow(0 4px 18px rgba(0,0,0,0.7)); }
#shine { position: absolute; inset: 0; -webkit-mask-image: url(assets/img/logo.png); mask-image: url(assets/img/logo.png); -webkit-mask-size: 100% 100%; mask-size: 100% 100%; overflow: hidden; }
#shine i { position: absolute; top: -20px; bottom: -20px; left: 0; width: 70px; background: linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.85), rgba(255,255,255,0)); transform: skewX(-20deg) translateX(-120px); display: block; }
#dim { position: absolute; inset: 0; background: #000; opacity: 0; }
#end { position: absolute; left: 0; right: 0; top: 700px; text-align: center; }
#end .sl { font-size: 176px; }
#endsc { font: 600 38px/1 "ID"; letter-spacing: 0.55em; text-transform: uppercase; color: #fff; margin-top: 40px; padding-left: 0.55em; opacity: 0; }
#marq { position: relative; width: 598px; height: 24px; margin: 46px auto 0; }
.mb { position: absolute; top: 0; width: 18px; height: 18px; border-radius: 50%; background: #ffe39a; box-shadow: 0 0 14px 4px rgba(255,210,110,0.9); opacity: 0; }
'''

BODY = f'''
<div id="vw"><video id="base" class="clip" src="assets/video/base.mp4" data-start="0" data-duration="{END}" data-track-index="1" muted playsinline></video></div>
<div id="grade"></div>
<img id="leak" src="assets/img/leak.png" alt="">
<div id="bok"><img id="bk1" src="assets/img/bok1.png" alt=""><img id="bk2" src="assets/img/bok2.png" alt=""></div>
<div id="dust">{dust}</div>
<div id="lights"><svg width="1080" height="200"><path d="{path}" stroke="#2a2a2a" stroke-width="3" fill="none"/></svg>{bulbs}</div>
<div id="dim"></div>
{tit}
<div id="end"><div class="sl gold" id="endt">{letters("Vieni a teatro.", "ch")}</div><div id="endsc">buone feste</div><div id="marq">{marq}</div></div>
<div id="flash"></div>
<div id="logo"><img src="assets/img/logo.png" alt=""><div id="shine"><i></i></div></div>
'''

js = []
A = js.append
# camera: punch-in on each cut, slow push inside the shot, a small shake on section cuts
for k, c in enumerate(CUTS):
    nxt = CUTS[k + 1] if k + 1 < len(CUTS) else END
    big = c in SECT
    A(f'tl.fromTo("#vw", {{ scale: {1.16 if big else 1.09}, rotation: {(-1) ** k * 0.6} }}, {{ scale: 1.0, rotation: 0, duration: 0.42, ease: "expo.out", immediateRender: false }}, {c});')
    A(f'tl.to("#vw", {{ scale: 1.045, duration: {max(0.1, nxt - c - 0.45):.2f}, ease: "none" }}, {c + 0.42:.3f});')
    if big and c > 0:
        A(f'tl.fromTo("#flash", {{ opacity: 0.85 }}, {{ opacity: 0, duration: 0.35, ease: "power2.out", immediateRender: false }}, {c});')
        A(f'tl.fromTo("#leak", {{ opacity: 0.9, x: -200 }}, {{ opacity: 0, x: 240, duration: 1.1, ease: "sine.out", immediateRender: false }}, {c});')
    elif c > 0:
        A(f'tl.fromTo("#flash", {{ opacity: 0.18 }}, {{ opacity: 0, duration: 0.18, immediateRender: false }}, {c});')
A('tl.fromTo("#leak", { opacity: 0.8, x: -260 }, { opacity: 0, x: 200, duration: 1.4, ease: "sine.out" }, 0);')
# christmas lights: bokeh drift and twinkle, dust falling, bulbs blinking on the beat
A(f'tl.fromTo("#bok", {{ y: 60 }}, {{ y: -260, duration: {END}, ease: "none" }}, 0);')
A(f'tl.fromTo("#dust", {{ y: -200 }}, {{ y: 420, duration: {END}, ease: "none" }}, 0);')
A(f'tl.fromTo("#bk1", {{ opacity: 0.3 }}, {{ opacity: 1, duration: {BT * 2:.3f}, ease: "sine.inOut", yoyo: true, repeat: {int(END / (BT * 2))} }}, 0);')
A(f'tl.fromTo("#bk2", {{ opacity: 1 }}, {{ opacity: 0.3, duration: {BT * 2:.3f}, ease: "sine.inOut", yoyo: true, repeat: {int(END / (BT * 2))} }}, 0);')
A('tl.fromTo("#lights", { y: -220 }, { y: 0, duration: 0.7, ease: "back.out(1.4)" }, 0.1);')
nb = int(END / BT)
for b in range(nb):
    A(f'tl.set(".bl:nth-child(odd)", {{ opacity: {1 if b % 2 else 0.35} }}, {0.03 + b * BT:.3f}); tl.set(".bl:nth-child(even)", {{ opacity: {0.35 if b % 2 else 1} }}, {0.03 + b * BT:.3f});')
# titles: letters rise out of a blur one after another, gold line shimmers, everything leaves with a blur
for i, a, b, sm, lines, g, top in TT:
    if sm: A(f'tl.fromTo("#{i}s", {{ opacity: 0, y: 20 }}, {{ opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }}, {a});')
    A(f'tl.fromTo("#{i} .ch", {{ opacity: 0, y: 70, rotation: 8, filter: "blur(14px)" }}, {{ opacity: 1, y: 0, rotation: 0, filter: "blur(0px)", duration: 0.42, ease: "expo.out", stagger: 0.028 }}, {a + (0.12 if sm else 0):.2f});')
    A(f'tl.fromTo("#{i} .gold .ch", {{ backgroundPosition: "100% 0%" }}, {{ backgroundPosition: "0% 0%", duration: {b - a:.2f}, ease: "none" }}, {a});')
    A(f'tl.to("#{i}", {{ opacity: 0, y: -40, filter: "blur(16px)", duration: 0.22, ease: "power2.in" }}, {b - 0.22:.2f});')
for k, (t, w) in enumerate(STACK):
    A(f'tl.fromTo("#st{k}", {{ opacity: 0, scale: 1.6, filter: "blur(18px)" }}, {{ opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.25, ease: "expo.out" }}, {t});')
    if k < 2: A(f'tl.to("#st{k}", {{ opacity: 0.35, duration: 0.2 }}, {STACK[k + 1][0]});')
A('tl.to("#st", { opacity: 0, y: -40, filter: "blur(16px)", duration: 0.22, ease: "power2.in" }, 12.0);')
A('tl.fromTo("#st2", { backgroundPosition: "100% 0%" }, { backgroundPosition: "0% 0%", duration: 0.9, ease: "none" }, 11.31);')
# logo: on from the first frame, a shine sweeps across it every 4 beats
A('tl.fromTo("#logo", { opacity: 1, scale: 1.0 }, { opacity: 1, scale: 1.0, duration: 0.1 }, 0);')
for t in [x * BT * 8 + 1.0 for x in range(int(END / (BT * 8)))]:
    A(f'tl.fromTo("#shine i", {{ x: -120 }}, {{ x: 420, duration: 0.7, ease: "power2.inOut", immediateRender: false }}, {t:.2f});')
# end card
E = 23.468
A(f'tl.to("#dim", {{ opacity: 0.55, duration: 0.5 }}, {E});')
A(f'tl.fromTo("#endt .ch", {{ opacity: 0, y: 70, rotation: 8, filter: "blur(14px)" }}, {{ opacity: 1, y: 0, rotation: 0, filter: "blur(0px)", duration: 0.5, ease: "expo.out", stagger: 0.035 }}, {E + 0.15:.2f});')
A(f'tl.fromTo("#endt .ch", {{ backgroundPosition: "100% 0%" }}, {{ backgroundPosition: "0% 0%", duration: 3.5, ease: "none" }}, {E});')
A(f'tl.fromTo("#endsc", {{ opacity: 0, y: 20 }}, {{ opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }}, {E + 1.0:.2f});')
A(f'tl.fromTo(".mb", {{ opacity: 0, scale: 0 }}, {{ opacity: 1, scale: 1, duration: 0.2, ease: "back.out(3)", stagger: 0.05 }}, {E + 1.2:.2f});')
for b in range(8):
    A(f'tl.set(".mb:nth-child(odd)", {{ opacity: {1 if b % 2 else 0.3} }}, {E + 2.0 + b * BT:.3f}); tl.set(".mb:nth-child(even)", {{ opacity: {0.3 if b % 2 else 1} }}, {E + 2.0 + b * BT:.3f});')

html = f'''<!doctype html>
<html lang="it">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>{CSS}</style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="1080" data-height="1920">
{BODY}
      <audio id="mus" src="assets/audio/music.wav" data-start="0" data-duration="{END}" data-volume="1" data-track-index="10"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      const tl = gsap.timeline({{ paused: true }});
      {(chr(10) + "      ").join(js)}
      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
'''
open(P + 'index.html', 'w').write(html)
print('ok', END, len(js))
