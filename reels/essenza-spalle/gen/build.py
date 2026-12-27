# SPALLE: same "do it now" formula as PIEDE, for the back massage: raise the shoulders, squeeze, press under the nape
import sys, json; sys.path.insert(0, '../essenza-kit')
from real import Film
B = lambda k: round(.17 + .6 * k, 3); P = json.load(open('../essenza-kit/points.json')); F = Film(28.6); TOP = '<div class="top"></div>'; W = 'font-weight:600;letter-spacing:0;white-space:nowrap'
F.css = '.big{position:absolute;z-index:3;left:0;right:0;top:760px;text-align:center;font-size:460px;font-weight:800;line-height:1;color:#F7DF7E;text-shadow:0 10px 60px rgba(0,0,0,.75);opacity:0}'
F.clip('l3b', 0, B(2), 0, (1.05, 1.18), '40% 50%', TOP); F.clip('scende', B(2), B(4), 0, (1.24, 1.12), '50% 40%', TOP)
F.text(0, B(4), 235, 168, 'Alza le<br>spalle.', pop=False); F.text(B(1), B(4), 590, 84, '<em>Fino alle orecchie.</em>')
S = [(B(4), B(12)), (B(12), B(19)), (B(19), B(27))]; F.bars(3, B(4), B(27), S)
F.clip('nuca', B(4), B(8), 5.4, (1.0, 1.16), '50% 45%', TOP); F.text(B(4), B(8), 250, 150, 'Tieni.'); F.text(B(4.5), B(8), 430, 66, 'Più su. Ancora.')
for k in range(3):
    t = B(5 + k); F.el(f'<div class="big" id="n{k}">{3 - k}</div>'); F.js(f'tl.fromTo("#n{k}",{{opacity:0,scale:1.7}},{{opacity:1,scale:1,duration:.2,ease:"power3.out"}},{t:.2f});tl.set("#n{k}",{{opacity:0}},{t + .6:.2f});')
F.clip('scende', B(8), B(12), 1.9, (1.0, 1.1), '50% 50%', TOP); F.text(B(8), B(12), 250, 150, '<em>Lasciale<br>cadere.</em>'); F.text(B(9.5), B(12), 580, 66, 'Erano già alte, vero?'); F.fx('ding', B(8), .035)
def step(n, key, act, ask, lead, what, sub, b1):
    a, b = S[n]; r0 = a + .45; r1 = B(b1); F.point(n, P[key], a, b, r0, r1); F.text(a + .02, r1, 250, 122, act); F.text(r0 + .4, r1, 515, 60, ask, x=W)
    F.text(r1, b, 245, 56, lead, x=W); F.text(r1, b, 312, 128, f'<em>{what}</em>'); F.text(r1 + .5, b, 580, 58, sub, x=W); F.fx('ding', r1, .035)
step(1, 'trapezio', 'Stringi tra<br>collo e spalla', 'Quanto è duro, da 1 a 10?', 'Più di 6?', 'Ti stavamo<br>aspettando.', 'Lì ci lavoriamo ogni giorno.', 16)
step(2, 'nuca', 'Due dita<br>sotto la nuca', 'Premi piano.', 'Adesso guardati:', 'Hai la testa<br>giù.', 'Anche in questo momento.', 23)
F.clip('l3', B(27), B(29.5), 0, (1.0, 1.1), '40% 50%', TOP); F.clip('scapola', B(29.5), B(33), 1.6, (1.15, 1.03), '50% 50%', TOP)
F.text(B(27), B(33), 225, 92, 'Tu: 3 mosse,<br>20 secondi.'); F.text(B(29), B(33), 445, 118, '<em>Noi: 60 minuti.</em>'); F.text(B(31), B(33), 600, 66, 'E tu non devi fare niente.')
F.clip('l1', B(33), B(39), 1, (1.0, 1.1), '50% 50%', TOP); F.text(B(33), B(39), 235, 96, 'Cervicale e schiena<br>con oli essenziali', x='white-space:nowrap'); F.text(B(34.5), B(39), 900, 300, '<em>60 €</em>', x='text-shadow:0 6px 40px rgba(0,0,0,.8)'); F.text(B(35.5), B(39), 460, 66, '60 minuti, tutti per te.')
F.clip('scende', B(39), F.end, 1.7, (1.12, 1.04), '50% 40%', TOP); F.text(B(39), F.end, 235, 150, 'Prenota<br><em>il tuo posto</em>'); F.text(B(40), F.end, 560, 64, 'Prenoti online, paghi in sede'); F.footer(B(40.5), 1160); F.build()
