# apex-vocale: "il cliente mi manda un vocale, io gli faccio il sito".
# One composition: a WhatsApp voice note from the florist plays on a phone (bottom left) while the real Antica Fioreria
# site, captured from the repo, shows each request as it is asked (browser in 3D at the top). Phrase captions on the right,
# kinetic pills above the browser, a micro-sound on every click and cut, a hard cut at the end back to the hook.
import json, random
P = '/home/user/Apexmedia-website/reels/apex-vocale/'
END = 50.1

# real-site clips: (file, start, duration)
CLIPS = [('b1home', 0.0, 9.6), ('b2coll', 9.6, 6.9), ('b3filtri', 16.5, 4.55), ('b4prod', 21.05, 5.95), ('b5pay', 27.0, 5.5),
         ('b6ass', 32.5, 5.0), ('b7wa', 37.5, 2.9), ('b8tour', 40.4, 2.8), ('b9ord', 43.2, 6.9)]

# captions: one phrase at a time, never word by word; *word* = yellow keyword
CAP = [(0.0, 'Ciao, senti…'), (0.95, 'ti mando un vocale per il sito della *fioreria*'), (4.01, 'Allora, appena si apre…'),
       (5.85, 'voglio i *fiori grandi*'), (7.55, 'che uno li vede e se ne *innamora*'), (9.52, 'Poi sotto, tutte le composizioni *con i prezzi*'),
       (12.7, 'così la gente *sceglie da sola*'), (14.16, 'e non mi chiama ogni 5 minuti'), (16.51, 'Dividile per *occasione*'),
       (17.97, 'anniversario, matrimonio, festa della mamma…'), (21.05, 'Uno clicca sul mazzo, *vede le foto*'),
       (23.78, 'sceglie la grandezza e lo mette *nel carrello*'), (27.01, 'Anzi, sai che c\'è?'), (28.29, 'Fallo *pagare* direttamente dal sito'),
       (30.6, 'con la *carta* o alla *consegna*'), (32.52, 'E se uno non sa cosa regalare…'), (34.39, 'mettimi un *assistente* che gli consiglia i fiori'),
       (37.51, 'E il pulsante di *WhatsApp*'), (38.93, 'per chi vuole scrivermi'), (40.51, 'Si può fare?'), (41.7, None),
       (43.18, 'Ehi! Mi è arrivato il *primo ordine* dal sito!'), (45.99, 'Bello… bello.'), (47.7, None)]

# kinetic pills above the browser: (t, text, colour, text colour)
YEL, GRN, PNK, CYA, WHT = '#ffd60a', '#30d158', '#ff375f', '#64d2ff', '#ffffff'
PILLS = [(4.4, 'FIORI IN GRANDE', YEL), (9.7, 'TUTTI I PREZZI', GRN), (16.6, 'PER OCCASIONE', CYA), (21.1, 'FOTO + TAGLIE', YEL),
         (25.4, 'NEL CARRELLO', GRN), (28.4, 'PAGA DAL SITO', PNK), (32.6, 'ASSISTENTE 24/7', CYA), (37.55, 'WHATSAPP', GRN)]

# micro-sounds (name, t, vol)
FX = [('pop', 0.02, 0.5), ('whoosh', 2.95, 0.5), ('click', 17.95, 0.7), ('click', 18.9, 0.7), ('click', 19.7, 0.7), ('click', 22.85, 0.7),
      ('click', 23.45, 0.6), ('click', 24.3, 0.7), ('click', 25.4, 0.7), ('ding', 25.5, 0.35), ('click', 30.9, 0.7), ('click', 31.9, 0.7),
      ('click', 33.4, 0.7), ('typing', 33.9, 0.5), ('click', 35.2, 0.6), ('notif', 35.6, 0.4), ('pop', 38.2, 0.5), ('riser', 39.9, 0.35),
      ('whoosh-cinematic', 40.35, 0.4), ('notif', 43.15, 0.6), ('ding', 43.7, 0.5), ('cash', 44.3, 0.45), ('bass-drop', 47.65, 0.5), ('hit', 49.05, 0.5)]
for t, *_ in PILLS: FX.append(('pop', t, 0.45))
for f, s, d in CLIPS[1:]:
    if s not in (40.4,): FX.append(('whoosh-short', round(s - 0.12, 2), 0.35))

def capHTML(k, txt):
    parts = txt.split('*')
    inner = ''.join(f'<span class="kw">{p}</span>' if i % 2 else p for i, p in enumerate(parts))
    return f'<div class="cap" id="cap{k}">{inner}</div>'

caps = ''.join(capHTML(k, c[1]) for k, c in enumerate(CAP) if c[1])
pills = ''.join(f'<div class="pill" id="pl{k}"><b style="background:{c}">{t_}</b></div>' for k, (t, t_, c) in enumerate(PILLS))
vids = ''.join(f'<video id="{f}" class="clip" src="assets/video/{f}.mp4" data-start="{s}" data-duration="{d}" data-track-index="{2 + k % 2}" muted playsinline></video>'
               for k, (f, s, d) in enumerate(CLIPS))
random.seed(4)
bars = ''.join(f'<i style="height:{random.choice([10,16,22,30,38,26,18,34,12,28])}px"></i>' for _ in range(34))
bars2 = ''.join(f'<i style="height:{random.choice([10,16,22,30,38,26,18,34,12,28])}px"></i>' for _ in range(34))
dots = ''.join(f'<i style="left:{random.randint(0,1080)}px;top:{random.randint(0,1920)}px;width:{random.choice([3,4,5])}px;height:{random.choice([3,4,5])}px;opacity:{random.uniform(0.15,0.5):.2f}"></i>' for _ in range(70))

CSS = '''
@font-face { font-family: "Unbounded"; src: url("assets/fonts/unbounded-latin-900-normal.woff2") format("woff2"); font-weight: 900; }
@font-face { font-family: "Unbounded"; src: url("assets/fonts/unbounded-latin-500-normal.woff2") format("woff2"); font-weight: 500; }
@font-face { font-family: "Inter Display"; src: url("assets/fonts/InterDisplay-Bold.otf") format("opentype"); font-weight: 700; }
@font-face { font-family: "Inter Display"; src: url("assets/fonts/InterDisplay-SemiBold.otf") format("opentype"); font-weight: 600; }
@font-face { font-family: "Inter Display"; src: url("assets/fonts/InterDisplay-Medium.otf") format("opentype"); font-weight: 500; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1080px; height: 1920px; overflow: hidden; background: #000; }
#root { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #000; font-family: "Inter Display"; color: #fff; }
#bg { position: absolute; inset: 0; background: radial-gradient(1100px 900px at 50% 34%, #26262b 0%, #0d0d10 50%, #000 100%); }
#glow { position: absolute; left: 90px; top: 220px; width: 900px; height: 900px; border-radius: 50%; background: radial-gradient(closest-side, rgba(255,214,10,0.10), rgba(255,214,10,0)); }
#floor { position: absolute; left: -540px; right: -540px; top: 1060px; height: 1400px; transform-origin: 50% 0; transform: perspective(900px) rotateX(72deg);
  background-image: linear-gradient(rgba(255,255,255,0.10) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.10) 2px, transparent 2px); background-size: 120px 120px;
  -webkit-mask-image: linear-gradient(180deg, rgba(0,0,0,0) 0%, #000 30%, #000 60%, rgba(0,0,0,0) 100%); }
#dots i { position: absolute; border-radius: 50%; background: #fff; }
#stage { position: absolute; inset: 0; perspective: 2200px; }
#browser { position: absolute; left: 40px; top: 380px; width: 1000px; height: 681px; border-radius: 22px; overflow: hidden; background: #1c1c1e;
  box-shadow: 0 60px 140px -20px rgba(0,0,0,0.9), 0 0 0 2px rgba(255,255,255,0.10), 0 0 120px rgba(255,214,10,0.10); transform-origin: 50% 60%; opacity: 0; }
#bar { position: absolute; left: 0; right: 0; top: 0; height: 56px; background: #2a2a2d; display: flex; align-items: center; padding: 0 22px; gap: 10px; }
#bar i { width: 15px; height: 15px; border-radius: 50%; display: block; }
#url { margin-left: 26px; flex: 1; height: 36px; border-radius: 10px; background: #1c1c1e; display: flex; align-items: center; justify-content: center; gap: 10px;
  font: 500 21px/1 "Inter Display"; color: #e5e5ea; letter-spacing: 0.01em; }
#screen { position: absolute; left: 0; top: 56px; width: 1000px; height: 625px; background: #f4f6ef; overflow: hidden; }
#screen video { position: absolute; left: 0; top: 0; width: 1000px; height: 625px; object-fit: fill; }
#phone { position: absolute; left: 56px; top: 1150px; width: 400px; height: 820px; border-radius: 58px; background: #111; padding: 14px;
  box-shadow: 0 50px 120px -10px rgba(0,0,0,0.95), inset 0 0 0 2px #3a3a3c, 0 0 0 3px #1d1d1f; transform-origin: 50% 30%; }
#ps { position: relative; width: 100%; height: 100%; border-radius: 46px; overflow: hidden; background: #0b141a; }
#ps:before { content: ""; position: absolute; inset: 0; opacity: 0.06; background-image: radial-gradient(#fff 1.4px, transparent 1.6px); background-size: 22px 22px; }
#notch { position: absolute; left: 50%; top: 12px; width: 120px; height: 34px; margin-left: -60px; border-radius: 20px; background: #000; z-index: 5; }
#wah { position: absolute; left: 0; right: 0; top: 0; height: 128px; background: #1f2c34; display: flex; align-items: flex-end; padding: 0 18px 16px; gap: 14px; }
#av { width: 54px; height: 54px; border-radius: 50%; background: linear-gradient(135deg, #f5d0d6, #b9d7b0); color: #2b3a2b; font: 700 22px/54px "Inter Display"; text-align: center; }
#wan { font: 600 24px/1.15 "Inter Display"; } #wan small { display: block; font: 500 17px/1.3 "Inter Display"; color: #8696a0; }
.vn { position: absolute; left: 14px; width: 330px; height: 92px; border-radius: 0 18px 18px 18px; background: #202c33; display: flex; align-items: center; padding: 0 16px; gap: 12px; }
.vn .pl { width: 0; height: 0; border-left: 20px solid #aebac1; border-top: 12px solid transparent; border-bottom: 12px solid transparent; margin-left: 4px; }
.vn .wv { position: relative; flex: 1; height: 44px; display: flex; align-items: center; gap: 3px; }
.vn .wv i { display: block; width: 4px; border-radius: 3px; background: #8696a0; }
.vn .wv .pr { position: absolute; left: 0; top: 0; bottom: 0; width: 0; overflow: hidden; display: flex; align-items: center; gap: 3px; }
.vn .wv .pr i { background: #53bdeb; flex: none; }
.vn .kn { position: absolute; top: 50%; width: 16px; height: 16px; margin: -8px 0 0 -8px; border-radius: 50%; background: #53bdeb; left: 0; }
.vn .tm { position: absolute; left: 62px; bottom: 6px; font: 500 15px/1 "Inter Display"; color: #8696a0; }
.vn .mic { width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg, #f5d0d6, #b9d7b0); }
#nt { position: absolute; left: 12px; right: 12px; top: 54px; border-radius: 22px; background: rgba(40,40,44,0.96); padding: 14px 16px; z-index: 6; font: 600 18px/1.3 "Inter Display"; opacity: 0; }
#nt small { display: block; font: 500 16px/1.3 "Inter Display"; color: #c7c7cc; }
.cap { position: absolute; left: 488px; right: 40px; top: 1300px; font: 700 58px/1.12 "Inter Display"; letter-spacing: -0.015em; color: #fff; opacity: 0;
  text-shadow: 0 4px 24px rgba(0,0,0,0.9); }
.cap .kw { color: #ffd60a; }
.pill { position: absolute; left: 0; right: 0; top: 232px; text-align: center; opacity: 0; }
.pill b { display: inline-block; padding: 10px 34px 18px; border-radius: 22px; font: 900 76px/1 "Unbounded"; letter-spacing: -0.02em; color: #111; box-shadow: 0 16px 50px rgba(0,0,0,0.6); }
.kin { position: absolute; left: 30px; right: 30px; text-align: center; font: 900 92px/1.04 "Unbounded"; letter-spacing: -0.02em; text-transform: uppercase; color: #fff; opacity: 0;
  text-shadow: 0 6px 30px rgba(0,0,0,0.9); }
.kin b { display: inline-block; padding: 6px 30px 14px; border-radius: 20px; color: #111; text-shadow: none; }
#dim { position: absolute; inset: 0; background: #000; opacity: 0; }
#badge { position: absolute; left: 50%; top: 1078px; transform: translateX(-50%); padding: 10px 22px; border-radius: 999px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.18);
  font: 600 22px/1 "Inter Display"; color: #e5e5ea; white-space: nowrap; opacity: 0; }
'''

LOCK = '<svg width="16" height="18" viewBox="0 0 16 18"><rect x="1" y="8" width="14" height="10" rx="2.5" fill="#30d158"/><path d="M4 8V5.5a4 4 0 0 1 8 0V8" stroke="#30d158" stroke-width="2.2" fill="none"/></svg>'
BODY = f'''
<div id="bg"></div><div id="glow"></div><div id="floor"></div><div id="dots">{dots}</div>
<div id="stage">
  <div id="browser"><div id="bar"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i><div id="url">{LOCK}anticafioreriadelcentro.it</div></div>
    <div id="screen">{vids}</div></div>
  <div id="phone"><div id="ps"><div id="notch"></div>
    <div id="nt">Nuovo ordine dal sito<small>Cuore di Rose · € 55 · alla consegna</small></div>
    <div id="wah"><div id="av">AF</div><div id="wan">Antica Fioreria<small>sta registrando un audio…</small></div></div>
    <div class="vn" id="vn1" style="top:170px"><div class="pl"></div><div class="wv">{bars}<div class="pr" id="pr1">{bars}</div><div class="kn" id="kn1"></div></div><div class="mic"></div><div class="tm">0:41</div></div>
    <div class="vn" id="vn2" style="top:282px;opacity:0"><div class="pl"></div><div class="wv">{bars2}<div class="pr" id="pr2">{bars2}</div><div class="kn" id="kn2"></div></div><div class="mic"></div><div class="tm">0:07</div></div>
  </div></div>
</div>
<div id="badge">sito reale · fatto da Apex Media</div>
{pills}
{caps}
<div class="kin" id="h1" style="top:120px">Il cliente<br>mi manda<br><b style="background:#ffd60a">un vocale</b></div>
<div class="kin" id="h2" style="top:120px">Io gli<br>faccio<br><b style="background:#30d158">il sito</b></div>
<div class="kin" id="on" style="top:200px"><b style="background:#30d158">il sito è online</b></div>
<div id="dim"></div>
<div class="kin" id="e1" style="top:640px;font-size:104px">E adesso…</div>
<div class="kin" id="e2" style="top:800px;font-size:112px"><b style="background:#ffd60a">quanto<br>mi costa?</b></div>
'''

js = []
A = js.append
A('const shake = (s, t, k) => tl.fromTo(s, { x: -(k || 14) }, { x: 0, duration: 0.3, ease: "elastic.out(1.3, 0.3)", immediateRender: false }, t);')
A('const slam = (s, t) => { tl.fromTo(s, { opacity: 0, scale: 1.5, y: 40, filter: "blur(14px)" }, { opacity: 1, scale: 1, y: 0, filter: "blur(0px)", duration: 0.18, ease: "power4.out" }, t); shake(s, t + 0.18, 10); };')
A('const out = (s, t) => tl.to(s, { opacity: 0, scale: 0.92, duration: 0.12, ease: "power2.in" }, t);')
# background life
A(f'tl.fromTo("#dots", {{ y: 0 }}, {{ y: -160, duration: {END}, ease: "none" }}, 0);')
A(f'tl.fromTo("#floor", {{ backgroundPositionY: "0px" }}, {{ backgroundPositionY: "600px", duration: {END}, ease: "none" }}, 0);')
A(f'tl.fromTo("#glow", {{ x: -120, scale: 0.9 }}, {{ x: 140, scale: 1.15, duration: {END}, ease: "sine.inOut" }}, 0);')
# hook: phone big in the centre, two kinetic titles, then the browser lands at 3.05
A('tl.fromTo("#phone", { x: 284, y: -560, scale: 1.18, rotationY: 0, rotationZ: 0 }, { x: 284, y: -540, scale: 1.18, duration: 3.0, ease: "none" }, 0);')
A('tl.to("#phone", { x: 0, y: 0, scale: 1, rotationY: 16, rotationZ: -3, duration: 0.5, ease: "expo.inOut" }, 3.0);')
A('tl.fromTo("#h1", { opacity: 1, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.4, ease: "expo.out" }, 0); shake("#h1", 0.05, 10); out("#h1", 1.45); slam("#h2", 1.55); out("#h2", 2.95);')
A('tl.fromTo("#browser", { opacity: 0, y: 260, rotationX: 40, scale: 0.7 }, { opacity: 1, y: 0, rotationX: 8, scale: 1, duration: 0.55, ease: "expo.out" }, 3.05);')
A(f'tl.fromTo("#browser", {{ rotationY: -7 }}, {{ rotationY: 7, duration: {END - 3.6:.2f}, ease: "sine.inOut" }}, 3.6);')
A('tl.fromTo("#badge", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 3.5);')
# browser punch-ins on each request, a zoom on the photos
for t, s in [(5.85, 1.08), (17.95, 1.05), (23.78, 1.05), (30.6, 1.05), (34.39, 1.05)]:
    A(f'tl.to("#browser", {{ scale: {s}, duration: 0.35, ease: "expo.out" }}, {t}); tl.to("#browser", {{ scale: 1, duration: 0.6, ease: "sine.inOut" }}, {t + 1.6});')
# voice-note progress: note 1 0 -> 41.6, note 2 43.2 -> 50.0
A('tl.fromTo("#pr1", { width: 0 }, { width: 246, duration: 41.6, ease: "none" }, 0); tl.fromTo("#kn1", { x: 0 }, { x: 246, duration: 41.6, ease: "none" }, 0);')
A('tl.fromTo("#vn2", { opacity: 0, y: 30, scale: 0.8 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(2)" }, 43.0);')
A('tl.fromTo("#pr2", { width: 0 }, { width: 246, duration: 6.9, ease: "none" }, 43.2); tl.fromTo("#kn2", { x: 0 }, { x: 246, duration: 6.9, ease: "none" }, 43.2);')
A('tl.fromTo("#nt", { opacity: 0, y: -60 }, { opacity: 1, y: 0, duration: 0.35, ease: "back.out(1.8)" }, 43.65); tl.to("#nt", { opacity: 0, y: -40, duration: 0.3 }, 47.4);')
# pills
for k, (t, txt, c) in enumerate(PILLS):
    nxt = PILLS[k + 1][0] if k + 1 < len(PILLS) else 40.3
    A(f'slam("#pl{k}", {t}); out("#pl{k}", {nxt - 0.13:.2f});')
A('slam("#on", 40.45); tl.fromTo("#browser", { scale: 1 }, { scale: 0.9, duration: 0.4, ease: "expo.out", immediateRender: false }, 40.4); tl.to("#browser", { scale: 1, duration: 0.5, ease: "expo.out" }, 43.1); out("#on", 43.05);')
# captions
for k, c in enumerate(CAP):
    if not c[1]: continue
    t1 = CAP[k + 1][0] if k + 1 < len(CAP) else END
    if c[0] == 0.0: A(f'tl.fromTo("#cap{k}", {{ opacity: 1 }}, {{ opacity: 1, duration: 0.01 }}, 0); tl.to("#cap{k}", {{ opacity: 0, duration: 0.08 }}, {t1 - 0.08:.2f});'); continue
    A(f'tl.fromTo("#cap{k}", {{ opacity: 0, y: 24, scale: 0.94 }}, {{ opacity: 1, y: 0, scale: 1, duration: 0.14, ease: "power3.out" }}, {c[0]}); tl.to("#cap{k}", {{ opacity: 0, duration: 0.08 }}, {t1 - 0.08:.2f});')
# ending: dim everything, the question, hard cut back to the hook
A('tl.to("#dim", { opacity: 0.72, duration: 0.25 }, 47.65); tl.to("#browser", { scale: 0.86, duration: 2.4, ease: "sine.out" }, 47.65);')
A('slam("#e1", 48.08); slam("#e2", 49.05); tl.to("#e2", { scale: 1.06, duration: 0.9, ease: "sine.inOut" }, 49.3);')

html = f'''<!doctype html>
<html lang="it">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>{CSS}</style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="1080" data-height="1920" data-motion-blur="on">
{BODY}
      <audio id="vo" src="assets/audio/vo.mp3" data-start="0" data-duration="{END - 0.1:.2f}" data-volume="1" data-track-index="10"></audio>
      <audio id="bed" src="assets/audio/bed.mp3" data-start="0" data-duration="{END - 0.1:.2f}" data-volume="0.09" data-track-index="11"></audio>
      FXTAGS
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      const tl = gsap.timeline({{ paused: true }});
      {chr(10).join("      " + l for l in js)}
      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
'''
DUR = {'whoosh-short': 0.5, 'whoosh': 0.55, 'whoosh-cinematic': 1.0, 'click': 0.36, 'pop': 0.6, 'typing': 1.1, 'ding': 0.9, 'notif': 0.8, 'riser': 0.5, 'cash': 0.9, 'bass-drop': 1.0, 'hit': 1.0}
busy = {k: 0.0 for k in range(12, 30)}; tags = []
for k, (n, t, v) in enumerate(sorted(FX, key=lambda x: x[1])):
    d = min(DUR[n], END - t - 0.05)
    tr = next(x for x in busy if busy[x] <= t); busy[tr] = t + d + 0.02
    vol = v * (0.45 if n in ('pop', 'whoosh-short', 'whoosh') else 0.6)
    tags.append(f'<audio id="fx{k}" src="assets/sfx/{n}.mp3" data-start="{t}" data-duration="{d:.2f}" data-volume="{vol:.3f}" data-track-index="{tr}"></audio>')
open(P + 'index.html', 'w').write(html.replace('FXTAGS', '\n      '.join(tags)))
print('fx', len(tags))
