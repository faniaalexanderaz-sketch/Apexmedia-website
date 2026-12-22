# bag3.py: "real" version of the Bagnarino reels. Full-screen real footage (Coverr licence), photoreal Cycles renders and the real photos
# of the coworking moving in 3D perspective. Same brand, voice-synced words and closing card as bag.py; no clay objects.
from bag import *
CSS3 = '''
    .full { position: absolute; inset: 0; overflow: hidden; background: #0b1017; perspective: 1500px; }
    .full .pl { position: absolute; inset: -40px; transform-origin: 50% 45%; }
    .full video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .low { position: absolute; left: 0; right: 0; bottom: 0; height: 900px; background: linear-gradient(to top, rgba(8,12,18,1) 34%, rgba(8,12,18,0.72) 50%, rgba(8,12,18,0.28) 72%, rgba(8,12,18,0)); }
    .blur { position: absolute; inset: -80px; background-size: cover; background-position: 50% 40%; filter: blur(34px) brightness(0.42) saturate(0.9); }
    .p3 { position: absolute; perspective: 1500px; }
    .p3 .in { position: absolute; inset: 0; border-radius: 40px; overflow: hidden; border: 7px solid #FAF6EE; box-shadow: 0 50px 90px rgba(0,0,0,0.55); background: #000; }
    .p3 img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .cap { text-shadow: 0 3px 14px rgba(0,0,0,0.75), 0 0 3px rgba(0,0,0,0.6); font-size: 58px; }
    .fc { position: absolute; inset: 0; border-radius: 44px; backface-visibility: hidden; background: #FAF6EE; box-shadow: 0 50px 90px rgba(0,0,0,0.5); overflow: hidden; text-align: center; }
    .fc u { display: block; height: 130px; background: #1B2A3A; text-decoration: none; font: 500 50px/130px "IBM Plex Mono"; color: #FAF6EE; letter-spacing: 0.1em; }
    .fc b { display: block; margin-top: 110px; font: 700 190px/1 "Fraunces"; letter-spacing: -0.04em; color: #1B2A3A; }
'''
KT, CB = 1270, 1580   # keyword block and caption line: both above the Instagram bottom area
class Bag3(Bag):
    def __init__(self, T, WORDS, st, fix=None):
        st = dict(st); st.setdefault('bg', lambda B, s, a, b: ('', '')); st['css'] = CSS3 + st.get('css', '')
        super().__init__(T, WORDS, st, fix)
        self.dirn = 1
    def cap(self, sid, k0, k1, base=CB):
        W = self.W
        if k0 == 'bagnarino': self.W = [w for w in W if w['start'] < next(x['start'] for x in W if x['text'].lower().startswith('prenota'))]   # the block says the rest
        r = super().cap(sid, k0, k1, base); self.W = W; return r
    def KW(self, i, text, t, top=KT, **k): return super().KW(i, text, t, top=top, **k)
    def V(self, i, src, k0, k1, push=(1.0, 1.09), ry=None, hook=False, low=True, dy=None):
        """full-screen moving picture on a plane that swings in from a 3D angle and keeps drifting"""
        d = self.T[k1] - self.T[k0]; self.dirn *= -1; r = (ry if ry is not None else 5) * self.dirn
        dy = (0 if src.startswith('3d-') else -170) if dy is None else dy   # real clips sit higher: the subject stays clear of the words
        h = (f'<div class="full" data-layout-allow-overlap><div class="pl" id="{i}-pl" style="top:{dy - 40}px;bottom:{-dy - 40}px"><video id="{i}-v" class="clip" src="assets/video/{src}.mp4" data-start="0" data-duration="{d:.2f}" data-media-start="0" muted playsinline></video></div></div>'
             + ('<div class="low"></div>' if low else ''))
        a, b = push
        j = f'    tl.fromTo("#{i}-pl", {{ scale: {a} }}, {{ scale: {b}, duration: DUR, ease: "none" }}, 0);\n'
        if r and not hook: j += f'    tl.fromTo("#{i}-pl", {{ rotationY: {r * 3}, z: 260 }}, {{ rotationY: 0, z: 0, duration: 0.42, ease: "expo.out" }}, 0);\n'
        return h, j
    def P3(self, i, src, t=0.0, y=250, h=900, pos='50% 45%', ry=(-26, 9), push=(1.05, 1.2)):
        """real photo of the place as a thick card turning in 3D over its own blurred copy"""
        return (f'<div class="blur" style="background-image:url(assets/img/{src}.jpg)"></div><div class="low" style="opacity:.6"></div>'
                f'<div class="p3" style="left:80px;top:{y}px;width:920px;height:{h}px"><div class="in" id="{i}"><img id="{i}-i" src="assets/img/{src}.jpg" style="object-position:{pos}"></div></div>',
                f'    tl.fromTo("#{i}", {{ rotationY: {ry[0] * 2.4}, rotationX: 10, z: -500 }}, {{ rotationY: {ry[0] * 0.35}, rotationX: 2, z: 0, duration: 0.5, ease: "expo.out" }}, {num(t)});\n'
                f'    tl.to("#{i}", {{ rotationY: {ry[1]}, rotationX: -2, duration: DUR - 0.5, ease: "sine.inOut" }}, {num(t)} + 0.5);\n'
                f'    tl.fromTo("#{i}-i", {{ scale: {push[0]} }}, {{ scale: {push[1]}, duration: DUR, ease: "none" }}, 0);\n')
    def FLIP(self, i, t):
        """calendar card that turns from OGGI to DOMANI"""
        return (f'<div class="p3" style="left:200px;top:400px;width:680px;height:620px"><div id="{i}" style="position:absolute;inset:0;transform-style:preserve-3d">'
                f'<div class="fc"><u>PRENOTI</u><b>Oggi</b></div><div class="fc" style="transform:rotateY(180deg)"><u style="background:{OCRA};color:{INK}">LAVORI</u><b style="font-size:172px">Domani</b></div></div></div>',
                f'    tl.fromTo("#{i}", {{ rotationY: -70, rotationX: 12, z: -500 }}, {{ rotationY: -12, rotationX: 4, z: 0, duration: 0.4, ease: "expo.out" }}, 0);\n'
                f'    tl.to("#{i}", {{ rotationY: 188, duration: 0.5, ease: "back.out(1.3)" }}, {num(t)});\n')
    def PH3(self, i, tap, bgsrc='esterno'):
        """the real booking site on a phone turning in 3D, with the tap on 'link'"""
        w, h = 520, 1066; tx, ty, tt = tap
        return (f'<div class="blur" style="background-image:url(assets/img/{bgsrc}.jpg)"></div><div class="low" style="opacity:.7"></div>'
                f'<div class="p3" style="left:280px;top:165px;width:{w}px;height:{h}px"><div id="{i}" style="position:absolute;inset:0;border-radius:78px;background:#0c0f14;box-shadow:0 50px 100px rgba(0,0,0,.6), inset 0 0 0 3px #59626f">'
                f'<div style="position:absolute;inset:14px;border-radius:66px;overflow:hidden;background:#111922"><img src="assets/img/site-bagnarino.jpg" style="object-position:50% 0">'
                f'<i id="{i}-tap" style="position:absolute;left:{tx - 60}px;top:{ty - 60}px;width:120px;height:120px;border-radius:50%;border:8px solid {AVORIO};background:rgba(250,246,238,.25);opacity:0"></i></div></div></div>',
                f'    tl.fromTo("#{i}", {{ rotationY: -80, rotationX: 14, y: 260, z: -400 }}, {{ rotationY: -14, rotationX: 4, y: 0, z: 0, duration: 0.6, ease: "expo.out" }}, 0);\n'
                f'    tl.to("#{i}", {{ rotationY: 8, rotationX: 0, duration: DUR - 0.6, ease: "sine.inOut" }}, 0.6);\n'
                f'    tl.fromTo("#{i}-tap", {{ opacity: 0, scale: 1.6 }}, {{ opacity: 1, scale: 0.7, duration: 0.14, ease: "power2.in" }}, {num(tt)});\n'
                f'    tl.fromTo("#{i}-tap", {{ opacity: 1, scale: 0.7 }}, {{ opacity: 0, scale: 1.5, duration: 0.3, ease: "power2.out", immediateRender: false }}, {num(tt)} + 0.14);\n')
    def S(self, sid, k0, k1, parts, fx=(), cap=True, base=CB, bg=None): super().S(sid, k0, k1, parts, fx=fx, cap=cap, base=base, bg=bg)
    def END3(self, sid, line, snd=0.12):
        self.OUTRO(sid, [self.PH3(sid + '-ph', (170, 667, '«link» - 0.4'))], logo=False, top=KT, snd=snd); self.CLOSE('z99', line)
