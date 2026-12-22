# bag.py: shared scene helpers for the Bagnarino Coworking reels. Same motion language as bagnarino-coworking (v2):
# clay object that springs in, keyword block on the voice, serif caption, real photo, still closing card. Every reel passes a STYLE that
# changes ground, colours, how objects enter (obj) and how keywords enter (kw). No transition whooshes: cuts are hard, sounds are few and quiet.
import sys, os, re, json, random
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'apex-kit'))
from kit import Reel
OCRA = '#C9973B'; CARTA = '#F1EBE0'; AVORIO = '#FAF6EE'; INK = '#1B2A3A'; NOTTE = '#111922'; ROSSO = '#B4302A'
FR = "'Fraunces'"; HK = "'Hanken Grotesk'"; MONO = "'IBM Plex Mono'"
FONTS = '''
    @font-face { font-family: "Fraunces"; src: url("assets/fonts/fraunces-latin-standard-normal.woff2") format("woff2"); font-weight: 100 900; font-style: normal; }
    @font-face { font-family: "Fraunces"; src: url("assets/fonts/fraunces-latin-standard-italic.woff2") format("woff2"); font-weight: 100 900; font-style: italic; }
    @font-face { font-family: "Hanken Grotesk"; src: url("assets/fonts/hanken-grotesk-latin-wght-normal.woff2") format("woff2"); font-weight: 100 900; }
    @font-face { font-family: "IBM Plex Mono"; src: url("assets/fonts/ibm-plex-mono-latin-500-normal.woff2") format("woff2"); font-weight: 500; }
'''
CSS = FONTS + '''
    .st.bg { background: %(ground)s; }
    .ob { position: absolute; transform-origin: 50%% 85%%; }
    .ob img { display: block; width: 100%%; filter: drop-shadow(0 26px 24px rgba(0,0,0,%(osh)s)); }
    .sh { position: absolute; height: 40px; border-radius: 50%%; background: radial-gradient(closest-side, rgba(0,0,0,%(gsh)s), rgba(0,0,0,0)); opacity: 0; }
    .cap { position: absolute; left: 70px; right: 130px; text-align: center; font: italic 400 60px/1.12 "Fraunces"; color: %(text)s; %(capsh)s }
    .cap span { display: inline-block; margin: 0 0.12em; }
    .kw { position: absolute; left: 40px; right: 100px; text-align: center; }
    .kw b { position: relative; display: inline-block; padding: 14px 34px 18px; border-radius: 18px; font: 900 98px/1 "Hanken Grotesk"; letter-spacing: -0.02em; text-transform: uppercase; white-space: nowrap; }
    .kw b.box { box-shadow: 0 18px 40px rgba(0,0,0,0.28); }
    .kw b.typ { font-family: "IBM Plex Mono"; font-weight: 500; letter-spacing: -0.03em; border-radius: 0; }
    .kw b .mk { position: absolute; left: 0; right: 0; top: 14%%; bottom: 8%%; border-radius: 14px 30px 10px 26px; transform-origin: left center; }
    .kw b .tx { position: relative; }
    .lab { position: absolute; padding: 12px 22px; border-radius: 12px; font: 500 34px/1 "IBM Plex Mono"; letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap; }
    .tag { position: absolute; width: 400px; height: 250px; }
    .tag .str { position: absolute; left: 66px; bottom: 150px; width: 4px; height: 1400px; background: %(string)s; }
    .tag .bd { position: absolute; inset: 0; border-radius: 26px; background: #FAF6EE; box-shadow: 0 24px 50px rgba(0,0,0,0.34); }
    .tag .hole { position: absolute; left: 50px; top: 84px; width: 36px; height: 36px; border-radius: 50%%; background: #1B2A3A; }
    .tag .pr { position: absolute; left: 112px; right: 10px; top: 36px; font: 700 112px/1 "Fraunces"; color: #1B2A3A; letter-spacing: -0.03em; white-space: nowrap; }
    .tag .lb { position: absolute; left: 118px; right: 10px; top: 172px; font: 500 26px/1.2 "IBM Plex Mono"; color: #1B2A3A; letter-spacing: 0.05em; text-transform: uppercase; }
    .frm { position: absolute; overflow: hidden; border-radius: 44px; border: 8px solid %(frame)s; box-shadow: 0 34px 80px rgba(0,0,0,0.4); background: #000; }
    .big { position: absolute; left: 0; right: 0; text-align: center; font: 700 300px/1 "Fraunces"; letter-spacing: -0.045em; white-space: nowrap; }
'''
def num(t): return t if isinstance(t, str) else '%.2f' % t

class Bag:
    def __init__(self, T, WORDS, st, fix=None):
        d = dict(ground=NOTTE, root=NOTTE, text=AVORIO, osh=0.5, gsh=0.45, capsh='', string='rgba(241,235,224,0.7)', frame=AVORIO, logo='logo-chiaro',
                 obj='bounce', kw='slam', kwbg=(OCRA, AVORIO), kwfg=(INK, INK), bg=None, sub=CARTA, enter='', cta=(OCRA, INK))
        d.update(st); self.s = d; self.T = T; self.W = WORDS; self.fix = fix or {}; self.nk = 0
        self.R = Reel(T, CSS % d + d.get('css', ''), grounds={'bg': (' bg', d['root'])}, cycle=['N'])
    # ---- caption: the words of the sentence, each on the voice
    def cap(self, sid, k0, k1, base=1395):
        a, b = self.T[k0], self.T[k1]; out = []
        for w in self.W:
            if a - 0.05 <= w['start'] < b - 0.05:
                t = self.fix.get(round(w['start'], 2), w['text'])
                if t: out.append((re.sub(r'^co-working', 'Coworking', t), max(0.0, w['start'] - a)))
        html = ''.join(f'<span id="{sid}-c{n}" style="opacity:0">{t}</span>' for n, (t, _) in enumerate(out))
        js = ''.join(f'    tl.fromTo("#{sid}-c{n}", {{ opacity: 0, y: 18 }}, {{ opacity: 1, y: 0, duration: 0.14, ease: "power2.out" }}, {s:.2f});\n' for n, (_, s) in enumerate(out))
        return f'<div class="cap" style="bottom:{1920 - base}px">{html}</div>', js
    # ---- keyword block
    def KW(self, i, text, t, top=1420, c=0, size=None, rot=-2, hook=False, mode=None):
        m = mode or self.s['kw']; bg, fg = self.s['kwbg'][c], self.s['kwfg'][c]
        size = size or min(118, int(850 / (0.625 * len(text)))); t = num(t)
        if m == 'marker':
            h = f'<b style="color:{fg};font-size:{size}px;transform:rotate({rot}deg)"><i class="mk" id="{i}-m" style="background:{bg}"></i><span class="tx">{text}</span></b>'
            j = f'    tl.fromTo("#{i}-m", {{ scaleX: {0.94 if hook else 0} }}, {{ scaleX: 1, duration: 0.3, ease: "power3.out" }}, {t});\n'
            if not hook: j += f'    tl.fromTo("#{i}", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.1 }}, {t});\n'
        elif m == 'type':
            size = min(size, int(850 / (0.60 * len(text))))
            h = f'<b class="typ" style="background:{bg};color:{fg};font-size:{size}px;transform:rotate({rot * 0.4}deg)"><span class="split" id="{i}-x">{text}</span></b>'
            j = ('' if hook else f'    tl.fromTo("#{i}", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.02 }}, {t});\n')
            if not hook: j += f'    typeIn(tl, "#{i}-x", {t}, {min(0.045, 0.6 / len(text)):.3f});\n'
        else:
            h = f'<b class="box" style="background:{bg};color:{fg};font-size:{size}px;transform:rotate({rot}deg)">{text}</b>'
            if hook: j = f'    tl.fromTo("#{i}", {{ scale: 1.1 }}, {{ scale: 1, duration: 0.3, ease: "back.out(2)" }}, 0);\n'
            else:
                fr = {'slam': 'scale: 1.7, rotation: -5', 'pop': 'scale: 0.4, y: 60', 'slide': 'x: 900, skewX: -12', 'stamp': 'scale: 2.3, rotation: -14', 'rise': 'y: 160, scale: 0.96'}[m]
                to = {'slam': 'scale: 1, rotation: 0', 'pop': 'scale: 1, y: 0', 'slide': 'x: 0, skewX: 0', 'stamp': 'scale: 1, rotation: 0', 'rise': 'y: 0, scale: 1'}[m]
                ez, du = {'slam': ('power4.in', 0.18), 'pop': ('back.out(2.2)', 0.32), 'slide': ('expo.out', 0.32), 'stamp': ('power4.in', 0.2), 'rise': ('expo.out', 0.36)}[m]
                j = f'    tl.fromTo("#{i}", {{ opacity: 0, {fr} }}, {{ opacity: 1, {to}, duration: {du}, ease: "{ez}" }}, {t});\n'
                if m in ('slam', 'stamp'): j += f'    shake(tl, "#{i}", {t} + {du}, 9);\n'
        return f'<div class="kw" id="{i}" style="top:{top}px;{"" if hook else "opacity:0"}">{h}</div>', j
    # ---- clay object
    def OBJ(self, i, f, cx, by, w, t=0.0, rot=(-3, 3), hook=False, mode=None, shadow=True, out=None, dy=-14):
        m = mode or self.s['obj']; t = num(t)
        h = (f'<div class="sh" id="{i}-s" style="left:{cx - w * 0.42:.0f}px;top:{by - 26:.0f}px;width:{w * 0.84:.0f}px"></div>' if shadow else '')
        h += f'<div class="ob" id="{i}" style="left:{cx - w / 2:.0f}px;bottom:{1920 - by:.0f}px;width:{w}px;{"" if hook else "opacity:0"}"><img src="assets/obj/{f}.png"></div>'
        if hook: j = f'    tl.fromTo("#{i}", {{ scale: 0.82 }}, {{ scale: 1, duration: 0.6, ease: "elastic.out(1, 0.5)" }}, 0);\n'
        elif m == 'bounce': j = f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0 }}, {{ opacity: 1, scale: 1, duration: 0.42, ease: "back.out(2.4)" }}, {t});\n'
        elif m == 'rise': j = f'    tl.fromTo("#{i}", {{ opacity: 0, y: 520, rotation: 10 }}, {{ opacity: 1, y: 0, rotation: 0, duration: 0.46, ease: "back.out(1.5)" }}, {t});\n'
        elif m == 'flip': j = f'    tl.fromTo("#{i}", {{ opacity: 0, rotationY: -110, scale: 0.7, transformPerspective: 1400 }}, {{ opacity: 1, rotationY: 0, scale: 1, transformPerspective: 1400, duration: 0.5, ease: "back.out(1.5)" }}, {t});\n'
        elif m == 'belt':
            j = f'    tl.fromTo("#{i}", {{ opacity: 1, x: 1050 }}, {{ opacity: 1, x: 0, duration: 0.3, ease: "power3.out" }}, {t});\n'
        elif m == 'build':
            j = (f'    tl.fromTo("#{i}", {{ opacity: 1, clipPath: "inset(100% -10% -10% -10%)" }}, {{ opacity: 1, clipPath: "inset(-10% -10% -10% -10%)", duration: 0.45, ease: "power2.inOut" }}, {t});\n')
        elif m == 'drop': j = f'    tl.fromTo("#{i}", {{ opacity: 0, y: -900 }}, {{ opacity: 1, y: 0, duration: 0.5, ease: "bounce.out" }}, {t});\n'
        if out: j += f'    tl.to("#{i}", {{ x: -1100, duration: 0.2, ease: "power3.in" }}, {num(out)});\n'
        if shadow: j += f'    tl.fromTo("#{i}-s", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.25 }}, {t} + 0.05);\n'
        j += f'    tl.fromTo("#{i} img", {{ rotation: {rot[0]}, y: 0 }}, {{ rotation: {rot[1]}, y: {dy}, duration: DUR, ease: "sine.inOut" }}, 0);\n'
        return h, j
    def LAB(self, i, text, x, y, t, c=1, rot=-3, size=34, center=False, hook=False, bg=None, fg=None):
        bg = bg or (OCRA if c == 0 else AVORIO); fg = fg or INK
        pos = f'left:{x}px;' if not center else 'left:0;right:0;margin:auto;width:max-content;'
        return (f'<div class="lab" id="{i}" style="{pos}top:{y}px;background:{bg};color:{fg};font-size:{size}px;transform:rotate({rot}deg);{"" if hook else "opacity:0"}">{text}</div>',
                '' if hook else f'    tl.fromTo("#{i}", {{ opacity: 0, scale: 0.4 }}, {{ opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.2)" }}, {num(t)});\n')
    def TAG(self, i, price, label, x, y, t, rot=-6):
        return (f'<div class="tag" id="{i}" style="left:{x}px;top:{y}px;transform-origin:68px -400px;opacity:0"><div class="str"></div><div class="bd"></div><div class="hole"></div><div class="pr">{price}</div><div class="lb">{label}</div></div>',
                f'    tl.fromTo("#{i}", {{ opacity: 0, y: -1200 }}, {{ opacity: 1, y: 0, duration: 0.34, ease: "back.out(1.3)" }}, {num(t)});\n'
                f'    tl.fromTo("#{i}", {{ rotation: {rot * 2.4} }}, {{ rotation: {rot}, duration: 1.1, ease: "elastic.out(1.2, 0.35)" }}, {num(t)} + 0.2);\n')
    def PHOTO(self, i, src, x, y, w, h, t, push=(1.0, 1.1), pos='50% 35%', rot=-1.5, mode='spring'):
        fr = {'spring': 'scale: 0.55, rotation: -6', 'up': 'y: 900, rotation: 5', 'side': 'x: 1050, rotation: 0', 'zoom': 'scale: 0.12, rotation: 0'}[mode]
        ez = {'spring': 'elastic.out(1, 0.55)', 'up': 'back.out(1.2)', 'side': 'power3.out', 'zoom': 'expo.out'}[mode]
        return (f'<div class="frm" id="{i}" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;opacity:0"><img id="{i}-v" src="assets/img/{src}.jpg" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:{pos};transform-origin:50% 30%"></div>',
                f'    tl.fromTo("#{i}", {{ opacity: 0, {fr} }}, {{ opacity: 1, x: 0, y: 0, scale: 1, rotation: {rot}, duration: 0.5, ease: "{ez}" }}, {num(t)});\n'
                f'    tl.fromTo("#{i}-v", {{ scale: {push[0]} }}, {{ scale: {push[1]}, duration: DUR, ease: "none" }}, 0);\n')
    def PHONE(self, i, x, y, w, t=0.0, rot=-3, tap=None):
        h = int(w * 2.05)
        html = (f'<div id="{i}" style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;border-radius:{int(w * 0.15)}px;background:#0c0f14;box-shadow:0 40px 90px rgba(0,0,0,0.5), inset 0 0 0 3px #3a4250;opacity:0">'
                f'<div style="position:absolute;inset:14px;border-radius:{int(w * 0.13)}px;overflow:hidden;background:#111922"><img src="assets/img/site-bagnarino.jpg" style="position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:50% 0">'
                + (f'<i id="{i}-tap" style="position:absolute;left:{tap[0] - 60}px;top:{tap[1] - 60}px;width:120px;height:120px;border-radius:50%;border:8px solid {AVORIO};background:rgba(250,246,238,0.25);opacity:0"></i>' if tap else '') + '</div></div>')
        js = f'    tl.fromTo("#{i}", {{ opacity: 0, y: 700, rotation: 9 }}, {{ opacity: 1, y: 0, rotation: {rot}, duration: 0.4, ease: "back.out(1.4)" }}, {num(t)});\n'
        if tap:
            js += (f'    tl.fromTo("#{i}-tap", {{ opacity: 0, scale: 1.6 }}, {{ opacity: 1, scale: 0.7, duration: 0.14, ease: "power2.in" }}, {num(tap[2])});\n'
                   f'    tl.fromTo("#{i}-tap", {{ opacity: 1, scale: 0.7 }}, {{ opacity: 0, scale: 1.5, duration: 0.3, ease: "power2.out", immediateRender: false }}, {num(tap[2])} + 0.14);\n')
        return html, js
    def BIG(self, i, text, y, size, t, col=None, mode='roll', extra=''):
        """giant serif number or word"""
        col = col or self.s['text']
        fr, to, ez, du = {'roll': ('yPercent: 110', 'yPercent: 0', 'expo.out', 0.4), 'slam': ('scale: 1.8, opacity: 0', 'scale: 1, opacity: 1', 'power4.in', 0.2), 'up': ('y: 200, opacity: 0', 'y: 0, opacity: 1', 'back.out(1.6)', 0.36)}[mode]
        return (f'<div class="big" style="top:{y}px;height:{int(size * 1.12)}px;overflow:hidden;font-size:{size}px;color:{col};{extra}"><div id="{i}" style="transform-origin:50% 60%">{text}</div></div>' if mode == 'roll' else
                f'<div class="big" id="{i}" style="top:{y}px;font-size:{size}px;color:{col};opacity:0;{extra}">{text}</div>',
                f'    tl.fromTo("#{i}", {{ {fr} }}, {{ {to}, duration: {du}, ease: "{ez}" }}, {num(t)});\n')
    # ---- scene
    def S(self, sid, k0, k1, parts, fx=(), cap=True, base=1395, bg=None):
        parts = [(bg or self.s['bg'])(self, sid, k0, k1)] + list(parts)
        if cap: parts.append(self.cap(sid, k0, k1, base))
        html = '\n'.join(p[0] for p in parts); js = ''.join(p[1] for p in parts)
        if self.R.SC and self.s['enter']: js = self.s['enter'].replace('SID', sid) + js
        self.R.add(sid, k0, k1, html, js, fx=list(fx), ground='bg', cam=False)
    # ---- last spoken scene (name + where to click) and the still closing card
    def OUTRO(self, sid, body, k='bagnarino', snd=0.13, top=1420, logo=True):
        logo_ = (f'<img id="{sid}-logo" src="assets/img/{self.s["logo"]}.svg" style="position:absolute;left:90px;top:200px;width:480px;opacity:0">',
                f'    tl.fromTo("#{sid}-logo", {{ opacity: 0, y: -30 }}, {{ opacity: 1, y: 0, duration: 0.3, ease: "power3.out" }}, 0.05);\n')
        self.S(sid, k, 'close', list(body) + ([logo_] if logo else []) + [self.KW(sid + '-k', 'LINK IN BIO', '«link» - 0.12', size=110, top=top)], fx=[('click-soft', 'link', -0.1, snd)], bg=self.s.get('bg2'))
    def CLOSE(self, sid, line):
        cb, cf = self.s['cta']; tx = self.s['text']; sub = self.s['sub']
        self.S(sid, 'close', 'END', [(
            f'<img id="{sid}-logo" src="assets/img/{self.s["logo"]}.svg" style="position:absolute;left:140px;top:500px;width:800px">'
            f'<div style="position:absolute;left:60px;right:60px;top:800px;text-align:center;font:600 58px/1.1 {FR};letter-spacing:-0.01em;color:{tx}">{line}</div>'
            f'<div style="position:absolute;left:0;right:0;top:920px;text-align:center;font:500 36px/1 {MONO};letter-spacing:0.08em;color:{sub}">CORSO LAMARMORA 46 · ALESSANDRIA</div>'
            f'<div style="position:absolute;left:0;right:0;top:1020px;text-align:center"><b style="display:inline-block;padding:18px 40px 22px;border-radius:18px;background:{cb};color:{cf};font:900 70px/1 {HK};letter-spacing:-0.01em">Prenota dal link in bio</b></div>'
            f'<div style="position:absolute;left:0;right:0;top:1190px;text-align:center;font:500 40px/1 {MONO};color:{tx};letter-spacing:0.04em">WhatsApp 347 224 9457</div>',
            f'    tl.fromTo("#{sid}-logo", {{ scale: 0.94 }}, {{ scale: 1, duration: 0.4, ease: "back.out(2)" }}, 0);\n')], fx=[('ding', 'close', 0.0, 0.055)], cap=False, bg=self.s.get('bg2'))
    def build(self, P, bed):
        self.R.build(P + '/', bed=bed, root=self.s['root'])

def words(proj):
    d = json.load(open(os.path.join(proj, 'assets/audio/transcript.json')))
    return d if isinstance(d, list) else d.get('words', d)
def particles(sid, col, n=18, seed=1):
    r = random.Random(seed); h = j = ''
    for k in range(n):
        s = r.choice([6, 8, 10, 14]); x = r.uniform(30, 1050); y = r.uniform(180, 1700)
        h += f'<i id="{sid}-p{k}" style="position:absolute;border-radius:50%;background:{col};left:{x:.0f}px;top:{y:.0f}px;width:{s}px;height:{s}px"></i>'
        j += f'    tl.fromTo("#{sid}-p{k}", {{ y: 0 }}, {{ y: {-r.uniform(40, 120):.0f}, duration: DUR, ease: "none" }}, 0);\n'
    return h, j
